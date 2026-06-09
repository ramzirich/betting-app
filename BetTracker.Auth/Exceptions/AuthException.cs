using BetTracker.Auth.Models;

namespace BetTracker.Auth.Exceptions;

/// <summary>
/// Wraps an <see cref="AuthError"/> for the rare boundaries where a failure must propagate as a
/// thrown exception (e.g. inside middleware or a filter) instead of being returned as an
/// <see cref="AuthResult{T}"/>. The original <see cref="Error"/> is preserved for mapping.
/// </summary>
public sealed class AuthException(AuthError error) : Exception(error.Message)
{
    /// <summary>The typed auth error this exception carries.</summary>
    public AuthError Error { get; } = error;
}
