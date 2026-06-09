using BetTracker.Auth.Abstractions;
using Microsoft.Extensions.Logging;

namespace BetTracker.Auth.Services;

/// <summary>
/// Development <see cref="IEmailService"/> that logs the message it would have sent instead of
/// dispatching real email. Swap this registration for an SMTP/transactional-email implementation in
/// production. (Not part of the original specification — added so the host can resolve
/// <see cref="IAuthService"/> and run end-to-end.)
/// </summary>
public sealed class LoggingEmailService(ILogger<LoggingEmailService> logger) : IEmailService
{
    private readonly ILogger<LoggingEmailService> _logger = logger;

    /// <inheritdoc />
    public Task SendEmailConfirmationAsync(string toEmail, string userName, string confirmationLink, CancellationToken ct = default)
    {
        _logger.LogInformation("[Email] Confirmation for {Email} ({UserName}): {Link}", toEmail, userName, confirmationLink);
        return Task.CompletedTask;
    }

    /// <inheritdoc />
    public Task SendPasswordResetAsync(string toEmail, string userName, string resetLink, CancellationToken ct = default)
    {
        _logger.LogInformation("[Email] Password reset for {Email} ({UserName}): {Link}", toEmail, userName, resetLink);
        return Task.CompletedTask;
    }

    /// <inheritdoc />
    public Task Send2FAEnabledNotificationAsync(string toEmail, string userName, CancellationToken ct = default)
    {
        _logger.LogInformation("[Email] 2FA enabled notice for {Email} ({UserName}).", toEmail, userName);
        return Task.CompletedTask;
    }

    /// <inheritdoc />
    public Task Send2FADisabledNotificationAsync(string toEmail, string userName, CancellationToken ct = default)
    {
        _logger.LogInformation("[Email] 2FA disabled notice for {Email} ({UserName}).", toEmail, userName);
        return Task.CompletedTask;
    }
}
