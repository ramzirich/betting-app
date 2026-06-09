namespace BetTracker.Auth.Models;

/// <summary>
/// Functional result wrapper for auth operations: carries either a success value of type
/// <typeparamref name="T"/> or an <see cref="AuthError"/>, never both. Use <see cref="Match{TResult}"/>
/// to handle both branches exhaustively.
/// </summary>
public sealed class AuthResult<T>
{
    public bool Succeeded { get; }
    public T? Value { get; }
    public AuthError? Error { get; }

    private AuthResult(T value)
    {
        Succeeded = true;
        Value = value;
    }

    private AuthResult(AuthError error)
    {
        Succeeded = false;
        Error = error;
    }

    public static AuthResult<T> Ok(T value) => new(value);

    public static AuthResult<T> Fail(AuthError error) => new(error);

    /// <summary>Projects the result into a single value by handling both branches.</summary>
    public TResult Match<TResult>(Func<T, TResult> onSuccess, Func<AuthError, TResult> onError)
        => Succeeded ? onSuccess(Value!) : onError(Error!);
}

/// <summary>
/// The unit type — a single, valueless value used as the payload of operations that succeed
/// without producing data (the functional equivalent of <c>void</c> in a generic context).
/// </summary>
public sealed record Unit
{
    public static readonly Unit Value = new();
}
