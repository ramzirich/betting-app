using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using BetTracker.Auth.Abstractions;
using BetTracker.Auth.API.Models;
using BetTracker.Auth.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BetTracker.Auth.API.Controllers;

/// <summary>
/// Demo HTTP surface over <see cref="IAuthService"/>. Each action validates its model, invokes the
/// service, and maps the typed <see cref="AuthError"/> to the appropriate HTTP status code.
/// </summary>
[ApiController]
[Route("api/auth")]
public sealed class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService) => _authService = authService;

    private CancellationToken Ct => HttpContext.RequestAborted;

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest request)
    {
        if (ValidationError<TokenPair>() is { } invalid)
        {
            return invalid;
        }

        var result = await _authService.RegisterAsync(request, Ct);
        return result.Match(
            pair => StatusCode(StatusCodes.Status201Created, ApiResponse<TokenPair>.Ok(pair)),
            Error<TokenPair>);
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        if (ValidationError<TokenPair>() is { } invalid)
        {
            return invalid;
        }

        var result = await _authService.LoginAsync(request, Ct);

        // 2FA is required: not an error to the client — hand back the pending-state token at 200.
        if (!result.Succeeded && result.Error is TwoFactorRequiredError tfa)
        {
            return Ok(ApiResponse<object>.Ok(new { requiresTwoFactor = true, pendingStateToken = tfa.PendingStateToken }));
        }

        return result.Match(
            pair => Ok(ApiResponse<TokenPair>.Ok(pair)),
            Error<TokenPair>);
    }

    [HttpPost("verify-2fa")]
    public async Task<IActionResult> VerifyTwoFactor([FromBody] VerifyTwoFactorRequest request)
    {
        if (ValidationError<TokenPair>() is { } invalid)
        {
            return invalid;
        }

        var result = await _authService.Verify2FAAsync(request, Ct);
        return result.Match(pair => Ok(ApiResponse<TokenPair>.Ok(pair)), Error<TokenPair>);
    }

    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh([FromBody] RefreshTokenRequest request)
    {
        if (ValidationError<TokenPair>() is { } invalid)
        {
            return invalid;
        }

        var result = await _authService.RefreshTokenAsync(request, Ct);
        return result.Match(pair => Ok(ApiResponse<TokenPair>.Ok(pair)), Error<TokenPair>);
    }

    [HttpPost("revoke")]
    [Authorize]
    public async Task<IActionResult> Revoke([FromBody] RefreshTokenRequest request)
    {
        if (ValidationError<Unit>() is { } invalid)
        {
            return invalid;
        }

        var result = await _authService.RevokeTokenAsync(request.RefreshToken, Ct);
        return result.Match<IActionResult>(_ => NoContent(), Error<Unit>);
    }

    [HttpPost("confirm-email")]
    public async Task<IActionResult> ConfirmEmail([FromBody] ConfirmEmailRequest request)
    {
        if (ValidationError<Unit>() is { } invalid)
        {
            return invalid;
        }

        var result = await _authService.ConfirmEmailAsync(request.UserId, request.Token, Ct);
        return result.Match(_ => Ok(ApiResponse<Unit>.Ok(Unit.Value)), Error<Unit>);
    }

    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequest request)
    {
        if (ValidationError<Unit>() is { } invalid)
        {
            return invalid;
        }

        var result = await _authService.ForgotPasswordAsync(request.Email, Ct);
        return result.Match(_ => Ok(ApiResponse<Unit>.Ok(Unit.Value)), Error<Unit>);
    }

    [HttpPost("reset-password")]
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequest request)
    {
        if (ValidationError<Unit>() is { } invalid)
        {
            return invalid;
        }

        var result = await _authService.ResetPasswordAsync(request, Ct);
        return result.Match(_ => Ok(ApiResponse<Unit>.Ok(Unit.Value)), Error<Unit>);
    }

    [HttpPost("setup-2fa")]
    [Authorize]
    public async Task<IActionResult> SetupTwoFactor()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized();
        }

        var result = await _authService.Setup2FAAsync(userId, Ct);
        return result.Match(setup => Ok(ApiResponse<TwoFactorSetupResult>.Ok(setup)), Error<TwoFactorSetupResult>);
    }

    [HttpPost("disable-2fa")]
    [Authorize]
    public async Task<IActionResult> DisableTwoFactor()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized();
        }

        var result = await _authService.Disable2FAAsync(userId, Ct);
        return result.Match(_ => Ok(ApiResponse<Unit>.Ok(Unit.Value)), Error<Unit>);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────────────────

    /// <summary>Returns a 400 validation response when the model is invalid; otherwise <c>null</c>.</summary>
    private IActionResult? ValidationError<T>()
    {
        if (ModelState.IsValid)
        {
            return null;
        }

        var errors = ModelState.Values
            .SelectMany(v => v.Errors)
            .Select(e => e.ErrorMessage)
            .Where(m => !string.IsNullOrEmpty(m));

        return BadRequest(ApiResponse<T>.ValidationFail(errors));
    }

    /// <summary>Maps an <see cref="AuthError"/> to its HTTP response.</summary>
    private ObjectResult Error<T>(AuthError error) =>
        StatusCode(StatusForError(error), ApiResponse<T>.Fail(error));

    private static int StatusForError(AuthError error) => error switch
    {
        EmailAlreadyExistsError => StatusCodes.Status409Conflict,
        WeakPasswordError or RegistrationFailedError => StatusCodes.Status400BadRequest,
        EmailServiceUnavailableError => StatusCodes.Status503ServiceUnavailable,
        InvalidCredentialsError => StatusCodes.Status401Unauthorized,
        EmailNotConfirmedError => StatusCodes.Status403Forbidden,
        AccountLockedOutError => StatusCodes.Status423Locked,
        TwoFactorRequiredError => StatusCodes.Status200OK,
        InvalidPendingStateError => StatusCodes.Status400BadRequest,
        InvalidTwoFactorCodeError => StatusCodes.Status401Unauthorized,
        TwoFactorAlreadyEnabledError => StatusCodes.Status409Conflict,
        TwoFactorNotEnabledError => StatusCodes.Status400BadRequest,
        InvalidRefreshTokenError
            or RevokedRefreshTokenError
            or TokenFamilyRevokedError
            or ConcurrentTokenRedemptionError => StatusCodes.Status401Unauthorized,
        InvalidPasswordResetTokenError or PasswordResetFailedError => StatusCodes.Status400BadRequest,
        InvalidEmailConfirmationTokenError or EmailAlreadyConfirmedError => StatusCodes.Status400BadRequest,
        UserNotFoundError => StatusCodes.Status404NotFound,
        _ => StatusCodes.Status400BadRequest,
    };
}

/// <summary>Body for the email-confirmation endpoint.</summary>
public sealed record ConfirmEmailRequest
{
    [Required] public string UserId { get; init; } = string.Empty;
    [Required] public string Token { get; init; } = string.Empty;
}

/// <summary>Body for the forgot-password endpoint.</summary>
public sealed record ForgotPasswordRequest
{
    [Required]
    [EmailAddress]
    public string Email { get; init; } = string.Empty;
}
