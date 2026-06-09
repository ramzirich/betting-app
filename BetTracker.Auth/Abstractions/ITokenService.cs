using System.Security.Claims;
using BetTracker.Auth.Entities;
using BetTracker.Auth.Models;

namespace BetTracker.Auth.Abstractions;

/// <summary>
/// Issues and validates JWT access tokens and manages the lifecycle of opaque refresh tokens
/// (generation, hashing, lookup, and revocation). Refresh tokens are persisted only as hashes;
/// this service is the single place that knows how to bridge a raw token to its stored row.
/// </summary>
public interface ITokenService
{
    /// <summary>
    /// Builds a signed JWT access token plus a new refresh token for <paramref name="user"/>,
    /// embedding the supplied <paramref name="roles"/> as claims. Pass an existing
    /// <paramref name="familyId"/> when rotating so the new refresh token stays in the same family;
    /// omit it to start a fresh family at login.
    /// </summary>
    TokenPair GenerateTokenPair(ApplicationUser user, IList<string> roles, Guid? familyId = null);

    /// <summary>
    /// Validates an access token's signature, issuer, audience, and lifetime, returning its
    /// <see cref="ClaimsPrincipal"/> or <c>null</c> if the token is invalid or expired.
    /// </summary>
    ClaimsPrincipal? ValidateAccessToken(string token);

    /// <summary>Generates a cryptographically-random, opaque refresh-token value (the raw form handed to the client).</summary>
    string GenerateRefreshToken();

    /// <summary>
    /// Looks up a stored refresh token by its hash and returns it only if it is currently usable
    /// (not revoked and not expired); otherwise returns <c>null</c>.
    /// </summary>
    Task<RefreshToken?> GetValidRefreshTokenAsync(string tokenHash, CancellationToken ct = default);

    /// <summary>
    /// Revokes a single refresh token, optionally recording the hash of the token that replaced it
    /// (set during rotation to form the chain).
    /// </summary>
    Task RevokeRefreshTokenAsync(RefreshToken token, string? replacedByToken = null, CancellationToken ct = default);

    /// <summary>Revokes every still-active refresh token sharing <paramref name="familyId"/> — the reuse-detection response.</summary>
    Task RevokeTokenFamilyAsync(Guid familyId, CancellationToken ct = default);

    /// <summary>Computes the SHA-256 hash (the stored form) of a raw refresh-token value.</summary>
    string HashToken(string rawToken);
}
