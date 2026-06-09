namespace BetTracker.Auth.Models;

/// <summary>
/// Closed hierarchy of every failure the auth domain can produce. Modeled as a sealed
/// discriminated union so callers can exhaustively switch on the concrete error type and
/// map each to an appropriate transport-level response.
/// </summary>
/// <param name="Message">Human-readable description, safe to log.</param>
public abstract record AuthError(string Message);

/// <summary>Registration was attempted with an email that is already in use.</summary>
public sealed record EmailAlreadyExistsError(string Email)
    : AuthError($"An account with email '{Email}' already exists.");

/// <summary>The supplied password did not satisfy the configured Identity password policy.</summary>
public sealed record WeakPasswordError(IEnumerable<string> IdentityErrors)
    : AuthError("The password does not meet the strength requirements.");

/// <summary>Identity rejected the registration for a reason other than password strength.</summary>
public sealed record RegistrationFailedError(IEnumerable<string> IdentityErrors)
    : AuthError("Registration failed.");

/// <summary>Email/password combination did not match any account.</summary>
public sealed record InvalidCredentialsError()
    : AuthError("The email or password is incorrect.");

/// <summary>Sign-in blocked because the account's email address is not yet confirmed.</summary>
public sealed record EmailNotConfirmedError(string UserId)
    : AuthError("The email address has not been confirmed.");

/// <summary>Sign-in blocked because the account is temporarily locked out.</summary>
public sealed record AccountLockedOutError(DateTimeOffset LockoutEnd)
    : AuthError($"The account is locked out until {LockoutEnd:u}.");

/// <summary>No user matched the supplied identifier.</summary>
public sealed record UserNotFoundError()
    : AuthError("The user could not be found.");

/// <summary>
/// Credentials were valid but a second factor is required. <paramref name="PendingStateToken"/>
/// must be presented alongside the TOTP/backup code to complete the sign-in.
/// </summary>
public sealed record TwoFactorRequiredError(string PendingStateToken)
    : AuthError("Two-factor authentication is required to complete sign-in.");

/// <summary>The supplied TOTP or backup code was not valid.</summary>
public sealed record InvalidTwoFactorCodeError()
    : AuthError("The two-factor code is invalid.");

/// <summary>Two-factor setup was requested for an account that already has 2FA enabled.</summary>
public sealed record TwoFactorAlreadyEnabledError()
    : AuthError("Two-factor authentication is already enabled.");

/// <summary>An operation required 2FA to be enabled, but it is not.</summary>
public sealed record TwoFactorNotEnabledError()
    : AuthError("Two-factor authentication is not enabled.");

/// <summary>The pending-2FA state token was missing, malformed, or expired.</summary>
public sealed record InvalidPendingStateError()
    : AuthError("The pending two-factor session is invalid or has expired.");

/// <summary>A backup code was presented that had already been consumed.</summary>
public sealed record BackupCodeAlreadyUsedError()
    : AuthError("That backup code has already been used.");

/// <summary>The presented refresh token does not exist.</summary>
public sealed record InvalidRefreshTokenError()
    : AuthError("The refresh token is invalid.");

/// <summary>The presented refresh token exists but has been revoked or expired.</summary>
public sealed record RevokedRefreshTokenError()
    : AuthError("The refresh token has been revoked or has expired.");

/// <summary>
/// A reused (already-rotated) refresh token was detected, so its entire token family was
/// revoked as a security measure.
/// </summary>
public sealed record TokenFamilyRevokedError()
    : AuthError("The refresh-token family has been revoked due to suspected reuse.");

/// <summary>Two requests attempted to redeem the same refresh token simultaneously.</summary>
public sealed record ConcurrentTokenRedemptionError()
    : AuthError("The refresh token is being redeemed concurrently; please retry.");

/// <summary>The supplied password-reset token was invalid or expired.</summary>
public sealed record InvalidPasswordResetTokenError()
    : AuthError("The password reset token is invalid or has expired.");

/// <summary>Identity rejected the new password during a reset.</summary>
public sealed record PasswordResetFailedError(IEnumerable<string> IdentityErrors)
    : AuthError("The password reset failed.");

/// <summary>The supplied email-confirmation token was invalid or expired.</summary>
public sealed record InvalidEmailConfirmationTokenError()
    : AuthError("The email confirmation token is invalid or has expired.");

/// <summary>The email address was already confirmed.</summary>
public sealed record EmailAlreadyConfirmedError()
    : AuthError("The email address has already been confirmed.");

/// <summary>A transactional email could not be dispatched because the email service failed.</summary>
public sealed record EmailServiceUnavailableError()
    : AuthError("The email service is currently unavailable. Please try again later.");
