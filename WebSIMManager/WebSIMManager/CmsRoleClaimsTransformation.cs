using System.Security.Claims;
using EFCoreMySQL.DataContext;
using Microsoft.AspNetCore.Authentication;
using Microsoft.EntityFrameworkCore;

namespace WebSIMManager;

// Load granular permissions after cookie authentication, keeping the browser cookie small.
public sealed class CmsRoleClaimsTransformation : IClaimsTransformation
{
    private readonly SIMCenterDbContext _db;

    public CmsRoleClaimsTransformation(SIMCenterDbContext db) => _db = db;

    public async Task<ClaimsPrincipal> TransformAsync(ClaimsPrincipal principal)
    {
        if (principal.Identity?.IsAuthenticated != true ||
            !Guid.TryParse(principal.FindFirstValue(ClaimTypes.NameIdentifier), out var userId) ||
            principal.FindFirst("CmsSessionId") == null)
            return principal;

        var roles = await (from userRole in _db.UserRoles
                           join role in _db.Roles on userRole.RoleId equals role.Id
                           where userRole.UserId == userId
                           select role.Name).ToListAsync();

        var copy = principal.Clone();
        var identity = (ClaimsIdentity)copy.Identity!;
        foreach (var role in roles.Where(x => !string.IsNullOrWhiteSpace(x)))
            identity.AddClaim(new Claim(ClaimTypes.Role, role!));
        return copy;
    }
}
