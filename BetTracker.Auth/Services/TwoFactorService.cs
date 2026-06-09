using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using BetTracker.Auth.Abstractions;
using BetTracker.Auth.Models;
using OtpNet;

namespace BetTracker.Auth.Services;

/// <summary>
/// Default <see cref="ITwoFactorService"/> backed by Otp.NET. TOTP secrets are 20 random bytes
/// (160 bits) base32-encoded; backup codes are stored as SHA-256 hashes and consumed on use.
/// </summary>
public sealed class TwoFactorService : ITwoFactorService
{
    private const int SecretSizeBytes = 20;
    private const int TotpStepSeconds = 30;
    private const string BackupCodeAlphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no easily-confused chars
    private const int BackupCodeLength = 8;

    /// <inheritdoc />
    public TwoFactorSetupResult GenerateSetupInfo(ApplicationUser user, string appName)
    {
        var secretBytes = KeyGeneration.GenerateRandomKey(SecretSizeBytes);
        var base32Secret = Base32Encoding.ToString(secretBytes);

        var account = Uri.EscapeDataString(user.Email ?? user.UserName ?? user.Id);
        var issuer = Uri.EscapeDataString(appName);
        var qrCodeUri =
            $"otpauth://totp/{issuer}:{account}?secret={base32Secret}&issuer={issuer}&algorithm=SHA1&digits=6&period={TotpStepSeconds}";

        var backupCodes = GenerateBackupCodes();

        return new TwoFactorSetupResult(base32Secret, qrCodeUri, backupCodes);
    }

    /// <inheritdoc />
    public bool ValidateCode(string base32Secret, string code)
    {
        if (string.IsNullOrWhiteSpace(base32Secret) || string.IsNullOrWhiteSpace(code))
        {
            return false;
        }

        try
        {
            var totp = new Totp(Base32Encoding.ToBytes(base32Secret), step: TotpStepSeconds);
            // ±1 step (30s) tolerance for clock drift between server and authenticator.
            return totp.VerifyTotp(code.Trim(), out _, new VerificationWindow(previous: 1, future: 1));
        }
        catch (FormatException)
        {
            // Malformed secret — treat as a failed validation rather than throwing.
            return false;
        }
    }

    /// <inheritdoc />
    public bool ValidateBackupCode(string hashedCodesJson, string rawCode, out string updatedHashedCodesJson)
    {
        updatedHashedCodesJson = hashedCodesJson;

        if (string.IsNullOrWhiteSpace(hashedCodesJson) || string.IsNullOrWhiteSpace(rawCode))
        {
            return false;
        }

        var hashes = JsonSerializer.Deserialize<List<string>>(hashedCodesJson) ?? new List<string>();
        var candidate = HashBackupCode(rawCode);
        var candidateBytes = Encoding.UTF8.GetBytes(candidate);

        var matchIndex = -1;
        for (var i = 0; i < hashes.Count; i++)
        {
            var storedBytes = Encoding.UTF8.GetBytes(hashes[i]);
            // Constant-time compare so we don't leak which code (or how much of it) matched.
            if (candidateBytes.Length == storedBytes.Length &&
                CryptographicOperations.FixedTimeEquals(candidateBytes, storedBytes))
            {
                matchIndex = i;
                break;
            }
        }

        if (matchIndex < 0)
        {
            return false;
        }

        // Consume the code: remove it and hand back the new JSON to persist (enforces single use).
        hashes.RemoveAt(matchIndex);
        updatedHashedCodesJson = JsonSerializer.Serialize(hashes);
        return true;
    }

    /// <inheritdoc />
    public string[] GenerateBackupCodes(int count = 8)
    {
        var codes = new string[count];
        for (var i = 0; i < count; i++)
        {
            var chars = new char[BackupCodeLength];
            for (var j = 0; j < BackupCodeLength; j++)
            {
                chars[j] = BackupCodeAlphabet[RandomNumberGenerator.GetInt32(BackupCodeAlphabet.Length)];
            }

            codes[i] = new string(chars);
        }

        return codes;
    }

    /// <inheritdoc />
    public string HashBackupCode(string rawCode)
    {
        // Normalise to upper-case so codes match regardless of how the user typed them.
        var hash = SHA256.HashData(Encoding.UTF8.GetBytes(rawCode.Trim().ToUpperInvariant()));
        return Convert.ToHexString(hash);
    }
}
