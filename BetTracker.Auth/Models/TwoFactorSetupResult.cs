namespace BetTracker.Auth.Models;

/// <summary>
/// Returned when a user begins enabling TOTP two-factor authentication. The client renders the
/// <see cref="QrCodeUri"/> as a scannable QR code (or shows <see cref="SharedSecret"/> for manual
/// entry) and stores the one-time <see cref="BackupCodes"/> somewhere safe.
/// </summary>
/// <param name="SharedSecret">Base32-encoded TOTP shared secret (manual-entry key).</param>
/// <param name="QrCodeUri">otpauth:// provisioning URI encoding the secret, issuer, and account.</param>
/// <param name="BackupCodes">Single-use recovery codes for when the authenticator is unavailable.</param>
public sealed record TwoFactorSetupResult(
    string SharedSecret,
    string QrCodeUri,
    string[] BackupCodes);
