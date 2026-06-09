namespace BetTracker.Auth.Exceptions;

/// <summary>
/// Thrown for token parsing/validation failures that must surface as an exception rather than a
/// nullable result — for instance when a caller treats a malformed token as a hard error.
/// </summary>
public sealed class InvalidTokenException(string message) : Exception(message);
