using System.ComponentModel.DataAnnotations;

namespace BetTracker.Auth.Models;

/// <summary>Payload for password sign-in. If the account has 2FA enabled, the response will
/// indicate a pending state to be completed via <see cref="VerifyTwoFactorRequest"/>.</summary>
public sealed record LoginRequest
{
    [Required]
    [EmailAddress]
    public string Email { get; init; } = string.Empty;

    [Required]
    public string Password { get; init; } = string.Empty;
}
