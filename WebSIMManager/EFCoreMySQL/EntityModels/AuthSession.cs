using System.ComponentModel.DataAnnotations;

namespace EFCoreMySQL.EntityModels;

public class AuthSession
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    [MaxLength(64)] public string TokenHash { get; set; } = "";
    [MaxLength(64)] public string? PreviousTokenHash { get; set; }
    public DateTime? PreviousTokenExpiresUtc { get; set; }
    public DateTime ExpiresUtc { get; set; }
    public DateTime? RevokedUtc { get; set; }
    public DateTime CreatedUtc { get; set; }
    [MaxLength(16)] public string ClientType { get; set; } = "API";
    public AppUser User { get; set; } = null!;
}
