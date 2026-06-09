using BetTracker.Auth.Abstractions;
using BetTracker.Auth.Data;
using BetTracker.Auth.Models;
using BetTracker.Auth.Options;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace BetTracker.Auth.Services;

/// <summary>
/// Default <see cref="IAuthService"/> implementation. Orchestrates ASP.NET Core Identity
/// (<see cref="UserManager{TUser}"/>) with the token, two-factor, and email collaborators, and
/// maps every expected failure to a typed <see cref="AuthError"/> rather than throwing.
/// </summary>
public sealed class AuthService(
    UserManager<ApplicationUser> userManager,
    ITokenService tokenService,
    ITwoFactorService twoFactorService,
    IEmailService emailService,
    IMemoryCache cache,
    AuthDbContext db,
    IOptions<AuthOptions> options,
    ILogger<AuthService> logger) : IAuthService
{
    private const string DefaultRole = "User";

    private readonly UserManager<ApplicationUser> _userManager = userManager;
    private readonly ITokenService _tokenService = tokenService;
    private readonly ITwoFactorService _twoFactorService = twoFactorService;
    private readonly IEmailService _emailService = emailService;
    private readonly IMemoryCache _cache = cache;
    private readonly AuthDbContext _db = db;
    private readonly AuthOptions _options = options.Value;
    private readonly ILogger<AuthService> _logger = logger;

    // ── Registration ─────────────────────────────────────────────────────────────────────

    /// <inheritdoc />
    public async Task<AuthResult<TokenPair>> RegisterAsync(RegisterRequest request, CancellationToken ct = default)
    {
        if (await _userManager.FindByEmailAsync(request.Email) is not null)
        {
            return AuthResult<TokenPair>.Fail(new EmailAlreadyExistsError(request.Email));
        }

        var user = new ApplicationUser
        {
            UserName = request.Email,
            Email = request.Email,
            FirstName = request.FirstName,
            LastName = request.LastName,
            CreatedAt = DateTime.UtcNow,
            QrCodeIdentifier = Guid.NewGuid(),
        };

        var created = await _userManager.CreateAsync(user, request.Password);
        if (!created.Succeeded)
        {
            var descriptions = created.Errors.Select(e => e.Description).ToList();
            return created.Errors.Any(e => e.Code.StartsWith("Password", StringComparison.Ordinal))
                ? AuthResult<TokenPair>.Fail(new WeakPasswordError(descriptions))
                : AuthResult<TokenPair>.Fail(new RegistrationFailedError(descriptions));
        }

        await _userManager.AddToRoleAsync(user, DefaultRole);

        if (_options.RequireEmailConfirmation)
        {
            var token = await _userManager.GenerateEmailConfirmationTokenAsync(user);
            var link = $"/api/auth/confirm-email?userId={user.Id}&token={Uri.EscapeDataString(token)}";
            try
            {
                await _emailService.SendEmailConfirmationAsync(user.Email!, user.FirstName, link, ct);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to send confirmation email for {UserId}", user.Id);
                return AuthResult<TokenPair>.Fail(new EmailServiceUnavailableError());
            }
        }

        var roles = await _userManager.GetRolesAsync(user);
        return AuthResult<TokenPair>.Ok(_tokenService.GenerateTokenPair(user, roles));
    }

    // ── Login ────────────────────────────────────────────────────────────────────────────

    /// <inheritdoc />
    public async Task<AuthResult<TokenPair>> LoginAsync(LoginRequest request, CancellationToken ct = default)
    {
        var user = await _userManager.FindByEmailAsync(request.Email);
        if (user is null)
        {
            // Identical error to a wrong password so the response can't be used to enumerate accounts.
            return AuthResult<TokenPair>.Fail(new InvalidCredentialsError());
        }

        if (await _userManager.IsLockedOutAsync(user))
        {
            return AuthResult<TokenPair>.Fail(new AccountLockedOutError(user.LockoutEnd ?? DateTimeOffset.UtcNow));
        }

        if (!await _userManager.CheckPasswordAsync(user, request.Password))
        {
            await _userManager.AccessFailedAsync(user);
            return await _userManager.IsLockedOutAsync(user)
                ? AuthResult<TokenPair>.Fail(new AccountLockedOutError(user.LockoutEnd ?? DateTimeOffset.UtcNow))
                : AuthResult<TokenPair>.Fail(new InvalidCredentialsError());
        }

        if (_options.RequireEmailConfirmation && !await _userManager.IsEmailConfirmedAsync(user))
        {
            return AuthResult<TokenPair>.Fail(new EmailNotConfirmedError(user.Id));
        }

        if (user.TwoFactorEnabled)
        {
            // Issue a short-lived pending-state token; the client returns it to Verify2FAAsync
            // along with a TOTP/backup code. The actual credentials are never echoed.
            var pendingToken = _tokenService.GenerateRefreshToken();
            _cache.Set(PendingStateKey(pendingToken), user.Id, PendingStateTtl);
            return AuthResult<TokenPair>.Fail(new TwoFactorRequiredError(pendingToken));
        }

        await _userManager.ResetAccessFailedCountAsync(user);
        var roles = await _userManager.GetRolesAsync(user);
        return AuthResult<TokenPair>.Ok(_tokenService.GenerateTokenPair(user, roles));
    }

    // ── Refresh-token rotation ─────────────────────────────────────────────────────────────

    /// <inheritdoc />
    public async Task<AuthResult<TokenPair>> RefreshTokenAsync(RefreshTokenRequest request, CancellationToken ct = default)
    {
        var hash = _tokenService.HashToken(request.RefreshToken);
        var stored = await _db.RefreshTokens.FirstOrDefaultAsync(t => t.Token == hash, ct);

        if (stored is null || DateTime.UtcNow >= stored.ExpiresAt)
        {
            return AuthResult<TokenPair>.Fail(new InvalidRefreshTokenError());
        }

        if (stored.RevokedAt is not null)
        {
            // A revoked (already-rotated) token is being reused — classic refresh-token theft.
            // Burn the entire family so neither the attacker nor the victim can continue.
            await _tokenService.RevokeTokenFamilyAsync(stored.FamilyId, ct);
            return AuthResult<TokenPair>.Fail(new TokenFamilyRevokedError());
        }

        var user = await _userManager.FindByIdAsync(stored.UserId);
        if (user is null)
        {
            return AuthResult<TokenPair>.Fail(new InvalidRefreshTokenError());
        }

        var roles = await _userManager.GetRolesAsync(user);
        // Same family → the new token continues the rotation chain.
        var pair = _tokenService.GenerateTokenPair(user, roles, stored.FamilyId);

        try
        {
            await _tokenService.RevokeRefreshTokenAsync(stored, _tokenService.HashToken(pair.RefreshToken), ct);
        }
        catch (InvalidOperationException)
        {
            // Optimistic-concurrency clash: another request rotated this token first.
            return AuthResult<TokenPair>.Fail(new ConcurrentTokenRedemptionError());
        }

        return AuthResult<TokenPair>.Ok(pair);
    }

    /// <inheritdoc />
    public async Task<AuthResult<Unit>> RevokeTokenAsync(string refreshToken, CancellationToken ct = default)
    {
        var hash = _tokenService.HashToken(refreshToken);
        var stored = await _db.RefreshTokens.FirstOrDefaultAsync(t => t.Token == hash, ct);

        // Idempotent: an unknown or already-revoked token is treated as success.
        if (stored is null || stored.RevokedAt is not null)
        {
            return AuthResult<Unit>.Ok(Unit.Value);
        }

        await _tokenService.RevokeRefreshTokenAsync(stored, ct: ct);
        return AuthResult<Unit>.Ok(Unit.Value);
    }

    // ── Email confirmation ─────────────────────────────────────────────────────────────────

    /// <inheritdoc />
    public async Task<AuthResult<Unit>> ConfirmEmailAsync(string userId, string token, CancellationToken ct = default)
    {
        var user = await _userManager.FindByIdAsync(userId);
        if (user is null)
        {
            return AuthResult<Unit>.Fail(new UserNotFoundError());
        }

        if (await _userManager.IsEmailConfirmedAsync(user))
        {
            return AuthResult<Unit>.Fail(new EmailAlreadyConfirmedError());
        }

        var result = await _userManager.ConfirmEmailAsync(user, token);
        return result.Succeeded
            ? AuthResult<Unit>.Ok(Unit.Value)
            : AuthResult<Unit>.Fail(new InvalidEmailConfirmationTokenError());
    }

    // ── Password reset ─────────────────────────────────────────────────────────────────────

    /// <inheritdoc />
    public async Task<AuthResult<Unit>> ForgotPasswordAsync(string email, CancellationToken ct = default)
    {
        var user = await _userManager.FindByEmailAsync(email);
        if (user is null)
        {
            // Always report success so the response can't reveal whether the email is registered.
            return AuthResult<Unit>.Ok(Unit.Value);
        }

        var token = await _userManager.GeneratePasswordResetTokenAsync(user);
        var link = $"/api/auth/reset-password?email={Uri.EscapeDataString(email)}&token={Uri.EscapeDataString(token)}";
        try
        {
            await _emailService.SendPasswordResetAsync(user.Email!, user.FirstName, link, ct);
        }
        catch (Exception ex)
        {
            // Swallow — surfacing a mail failure here would also leak that the account exists.
            _logger.LogError(ex, "Failed to send password-reset email for {UserId}", user.Id);
        }

        return AuthResult<Unit>.Ok(Unit.Value);
    }

    /// <inheritdoc />
    public async Task<AuthResult<Unit>> ResetPasswordAsync(ResetPasswordRequest request, CancellationToken ct = default)
    {
        var user = await _userManager.FindByEmailAsync(request.Email);
        if (user is null)
        {
            // No enumeration: an unknown email looks the same as a bad token.
            return AuthResult<Unit>.Fail(new InvalidPasswordResetTokenError());
        }

        var result = await _userManager.ResetPasswordAsync(user, request.Token, request.NewPassword);
        if (result.Succeeded)
        {
            return AuthResult<Unit>.Ok(Unit.Value);
        }

        return result.Errors.Any(e => e.Code == "InvalidToken")
            ? AuthResult<Unit>.Fail(new InvalidPasswordResetTokenError())
            : AuthResult<Unit>.Fail(new PasswordResetFailedError(result.Errors.Select(e => e.Description).ToList()));
    }

    // ── Two-factor management ──────────────────────────────────────────────────────────────

    /// <inheritdoc />
    public async Task<AuthResult<TwoFactorSetupResult>> Setup2FAAsync(string userId, CancellationToken ct = default)
    {
        var user = await _userManager.FindByIdAsync(userId);
        if (user is null)
        {
            return AuthResult<TwoFactorSetupResult>.Fail(new UserNotFoundError());
        }

        if (user.TwoFactorEnabled)
        {
            return AuthResult<TwoFactorSetupResult>.Fail(new TwoFactorAlreadyEnabledError());
        }

        var setup = _twoFactorService.GenerateSetupInfo(user, _options.AppName);

        // Persist the not-yet-active secret and the hashed backup codes now, so the codes shown to
        // the user once at setup remain valid through the Verify2FA confirmation step.
        user.PendingTwoFactorSecret = setup.SharedSecret;
        var hashed = setup.BackupCodes.Select(_twoFactorService.HashBackupCode).ToList();
        user.BackupCodes = System.Text.Json.JsonSerializer.Serialize(hashed);
        await _userManager.UpdateAsync(user);

        return AuthResult<TwoFactorSetupResult>.Ok(setup);
    }

    /// <inheritdoc />
    public async Task<AuthResult<TokenPair>> Verify2FAAsync(VerifyTwoFactorRequest request, CancellationToken ct = default)
    {
        // The session is either a login challenge (cache token → userId from LoginAsync) or an
        // authenticated setup-confirmation (the client supplies its own userId as the token).
        var userId = _cache.TryGetValue(PendingStateKey(request.PendingStateToken), out string? cached) && cached is not null
            ? cached
            : request.PendingStateToken;

        var user = await _userManager.FindByIdAsync(userId);
        if (user is null)
        {
            return AuthResult<TokenPair>.Fail(new InvalidPendingStateError());
        }

        var enabling = user.PendingTwoFactorSecret is not null;
        var secret = user.PendingTwoFactorSecret ?? user.TwoFactorSecretKey;
        if (secret is null)
        {
            return AuthResult<TokenPair>.Fail(new InvalidPendingStateError());
        }

        var valid = _twoFactorService.ValidateCode(secret, request.Code);

        // On an established login, a backup code is an accepted fallback (single-use).
        if (!valid && !enabling && user.BackupCodes is not null &&
            _twoFactorService.ValidateBackupCode(user.BackupCodes, request.Code, out var updatedCodes))
        {
            user.BackupCodes = updatedCodes;
            valid = true;
        }

        if (!valid)
        {
            return AuthResult<TokenPair>.Fail(new InvalidTwoFactorCodeError());
        }

        if (enabling)
        {
            user.TwoFactorSecretKey = user.PendingTwoFactorSecret;
            user.PendingTwoFactorSecret = null;
            await _userManager.SetTwoFactorEnabledAsync(user, true);
        }

        await _userManager.UpdateAsync(user);
        _cache.Remove(PendingStateKey(request.PendingStateToken));

        if (enabling)
        {
            try
            {
                await _emailService.Send2FAEnabledNotificationAsync(user.Email!, user.FirstName, ct);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "2FA-enabled notification failed for {UserId}", user.Id);
            }
        }

        var roles = await _userManager.GetRolesAsync(user);
        return AuthResult<TokenPair>.Ok(_tokenService.GenerateTokenPair(user, roles));
    }

    /// <inheritdoc />
    public async Task<AuthResult<Unit>> Disable2FAAsync(string userId, CancellationToken ct = default)
    {
        var user = await _userManager.FindByIdAsync(userId);
        if (user is null)
        {
            return AuthResult<Unit>.Fail(new UserNotFoundError());
        }

        if (!user.TwoFactorEnabled)
        {
            return AuthResult<Unit>.Fail(new TwoFactorNotEnabledError());
        }

        user.TwoFactorSecretKey = null;
        user.BackupCodes = null;
        user.PendingTwoFactorSecret = null;
        await _userManager.SetTwoFactorEnabledAsync(user, false);
        await _userManager.UpdateAsync(user);

        try
        {
            await _emailService.Send2FADisabledNotificationAsync(user.Email!, user.FirstName, ct);
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "2FA-disabled notification failed for {UserId}", user.Id);
        }

        return AuthResult<Unit>.Ok(Unit.Value);
    }

    private static string PendingStateKey(string token) => $"2fa-pending:{token}";

    private TimeSpan PendingStateTtl =>
        TimeSpan.FromSeconds(int.TryParse(_options.PendingTwoFactorStateTtlSeconds, out var s) ? s : 300);
}
