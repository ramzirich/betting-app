using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace BetTracker.Auth.Entities;

/// <summary>
/// A persisted refresh token. Tokens are stored as SHA-256 hashes (never in plaintext) and are
/// single-use: redeeming one rotates it into a replacement. All tokens descended from a single
/// login share a <see cref="FamilyId"/>; detecting reuse of a rotated token lets the whole family
/// be revoked at once. <see cref="RowVersion"/> guards against concurrent redemption.
/// </summary>
public class RefreshToken
{
    [Key]
    public Guid Id { get; set; } = Guid.NewGuid();

    /// <summary>SHA-256 hash of the opaque token value handed to the client. Unique.</summary>
    [Required]
    public string Token { get; set; } = string.Empty;

    /// <summary>Foreign key to the owning <c>ApplicationUser</c> (cascade delete).</summary>
    [Required]
    public string UserId { get; set; } = string.Empty;

    /// <summary>Identifier shared by every token in this rotation chain.</summary>
    public Guid FamilyId { get; set; }

    public DateTime ExpiresAt { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    /// <summary>Set when the token is rotated or explicitly revoked.</summary>
    public DateTime? RevokedAt { get; set; }

    /// <summary>Hash of the token that superseded this one when it was rotated.</summary>
    public string? ReplacedByToken { get; set; }

    /// <summary>EF Core optimistic-concurrency token, preventing double redemption.</summary>
    [Timestamp]
    public byte[] RowVersion { get; set; } = Array.Empty<byte>();

    /// <summary>True once the token has been revoked or its lifetime has elapsed.</summary>
    [NotMapped]
    public bool IsRevoked => RevokedAt.HasValue || DateTime.UtcNow >= ExpiresAt;
}
