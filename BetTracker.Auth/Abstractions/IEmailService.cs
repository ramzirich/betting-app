namespace BetTracker.Auth.Abstractions;

/// <summary>
/// Dispatches the transactional emails the auth flows depend on. Implementations should surface a
/// delivery failure by throwing, so callers can translate it into an
/// <see cref="Models.EmailServiceUnavailableError"/>.
/// </summary>
public interface IEmailService
{
    /// <summary>Sends the email-confirmation message containing the tokenised <paramref name="confirmationLink"/>.</summary>
    Task SendEmailConfirmationAsync(string toEmail, string userName, string confirmationLink, CancellationToken ct = default);

    /// <summary>Sends the password-reset message containing the tokenised <paramref name="resetLink"/>.</summary>
    Task SendPasswordResetAsync(string toEmail, string userName, string resetLink, CancellationToken ct = default);

    /// <summary>Notifies the user that two-factor authentication was enabled on their account.</summary>
    Task Send2FAEnabledNotificationAsync(string toEmail, string userName, CancellationToken ct = default);

    /// <summary>Notifies the user that two-factor authentication was disabled on their account.</summary>
    Task Send2FADisabledNotificationAsync(string toEmail, string userName, CancellationToken ct = default);
}
