using BetTracker.Auth.Models;

namespace BetTracker.Auth.Abstractions;

/// <summary>
/// TOTP two-factor primitives: shared-secret/QR provisioning, time-based code validation, and the
/// generation, hashing, and single-use consumption of recovery (backup) codes.
/// </summary>
public interface ITwoFactorService
{
    /// <summary>
    /// Generates a new base32 shared secret, the matching <c>otpauth://</c> provisioning URI
    /// (labelled with <paramref name="appName"/> and the user's account), and a set of backup codes.
    /// </summary>
    TwoFactorSetupResult GenerateSetupInfo(ApplicationUser user, string appName);

    /// <summary>
    /// Validates a TOTP <paramref name="code"/> against the given base32 secret, allowing for the
    /// usual small clock-drift window.
    /// </summary>
    bool ValidateCode(string base32Secret, string code);

    /// <summary>
    /// Validates a raw backup code against the persisted JSON of hashed codes. On a match the used
    /// code is removed and <paramref name="updatedHashedCodesJson"/> receives the new JSON to
    /// persist (enforcing single use); returns <c>false</c> without modifying state on no match.
    /// </summary>
    bool ValidateBackupCode(string hashedCodesJson, string rawCode, out string updatedHashedCodesJson);

    /// <summary>Generates <paramref name="count"/> fresh, human-readable backup codes (raw form, shown once).</summary>
    string[] GenerateBackupCodes(int count = 8);

    /// <summary>Computes the stored hash of a single raw backup code.</summary>
    string HashBackupCode(string rawCode);
}
