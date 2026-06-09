# BetTracker.Auth

A self-contained authentication library for ASP.NET Core 8: account lifecycle (registration,
email confirmation, password reset), credential + TOTP two-factor sign-in, and rotating refresh
tokens with family-based reuse detection. Every operation returns an `AuthResult<T>` carrying either
a value or a typed `AuthError` — callers branch exhaustively instead of catching exceptions for
expected failures.

---

## 1. Installation

Add a project (or package) reference to the library:

```xml
<ItemGroup>
  <ProjectReference Include="..\BetTracker.Auth\BetTracker.Auth.csproj" />
</ItemGroup>
```

The library targets `net8.0` and pulls in ASP.NET Core Identity, EF Core (SQL Server),
`System.IdentityModel.Tokens.Jwt`, and `Otp.NET` transitively. The EF Core **Tools** package
(`Microsoft.EntityFrameworkCore.Design`) must be referenced by the **startup** project for
migrations to run:

```xml
<ItemGroup>
  <PackageReference Include="Microsoft.EntityFrameworkCore.Design" Version="8.*" />
</ItemGroup>
```

---

## 2. Configuration (`appsettings.json`)

```json
{
  "ConnectionStrings": {
    "AuthDb": "Server=(localdb)\\mssqllocaldb;Database=BetTrackerAuth;Trusted_Connection=True;MultipleActiveResultSets=true"
  },
  "Auth": {
    "AppName": "BetTracker",
    "RequireEmailConfirmation": true,
    "PendingTwoFactorStateTtlSeconds": "300",
    "Jwt": {
      "Secret": "REPLACE_ME_WITH_A_32_CHARACTER_OR_LONGER_SECRET_KEY",
      "Issuer": "https://bettracker.local",
      "Audience": "https://bettracker.local",
      "AccessTokenExpiryMinutes": 15,
      "RefreshTokenExpiryDays": 7
    }
  }
}
```

| Field | Meaning |
|---|---|
| `ConnectionStrings:AuthDb` | **Required.** SQL Server connection string for the Identity + refresh-token schema. Start-up validation fails if it is missing. |
| `Auth:AppName` | Display name used as the issuer label in authenticator apps (the `otpauth://` URI) and in emails. |
| `Auth:RequireEmailConfirmation` | When `true`, accounts must confirm their email before they can sign in (login returns `EmailNotConfirmed`). Also sets Identity's `SignIn.RequireConfirmedEmail`. |
| `Auth:PendingTwoFactorStateTtlSeconds` | Lifetime (seconds, as a string) of the short-lived pending-2FA state token issued at login. Defaults to `300` (5 minutes) if unparseable. |
| `Auth:Jwt:Secret` | **Required, ≥ 32 chars.** Symmetric HMAC-SHA256 signing key. Start-up validation rejects values shorter than 32 chars, the literal `REPLACE_ME`, or all-zeros. Store it in a secret manager / environment variable in production. |
| `Auth:Jwt:Issuer` | **Required.** The `iss` claim and the validated issuer. |
| `Auth:Jwt:Audience` | **Required.** The `aud` claim and the validated audience. |
| `Auth:Jwt:AccessTokenExpiryMinutes` | Access-token lifetime in minutes (1–1440). Default `15`. |
| `Auth:Jwt:RefreshTokenExpiryDays` | Refresh-token lifetime in days (1–90). Default `7`. |

---

## 3. Implementing `IEmailService`

The library ships a development `LoggingEmailService` (it logs the link instead of sending mail).
Replace it in production. A minimal SMTP implementation:

```csharp
using System.Net;
using System.Net.Mail;
using BetTracker.Auth.Abstractions;

/// <summary>Sends transactional auth emails over SMTP.</summary>
public sealed class SmtpEmailService(IConfiguration config) : IEmailService
{
    private readonly string _from = config["Email:From"]!;

    private async Task SendAsync(string to, string subject, string body, CancellationToken ct)
    {
        using var client = new SmtpClient(config["Email:Host"], int.Parse(config["Email:Port"]!))
        {
            Credentials = new NetworkCredential(config["Email:User"], config["Email:Password"]),
            EnableSsl = true,
        };
        using var message = new MailMessage(_from, to, subject, body) { IsBodyHtml = true };
        await client.SendMailAsync(message, ct); // throws on delivery failure → EmailServiceUnavailableError
    }

    public Task SendEmailConfirmationAsync(string toEmail, string userName, string confirmationLink, CancellationToken ct = default)
        => SendAsync(toEmail, "Confirm your email", $"Hello {userName}, confirm: <a href=\"{confirmationLink}\">here</a>", ct);

    public Task SendPasswordResetAsync(string toEmail, string userName, string resetLink, CancellationToken ct = default)
        => SendAsync(toEmail, "Reset your password", $"Hello {userName}, reset: <a href=\"{resetLink}\">here</a>", ct);

    public Task Send2FAEnabledNotificationAsync(string toEmail, string userName, CancellationToken ct = default)
        => SendAsync(toEmail, "Two-factor authentication enabled", $"Hello {userName}, 2FA is now on.", ct);

    public Task Send2FADisabledNotificationAsync(string toEmail, string userName, CancellationToken ct = default)
        => SendAsync(toEmail, "Two-factor authentication disabled", $"Hello {userName}, 2FA is now off.", ct);
}
```

Register your implementation **after** `AddBetTrackerAuth` so it overrides the default:

```csharp
builder.Services.AddBetTrackerAuth(builder.Configuration);
builder.Services.AddScoped<IEmailService, SmtpEmailService>();
```

> **SendGrid:** prefer the official transactional API over SMTP. Reference `SendGrid`, inject
> `ISendGridClient`, and call `SendEmailAsync(MailHelper.CreateSingleEmail(...))` inside each method.
> Treat a non-2xx response (or a thrown exception) as a delivery failure so the auth flows surface
> `EmailServiceUnavailableError`.

**Contract:** implementations should **throw** on delivery failure. `RegisterAsync` translates that
into `EmailServiceUnavailableError`; `ForgotPasswordAsync` swallows and logs it (so a failure can't
be used to probe which emails are registered).

---

## 4. Registration (`Program.cs`)

```csharp
using BetTracker.Auth.Data;
using BetTracker.Auth.Extensions;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddBetTrackerAuth(builder.Configuration);
builder.Services.AddControllers();

var app = builder.Build();

// Apply pending migrations on start-up in Development.
if (app.Environment.IsDevelopment())
{
    using var scope = app.Services.CreateScope();
    await scope.ServiceProvider.GetRequiredService<AuthDbContext>().Database.MigrateAsync();
}

app.UseHttpsRedirection();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();
```

`AddBetTrackerAuth` registers: validated options (fail-fast on start), the `AuthDbContext`,
ASP.NET Core Identity (password policy: ≥ 8 chars, digit + uppercase required, non-alphanumeric not
required; lockout after 5 failures for 15 minutes; unique email), the `ITokenService` /
`ITwoFactorService` / `IEmailService` / `IAuthService` services, an in-memory cache, and JWT bearer
authentication (Bearer is the default scheme).

---

## 5. Two-factor setup flow (client perspective)

Enabling TOTP 2FA on an authenticated account:

1. **Begin setup** — `POST /api/auth/setup-2fa` (with the access-token bearer).
   The response is a `TwoFactorSetupResult`:
   - `sharedSecret` — base32 key for manual entry.
   - `qrCodeUri` — an `otpauth://totp/...` URI; render it as a QR code.
   - `backupCodes` — **shown once.** Tell the user to store them; they are not retrievable later.
   The server persists this as a *pending* (not-yet-active) secret. 2FA is **not** on yet.
2. **Scan / enter** — the user adds the secret to their authenticator app (Google Authenticator,
   1Password, etc.) by scanning the QR code or typing the base32 secret.
3. **Confirm** — `POST /api/auth/verify-2fa` with `{ pendingStateToken, code }`, where `code` is the
   current 6-digit TOTP. For the setup-confirmation the authenticated client supplies its own user
   id as `pendingStateToken`. On a valid code the server promotes the pending secret to active, sets
   `TwoFactorEnabled = true`, sends the "2FA enabled" notification, and returns a fresh `TokenPair`.
   An invalid code returns `InvalidTwoFactorCode`; nothing is enabled.

Signing in once 2FA is active:

4. **Login** — `POST /api/auth/login`. Because 2FA is enabled, the response is HTTP **200** with
   `{ requiresTwoFactor: true, pendingStateToken }` (a short-lived random token, TTL =
   `PendingTwoFactorStateTtlSeconds`). No tokens are issued yet.
5. **Verify** — `POST /api/auth/verify-2fa` with `{ pendingStateToken, code }`, where `code` is a
   6-digit TOTP **or** one of the 8-character backup codes. On success the server returns a
   `TokenPair`. Each backup code works exactly once.

Disabling: `POST /api/auth/disable-2fa` clears the active secret, pending secret, and backup codes,
and sends the "2FA disabled" notification.

---

## 6. Error codes & recommended client behavior

Every failure response carries a stable `errorCode` (the `AuthError` type name without the `Error`
suffix). Recommended HTTP status and client handling:

| `errorCode` | HTTP | Recommended client behavior |
|---|---|---|
| `EmailAlreadyExists` | 409 | Prompt to sign in or reset password instead. |
| `WeakPassword` | 400 | Show the password-policy violations from `validationErrors` / message. |
| `RegistrationFailed` | 400 | Show a generic "could not register" message; surface details if present. |
| `EmailServiceUnavailable` | 503 | Inform the user mail is down; offer retry. |
| `InvalidCredentials` | 401 | Show "email or password is incorrect" (do **not** distinguish the two). |
| `EmailNotConfirmed` | 403 | Prompt to confirm email; offer to resend confirmation. |
| `AccountLockedOut` | 423 | Show locked-until time; disable login until it passes. |
| *(two-factor required)* | 200 | Not an error: read `pendingStateToken`, prompt for the 2FA code. |
| `InvalidPendingState` | 400 | The 2FA session expired — restart sign-in from login. |
| `InvalidTwoFactorCode` | 401 | Let the user re-enter the code (or use a backup code). |
| `TwoFactorAlreadyEnabled` | 409 | Hide/disable the "enable 2FA" action. |
| `TwoFactorNotEnabled` | 400 | Hide/disable the "disable 2FA" action. |
| `InvalidRefreshToken` | 401 | Discard tokens; send the user back to login. |
| `RevokedRefreshToken` | 401 | Discard tokens; send the user back to login. |
| `TokenFamilyRevoked` | 401 | **Security event** — all sessions were revoked; force re-login. |
| `ConcurrentTokenRedemption` | 401 | Two refreshes raced; retry once with the latest token, else re-login. |
| `InvalidPasswordResetToken` | 400 | Token bad/expired — restart the forgot-password flow. |
| `PasswordResetFailed` | 400 | Show the new-password policy violations. |
| `InvalidEmailConfirmationToken` | 400 | Link bad/expired — offer to resend confirmation. |
| `EmailAlreadyConfirmed` | 400 | Treat as already-done; route to login. |
| `UserNotFound` | 404 | Generic "not found"; avoid confirming account existence where it matters. |
| `ValidationFailed` | 400 | Model-binding failure — show field errors from `validationErrors`. |

---

## 7. Security notes

### Refresh-token rotation & family revocation
Refresh tokens are **single-use** and stored only as SHA-256 hashes (base64url) — the raw value
never touches the database. Every token issued from one login shares a `FamilyId`. On refresh the
presented token is rotated: the old one is revoked (with `ReplacedByToken` recording the successor's
hash) and a new token is issued in the same family.

If a token that has **already been rotated** (i.e. revoked) is presented again, that signals theft —
the legitimate client and an attacker can't both hold the same valid token. The service responds by
revoking the **entire family** (`RevokeTokenFamilyAsync`) and returning `TokenFamilyRevoked`, ending
every session derived from that login. A row-version concurrency token guards against two requests
redeeming the same token at once (`ConcurrentTokenRedemption`).

### 2FA pending-state pattern
A password-correct login for a 2FA-enabled account does **not** return tokens. Instead it issues a
short-lived, random `pendingStateToken` stored server-side in the memory cache (keyed to the user id,
TTL = `PendingTwoFactorStateTtlSeconds`) and returns `TwoFactorRequired`. Tokens are minted only
after `Verify2FAAsync` validates a TOTP or backup code against that pending session, which is then
removed from the cache. This keeps the second factor mandatory and time-boxed, and means an
intercepted `pendingStateToken` is useless without the authenticator.

### Logging & secrets
The library never logs raw refresh tokens, passwords, or TOTP secrets. JWTs carry a `jti`
(token id) for correlation, and refresh tokens are persisted and compared only as hashes. 2FA secret
columns (`TwoFactorSecretKey`, `BackupCodes`, `PendingTwoFactorSecret`) are `[JsonIgnore]` so they
can never be serialized to a client, and backup codes are stored as SHA-256 hashes and consumed via
constant-time comparison (`CryptographicOperations.FixedTimeEquals`).

---

## Build, migrate, verify

Create the initial migration (already generated as `InitialAuth`):

```bash
dotnet ef migrations add InitialAuth \
  --project BetTracker.Auth \
  --startup-project BetTracker.Auth.API \
  --context AuthDbContext \
  --output-dir Data/Migrations
```

Verify the build:

```bash
dotnet build BetTracker.Auth.sln
```

Apply the schema (Development applies it automatically on start-up via `MigrateAsync`, or run):

```bash
dotnet ef database update \
  --project BetTracker.Auth \
  --startup-project BetTracker.Auth.API \
  --context AuthDbContext
```
