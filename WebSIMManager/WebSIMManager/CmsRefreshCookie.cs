using System.Security.Claims;
using Microsoft.AspNetCore.Authentication.Cookies;

namespace WebSIMManager;

internal static class CmsRefreshCookie
{
    public const string Name = "SimHaThanh.CmsRefresh";
    private static readonly TimeSpan Lifetime = TimeSpan.FromDays(14);

    public static ClaimsPrincipal CreatePrincipal(Guid userId, string userName, Guid sessionId, bool isStaff)
    {
        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, userId.ToString()),
            new Claim(ClaimTypes.Name, userName),
            new Claim("CmsSessionId", sessionId.ToString()),
            new Claim("CmsIsStaff", isStaff ? "true" : "false"),
        };
        return new ClaimsPrincipal(new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme));
    }

    public static bool TryRead(HttpRequest request, out Guid sessionId, out string token)
    {
        sessionId = Guid.Empty;
        token = "";
        if (!request.Cookies.TryGetValue(Name, out var value)) return false;
        var separator = value.IndexOf(':');
        if (separator <= 0 || !Guid.TryParse(value[..separator], out sessionId)) return false;
        token = value[(separator + 1)..];
        return token.Length == 64 && token.All(Uri.IsHexDigit);
    }

    public static void Write(HttpContext context, Guid sessionId, string token)
    {
        context.Response.Cookies.Append(Name, $"{sessionId}:{token}", new CookieOptions
        {
            HttpOnly = true,
            Secure = context.Request.IsHttps,
            SameSite = SameSiteMode.Lax,
            IsEssential = true,
            Path = "/",
            MaxAge = Lifetime,
        });
    }

    public static void Delete(HttpContext context) =>
        context.Response.Cookies.Delete(Name, new CookieOptions { Path = "/" });
}
