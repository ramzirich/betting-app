using System.ComponentModel.DataAnnotations;

namespace BetTracker.Auth.Models;

/// <summary>Payload that completes a 2FA-gated sign-in: the pending-state token issued at login
/// plus a 6-digit TOTP code or an 8-character backup code.</summary>
public sealed record VerifyTwoFactorRequest
{
    [Required]
    public string PendingStateToken { get; init; } = string.Empty;

    [Required]
    [StringLength(8, MinimumLength = 6)]
    public string Code { get; init; } = string.Empty;
}
