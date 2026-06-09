using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Options;

namespace BetTracker.Auth.Options;

/// <summary>
/// Fail-fast validation for <see cref="AuthOptions"/>. Runs at application start-up (when wired
/// with <c>ValidateOnStart</c>) and throws an <see cref="OptionsValidationException"/> describing
/// every problem found, so a misconfigured deployment never boots.
/// </summary>
public sealed class AuthOptionsValidator : IValidateOptions<AuthOptions>
{
    private const string PlaceholderSecret = "REPLACE_ME";
    private const string AuthDbConnectionName = "AuthDb";

    private readonly IConfiguration _configuration;

    public AuthOptionsValidator(IConfiguration configuration) => _configuration = configuration;

    public ValidateOptionsResult Validate(string? name, AuthOptions options)
    {
        var failures = new List<string>();

        var secret = options.Jwt.Secret ?? string.Empty;
        if (secret.Length < 32)
        {
            failures.Add("Auth:Jwt:Secret must be at least 32 characters.");
        }

        if (string.Equals(secret, PlaceholderSecret, StringComparison.OrdinalIgnoreCase))
        {
            failures.Add("Auth:Jwt:Secret is still set to the placeholder value 'REPLACE_ME'.");
        }

        if (secret.Length > 0 && secret.All(c => c == '0'))
        {
            failures.Add("Auth:Jwt:Secret must not be all zeros.");
        }

        if (string.IsNullOrWhiteSpace(options.Jwt.Issuer))
        {
            failures.Add("Auth:Jwt:Issuer must not be empty.");
        }

        if (string.IsNullOrWhiteSpace(options.Jwt.Audience))
        {
            failures.Add("Auth:Jwt:Audience must not be empty.");
        }

        if (options.Jwt.AccessTokenExpiryMinutes is < 1 or > 1440)
        {
            failures.Add("Auth:Jwt:AccessTokenExpiryMinutes must be between 1 and 1440.");
        }

        if (string.IsNullOrWhiteSpace(_configuration.GetConnectionString(AuthDbConnectionName)))
        {
            failures.Add($"A connection string named '{AuthDbConnectionName}' is required.");
        }

        if (failures.Count > 0)
        {
            throw new OptionsValidationException(name ?? Microsoft.Extensions.Options.Options.DefaultName,
                typeof(AuthOptions), failures);
        }

        return ValidateOptionsResult.Success;
    }
}
