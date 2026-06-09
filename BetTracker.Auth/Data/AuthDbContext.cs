using BetTracker.Auth.Entities;
using BetTracker.Auth.Models;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace BetTracker.Auth.Data;

/// <summary>
/// Entity Framework Core context backing the authentication library. Inherits the full ASP.NET
/// Core Identity schema (users, roles, claims, logins, tokens) for <see cref="ApplicationUser"/>
/// and adds the refresh-token table with its rotation/family indexes.
/// </summary>
public class AuthDbContext : IdentityDbContext<ApplicationUser>
{
    public AuthDbContext(DbContextOptions<AuthDbContext> options) : base(options)
    {
    }

    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.Entity<ApplicationUser>(entity =>
        {
            // QrCodeIdentifier is a public, stable handle for the account — it must be unique.
            entity.HasIndex(u => u.QrCodeIdentifier).IsUnique();

            // The 2FA secrets are short, ASCII-ish strings — cap them instead of defaulting to
            // nvarchar(max). Base32 secrets and the hashed-backup-codes JSON both fit comfortably.
            entity.Property(u => u.TwoFactorSecretKey).HasMaxLength(128);
            entity.Property(u => u.PendingTwoFactorSecret).HasMaxLength(128);
            entity.Property(u => u.BackupCodes).HasMaxLength(1024);
        });

        builder.Entity<RefreshToken>(entity =>
        {
            entity.HasKey(t => t.Id);

            entity.Property(t => t.Token).HasMaxLength(128);
            entity.HasIndex(t => t.Token).IsUnique();

            entity.HasIndex(t => t.FamilyId);

            entity.Property(t => t.ReplacedByToken).HasMaxLength(128);

            // Optimistic-concurrency guard against double redemption.
            entity.Property(t => t.RowVersion).IsRowVersion();

            entity.HasOne<ApplicationUser>()
                  .WithMany()
                  .HasForeignKey(t => t.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
