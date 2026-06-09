using BetTracker.Auth.Models;

namespace BetTracker.Auth.API.Models;

/// <summary>
/// Uniform envelope for every API response. Either carries <see cref="Data"/> (on success) or a
/// machine-readable <see cref="ErrorCode"/> plus human-readable detail (on failure). Model-binding
/// failures use <see cref="ValidationErrors"/>.
/// </summary>
public sealed class ApiResponse<T>
{
    public bool Succeeded { get; init; }
    public T? Data { get; init; }
    public string? ErrorCode { get; init; }
    public string? ErrorMessage { get; init; }
    public IReadOnlyList<string> ValidationErrors { get; init; } = [];

    public static ApiResponse<T> Ok(T data) => new() { Succeeded = true, Data = data };

    public static ApiResponse<T> Fail(AuthError error) => new()
    {
        Succeeded = false,
        // Strip the "Error" suffix so the wire code reads e.g. "InvalidCredentials".
        ErrorCode = error.GetType().Name.Replace("Error", string.Empty),
        ErrorMessage = error.Message,
    };

    public static ApiResponse<T> ValidationFail(IEnumerable<string> errors) => new()
    {
        Succeeded = false,
        ErrorCode = "ValidationFailed",
        ValidationErrors = errors.ToList(),
    };
}
