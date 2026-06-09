namespace BetTracker.Auth.Options;

/// <summary>
/// Root authentication settings, bound from the <c>Auth</c> configuration section. Nests the
/// JWT options and carries behavioural toggles for email confirmation and 2FA sessions.
/// </summary>
public sealed class AuthOptions
{
    /// <summary>Configuration path these options are bound from.</summary>
    public const string SectionPath = "Auth";

    /// <summary>JWT signing/lifetime settings.</summary>
    public JwtOptions Jwt { get; set; } = new();

    /// <summary>When true, accounts must confirm their email before they can sign in.</summary>
    public bool RequireEmailConfirmation { get; set; } = true;

    /// <summary>Time-to-live, in seconds, of the pending-2FA state token issued at login.</summary>
    public string PendingTwoFactorStateTtlSeconds { get; set; } = "300";

    /// <summary>Display name used as the issuer label in authenticator apps and emails.</summary>
    public string AppName { get; set; } = "BetTracker";
}
