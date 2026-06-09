using System.Text;
using BetTracker.Auth.Abstractions;
using BetTracker.Auth.Data;
using BetTracker.Auth.Models;
using BetTracker.Auth.Options;
using BetTracker.Auth.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace BetTracker.Auth.Extensions;

/// <summary>
/// Composition root for the auth library: a single <see cref="AddBetTrackerAuth"/> call registers
/// options (with fail-fast validation), the EF Core context, ASP.NET Core Identity with the
/// project's password/lockout policy, the service implementations, and JWT bearer authentication.
/// </summary>
public static class AuthServiceExtensions
{
    /// <summary>Registers every dependency the auth library needs into <paramref name="services"/>.</summary>
    public static IServiceCollection AddBetTrackerAuth(this IServiceCollection services, IConfiguration configuration)
    {
        // 1. Strongly-typed options, validated against their DataAnnotations and the custom
        //    AuthOptionsValidator at start-up — a bad config never boots.
        services.AddOptions<AuthOptions>()
            .Bind(configuration.GetSection(AuthOptions.SectionPath))
            .ValidateDataAnnotations()
            .ValidateOnStart();
        services.AddSingleton<IValidateOptions<AuthOptions>, AuthOptionsValidator>();

        // 2. Database.
        var connectionString = configuration.GetConnectionString("AuthDb")
            ?? throw new InvalidOperationException("A connection string named 'AuthDb' is required.");
        services.AddDbContext<AuthDbContext>(options => options.UseSqlServer(connectionString));

        // 3. Identity with the project password & lockout policy.
        var requireConfirmedEmail = configuration.GetValue("Auth:RequireEmailConfirmation", true);
        services.AddIdentity<ApplicationUser, IdentityRole>(options =>
            {
                options.Password.RequiredLength = 8;
                options.Password.RequireDigit = true;
                options.Password.RequireUppercase = true;
                options.Password.RequireNonAlphanumeric = false;

                options.Lockout.MaxFailedAccessAttempts = 5;
                options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(15);
                options.Lockout.AllowedForNewUsers = true;

                options.User.RequireUniqueEmail = true;
                options.SignIn.RequireConfirmedEmail = requireConfirmedEmail;
            })
            .AddEntityFrameworkStores<AuthDbContext>()
            .AddDefaultTokenProviders();

        // 4. Service layer. IEmailService is not in the original spec but AuthService depends on it;
        //    the logging implementation keeps the demo host self-contained.
        services.AddScoped<ITokenService, TokenService>();
        services.AddScoped<ITwoFactorService, TwoFactorService>();
        services.AddScoped<IEmailService, LoggingEmailService>();
        services.AddScoped<IAuthService, AuthService>();
        services.AddMemoryCache();

        // 5. JWT bearer authentication. AddIdentity sets the default authenticate/challenge schemes
        //    to its cookie schemes; we override all three defaults to Bearer so an unauthenticated
        //    request gets a 401 (not a 302 redirect to a login page) and tokens drive authorization.
        var jwt = configuration.GetSection(JwtOptions.SectionPath).Get<JwtOptions>() ?? new JwtOptions();
        services.AddAuthentication(options =>
            {
                options.DefaultScheme = JwtBearerDefaults.AuthenticationScheme;
                options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
                options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
            })
            .AddJwtBearer(options =>
            {
                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidIssuer = jwt.Issuer,
                    ValidateAudience = true,
                    ValidAudience = jwt.Audience,
                    ValidateIssuerSigningKey = true,
                    IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt.Secret)),
                    ValidateLifetime = true,
                    ClockSkew = TimeSpan.Zero,
                    RoleClaimType = "role",
                };
            });

        return services;
    }
}
