using BetTracker.Auth.Models;

namespace BetTracker.Auth.Abstractions;

/// <summary>
/// The library's primary surface: account lifecycle (registration, email confirmation, password
/// reset), credential + two-factor sign-in, and refresh-token rotation. Every operation returns an
/// <see cref="AuthResult{T}"/> so callers handle the <see cref="AuthError"/> branches exhaustively
/// rather than catching exceptions for expected failures.
/// </summary>
public interface IAuthService
{
    // ── Token-issuing operations ─────────────────────────────────────────────────────────

    /// <summary>
    /// Creates a new account and issues an initial <see cref="TokenPair"/>. When email
    /// confirmation is required a confirmation message is dispatched in the background; the caller
    /// still receives tokens so the client can proceed.
    /// Errors: <see cref="EmailAlreadyExistsError"/>, <see cref="WeakPasswordError"/>,
    /// <see cref="RegistrationFailedError"/>, <see cref="EmailServiceUnavailableError"/>.
    /// </summary>
    Task<AuthResult<TokenPair>> RegisterAsync(RegisterRequest request, CancellationToken ct = default);

    /// <summary>
    /// Validates credentials. On success returns a <see cref="TokenPair"/>; when the account has
    /// 2FA enabled it instead fails with <see cref="TwoFactorRequiredError"/> carrying a pending
    /// state token to complete via <see cref="Verify2FAAsync"/>.
    /// Errors: <see cref="InvalidCredentialsError"/>, <see cref="EmailNotConfirmedError"/>,
    /// <see cref="AccountLockedOutError"/>, <see cref="TwoFactorRequiredError"/>.
    /// </summary>
    Task<AuthResult<TokenPair>> LoginAsync(LoginRequest request, CancellationToken ct = default);

    /// <summary>
    /// Rotates a valid refresh token, returning a fresh pair. Reuse of an already-rotated token
    /// revokes its entire family.
    /// Errors: <see cref="InvalidRefreshTokenError"/>, <see cref="RevokedRefreshTokenError"/>,
    /// <see cref="TokenFamilyRevokedError"/>, <see cref="ConcurrentTokenRedemptionError"/>.
    /// </summary>
    Task<AuthResult<TokenPair>> RefreshTokenAsync(RefreshTokenRequest request, CancellationToken ct = default);

    /// <summary>
    /// Completes a 2FA-gated sign-in using the pending state token plus a TOTP or backup code.
    /// Errors: <see cref="InvalidPendingStateError"/>, <see cref="InvalidTwoFactorCodeError"/>,
    /// <see cref="BackupCodeAlreadyUsedError"/>.
    /// </summary>
    Task<AuthResult<TokenPair>> Verify2FAAsync(VerifyTwoFactorRequest request, CancellationToken ct = default);

    // ── Account lifecycle ────────────────────────────────────────────────────────────────

    /// <summary>
    /// Confirms an account's email address from a tokenised confirmation link.
    /// Errors: <see cref="UserNotFoundError"/>, <see cref="EmailAlreadyConfirmedError"/>,
    /// <see cref="InvalidEmailConfirmationTokenError"/>.
    /// </summary>
    Task<AuthResult<Unit>> ConfirmEmailAsync(string userId, string token, CancellationToken ct = default);

    /// <summary>
    /// Initiates a password reset by emailing a reset token. Succeeds silently for unknown emails
    /// to avoid account enumeration.
    /// Errors: <see cref="EmailServiceUnavailableError"/>.
    /// </summary>
    Task<AuthResult<Unit>> ForgotPasswordAsync(string email, CancellationToken ct = default);

    /// <summary>
    /// Completes a password reset using the emailed token.
    /// Errors: <see cref="UserNotFoundError"/>, <see cref="InvalidPasswordResetTokenError"/>,
    /// <see cref="PasswordResetFailedError"/>.
    /// </summary>
    Task<AuthResult<Unit>> ResetPasswordAsync(ResetPasswordRequest request, CancellationToken ct = default);

    // ── Refresh tokens ───────────────────────────────────────────────────────────────────

    /// <summary>
    /// Revokes a refresh token (and thereby ends the session). Idempotent on already-revoked
    /// tokens. The raw (unhashed) token value is supplied; the service hashes it to locate the row.
    /// Errors: <see cref="InvalidRefreshTokenError"/>.
    /// </summary>
    Task<AuthResult<Unit>> RevokeTokenAsync(string refreshToken, CancellationToken ct = default);

    // ── Two-factor management ────────────────────────────────────────────────────────────

    /// <summary>
    /// Begins enabling TOTP 2FA: generates a pending secret and backup codes and returns the
    /// provisioning data. The first successful <see cref="Verify2FAAsync"/> promotes the pending
    /// secret and switches 2FA on.
    /// Errors: <see cref="UserNotFoundError"/>, <see cref="TwoFactorAlreadyEnabledError"/>.
    /// </summary>
    Task<AuthResult<TwoFactorSetupResult>> Setup2FAAsync(string userId, CancellationToken ct = default);

    /// <summary>
    /// Disables 2FA and clears the stored secrets and backup codes.
    /// Errors: <see cref="UserNotFoundError"/>, <see cref="TwoFactorNotEnabledError"/>.
    /// </summary>
    Task<AuthResult<Unit>> Disable2FAAsync(string userId, CancellationToken ct = default);
}
