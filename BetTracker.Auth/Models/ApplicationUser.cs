using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Identity;

namespace BetTracker.Auth.Models;

/// <summary>
/// Application user. Extends the ASP.NET Core Identity user with profile data, subscription
/// state, and the server-side secrets backing two-factor authentication. The 2FA secrets are
/// annotated <see cref="JsonIgnoreAttribute"/> so they can never be accidentally serialized to a
/// client.
/// </summary>
public class ApplicationUser : IdentityUser
{
    [PersonalData]
    public string FirstName { get; set; } = string.Empty;

    [PersonalData]
    public string LastName { get; set; } = string.Empty;

    /// <summary>UTC timestamp of when the account was created.</summary>
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    /// <summary>Stable, non-PII identifier safe to embed in QR codes / public links.</summary>
    public Guid QrCodeIdentifier { get; set; } = Guid.NewGuid();

    /// <summary>Whether the user currently holds an active paid subscription.</summary>
    public bool IsSubscriptionActive { get; set; }

    /// <summary>Base32-encoded TOTP secret, set once 2FA is confirmed. Never serialized.</summary>
    [JsonIgnore]
    public string? TwoFactorSecretKey { get; set; }

    /// <summary>Serialized, hashed single-use backup codes. Never serialized to clients.</summary>
    [JsonIgnore]
    public string? BackupCodes { get; set; }

    /// <summary>TOTP secret generated during setup but not yet confirmed. Never serialized.</summary>
    [JsonIgnore]
    public string? PendingTwoFactorSecret { get; set; }
}
