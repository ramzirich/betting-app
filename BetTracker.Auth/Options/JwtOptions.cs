using System.ComponentModel.DataAnnotations;

namespace BetTracker.Auth.Options;

/// <summary>
/// JWT signing and lifetime settings, bound from the <c>Auth:Jwt</c> configuration section.
/// </summary>
public sealed class JwtOptions
{
    /// <summary>Configuration path these options are bound from.</summary>
    public const string SectionPath = "Auth:Jwt";

    /// <summary>Symmetric signing secret. Must be at least 32 characters (256 bits) for HMAC-SHA256.</summary>
    [Required]
    [MinLength(32)]
    public string Secret { get; set; } = string.Empty;

    /// <summary>Token issuer (the "iss" claim).</summary>
    [Required]
    public string Issuer { get; set; } = string.Empty;

    /// <summary>Intended token audience (the "aud" claim).</summary>
    [Required]
    public string Audience { get; set; } = string.Empty;

    /// <summary>Access-token lifetime in minutes.</summary>
    [Range(1, 1440)]
    public int AccessTokenExpiryMinutes { get; set; } = 15;

    /// <summary>Refresh-token lifetime in days.</summary>
    [Range(1, 90)]
    public int RefreshTokenExpiryDays { get; set; } = 7;
}
