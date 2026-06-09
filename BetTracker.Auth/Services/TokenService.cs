using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using BetTracker.Auth.Abstractions;
using BetTracker.Auth.Data;
using BetTracker.Auth.Entities;
using BetTracker.Auth.Models;
using BetTracker.Auth.Options;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace BetTracker.Auth.Services;

/// <summary>
/// Default <see cref="ITokenService"/>: signs JWT access tokens with the configured symmetric key
/// and persists refresh tokens as SHA-256 hashes so the raw value never touches the database.
/// </summary>
public sealed class TokenService(AuthDbContext db, IOptions<AuthOptions> options) : ITokenService
{
    private readonly AuthDbContext _db = db;
    private readonly JwtOptions _jwt = options.Value.Jwt;

    /// <inheritdoc />
    public TokenPair GenerateTokenPair(ApplicationUser user, IList<string> roles, Guid? familyId = null)
    {
        var now = DateTime.UtcNow;
        var accessExpiry = now.AddMinutes(_jwt.AccessTokenExpiryMinutes);

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id),
            new(JwtRegisteredClaimNames.Email, user.Email ?? string.Empty),
            new(JwtRegisteredClaimNames.GivenName, user.FirstName),
            new(JwtRegisteredClaimNames.FamilyName, user.LastName),
            new("qr_id", user.QrCodeIdentifier.ToString()),
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
            new(JwtRegisteredClaimNames.Iat,
                new DateTimeOffset(now).ToUnixTimeSeconds().ToString(),
                ClaimValueTypes.Integer64),
        };
        claims.AddRange(roles.Select(role => new Claim("role", role)));

        var signingKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwt.Secret));
        var credentials = new SigningCredentials(signingKey, SecurityAlgorithms.HmacSha256);

        var jwt = new JwtSecurityToken(
            issuer: _jwt.Issuer,
            audience: _jwt.Audience,
            claims: claims,
            notBefore: now,
            expires: accessExpiry,
            signingCredentials: credentials);

        var accessToken = new JwtSecurityTokenHandler().WriteToken(jwt);

        // Issue + persist the refresh token (hashed). A null familyId starts a new family at login;
        // a supplied one keeps a rotated token in its existing chain.
        var rawRefreshToken = GenerateRefreshToken();
        var refreshEntity = new RefreshToken
        {
            Id = Guid.NewGuid(),
            Token = HashToken(rawRefreshToken),
            UserId = user.Id,
            FamilyId = familyId ?? Guid.NewGuid(),
            CreatedAt = now,
            ExpiresAt = now.AddDays(_jwt.RefreshTokenExpiryDays),
        };

        _db.RefreshTokens.Add(refreshEntity);
        _db.SaveChanges();

        return new TokenPair(accessToken, rawRefreshToken, accessExpiry, refreshEntity.ExpiresAt);
    }

    /// <inheritdoc />
    public ClaimsPrincipal? ValidateAccessToken(string token)
    {
        var parameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = _jwt.Issuer,
            ValidateAudience = true,
            ValidAudience = _jwt.Audience,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwt.Secret)),
            // Accept expired tokens: during refresh we still want the (now-expired) access token's
            // claims. Lifetime is enforced elsewhere by the refresh-token store.
            ValidateLifetime = false,
            ClockSkew = TimeSpan.Zero,
            RoleClaimType = "role",
        };

        try
        {
            var principal = new JwtSecurityTokenHandler()
                .ValidateToken(token, parameters, out var validated);

            // Reject anything not signed with the expected HMAC-SHA256 algorithm.
            if (validated is not JwtSecurityToken jwt ||
                !jwt.Header.Alg.Equals(SecurityAlgorithms.HmacSha256, StringComparison.OrdinalIgnoreCase))
            {
                return null;
            }

            return principal;
        }
        catch
        {
            // Contract: never throw — any malformed/invalid token yields null.
            return null;
        }
    }

    /// <inheritdoc />
    public string GenerateRefreshToken()
    {
        var bytes = RandomNumberGenerator.GetBytes(32);
        return Base64UrlEncode(bytes);
    }

    /// <inheritdoc />
    public async Task<RefreshToken?> GetValidRefreshTokenAsync(string tokenHash, CancellationToken ct = default)
    {
        var token = await _db.RefreshTokens
            .FirstOrDefaultAsync(t => t.Token == tokenHash, ct);

        return token is null || token.IsRevoked ? null : token;
    }

    /// <inheritdoc />
    public async Task RevokeRefreshTokenAsync(RefreshToken token, string? replacedByToken = null, CancellationToken ct = default)
    {
        token.RevokedAt = DateTime.UtcNow;
        token.ReplacedByToken = replacedByToken;

        try
        {
            await _db.SaveChangesAsync(ct);
        }
        catch (DbUpdateConcurrencyException ex)
        {
            // Another request rotated this same token first. Surface a typed signal the AuthService
            // maps to ConcurrentTokenRedemptionError.
            throw new InvalidOperationException("The refresh token was redeemed concurrently.", ex);
        }
    }

    /// <inheritdoc />
    public async Task RevokeTokenFamilyAsync(Guid familyId, CancellationToken ct = default)
    {
        var now = DateTime.UtcNow;
        var family = await _db.RefreshTokens
            .Where(t => t.FamilyId == familyId && t.RevokedAt == null)
            .ToListAsync(ct);

        foreach (var token in family)
        {
            token.RevokedAt = now;
        }

        await _db.SaveChangesAsync(ct);
    }

    /// <inheritdoc />
    public string HashToken(string rawToken)
    {
        var hash = SHA256.HashData(Encoding.UTF8.GetBytes(rawToken));
        return Base64UrlEncode(hash);
    }

    private static string Base64UrlEncode(byte[] bytes) =>
        Convert.ToBase64String(bytes)
            .TrimEnd('=')
            .Replace('+', '-')
            .Replace('/', '_');
}
