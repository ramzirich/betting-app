using System.ComponentModel.DataAnnotations;

namespace BetTracker.Auth.Models;

/// <summary>Payload for exchanging (rotating) a refresh token for a fresh token pair, or for
/// revoking it on logout.</summary>
public sealed record RefreshTokenRequest
{
    [Required]
    public string RefreshToken { get; init; } = string.Empty;
}
