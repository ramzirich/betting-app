namespace BetTracker.Auth.Models;

/// <summary>
/// A freshly-issued access/refresh token pair plus their absolute (UTC) expiry instants.
/// The access token is a JWT bearer credential; the refresh token is an opaque value used to
/// obtain the next pair via rotation.
/// </summary>
public sealed record TokenPair(
    string AccessToken,
    string RefreshToken,
    DateTime AccessTokenExpiry,
    DateTime RefreshTokenExpiry);
