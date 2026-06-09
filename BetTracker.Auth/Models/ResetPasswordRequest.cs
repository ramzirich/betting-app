using System.ComponentModel.DataAnnotations;

namespace BetTracker.Auth.Models;

/// <summary>Payload for completing a password reset using a token issued via the forgot-password flow.</summary>
public sealed record ResetPasswordRequest
{
    [Required]
    [EmailAddress]
    public string Email { get; init; } = string.Empty;

    [Required]
    public string Token { get; init; } = string.Empty;

    [Required]
    [MinLength(8)]
    public string NewPassword { get; init; } = string.Empty;
}
