using System.Globalization;
using EFCoreMySQL.DataContext;
using EFCoreMySQL.EntityModels;
using Interfaces;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Localization;
using Microsoft.EntityFrameworkCore;
using Repositories.Implement;
using Repositories.Interface;
using Services;
using WebSIMManager;

// Ngăn BrowserLink tự inject
Environment.SetEnvironmentVariable("DOTNET_USE_POLLING_FILE_WATCHER", "1");
Environment.SetEnvironmentVariable("ASPNETCORE_HOSTINGSTARTUPASSEMBLIES", "");

// Cấu hình ngôn ngữ mặc định (vi-VN hoặc en-US tuỳ bạn muốn)
var defaultCulture = new CultureInfo("en-US"); // hoặc "en-US"
var localizationOptions = new RequestLocalizationOptions
{
    DefaultRequestCulture = new RequestCulture(defaultCulture),
    SupportedCultures = new List<CultureInfo> { defaultCulture },
    SupportedUICultures = new List<CultureInfo> { defaultCulture },
};
var builder = WebApplication.CreateBuilder(args);

// Handle Configuration
var settings = builder.Configuration.GetSection("Settings").Get<Models.Config.Settings>();

builder.WebHost.ConfigureKestrel(options =>
{
    options.Limits.MaxRequestBodySize = null; // Bỏ giới hạn kích thước body request
    // Cho phép một lần mở /login với cookie cũ đã bị chia nhiều mảnh để xóa chúng.
    options.Limits.MaxRequestHeadersTotalSize = 128 * 1024;
});

// Add services to the container.
var services = builder.Services;

// Tăng kích thước giới hạn request
services.Configure<FormOptions>(options =>
{
    options.ValueCountLimit = int.MaxValue; // Đặt giới hạn số lượng value tối đa
    options.ValueLengthLimit = int.MaxValue; // Đặt giới hạn độ dài của từng value tối đa
    options.KeyLengthLimit = int.MaxValue; // Đặt giới hạn độ dài của từng key tối đa
    options.MultipartBodyLengthLimit = long.MaxValue; // Đặt giới hạn kích thước của multipart body tối đa
});
services.AddControllersWithViews(options =>
{
    options.MaxModelBindingCollectionSize = int.MaxValue; // Tăng giới hạn model request
});

//Add config for Session
services.AddDistributedMemoryCache();
services.AddSession(options =>
{
    options.IdleTimeout = TimeSpan.FromHours(2);
    options.Cookie.Name = "SimHaThanh.CmsSession";
    options.Cookie.IsEssential = true;
    options.Cookie.SameSite = SameSiteMode.Lax;
    options.Cookie.SecurePolicy = CookieSecurePolicy.SameAsRequest;
});

//Config for data connection
services.AddDbContext<SIMCenterDbContext>(option =>
    option.UseMySql(settings.ConnectionStr, ServerVersion.AutoDetect(settings.ConnectionStr))
);

//Config when login
services
    .AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(option =>
    {
        option.Cookie.Name = "SimHaThanh.CmsAuth";
        option.Events.OnValidatePrincipal = async context =>
        {
            var userIdText = context
                .Principal?.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)
                ?.Value;
            var sessionText = context.Principal?.FindFirst("CmsSessionId")?.Value;
            if (
                !Guid.TryParse(userIdText, out var userId)
                || !Guid.TryParse(sessionText, out var sessionId)
            )
            {
                context.RejectPrincipal();
                return;
            }
            var repository =
                context.HttpContext.RequestServices.GetRequiredService<IAccountRepository>();
            if (!await repository.IsCmsSessionValid(sessionId, userId))
                context.RejectPrincipal();
        };
        option.LoginPath = "/login";
        option.LogoutPath = "/logout";
        option.Cookie.SameSite = SameSiteMode.Lax;
        option.Cookie.SecurePolicy = CookieSecurePolicy.SameAsRequest;
        option.Cookie.IsEssential = true;
        option.SlidingExpiration = false;
        option.ExpireTimeSpan = TimeSpan.FromMinutes(30);
    });

services
    .AddIdentity<AppUser, AppRole>()
    .AddEntityFrameworkStores<SIMCenterDbContext>()
    .AddDefaultTokenProviders();

// Identity registers its own cookie defaults. CMS authorizes through the validated session cookie.
services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = CookieAuthenticationDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = CookieAuthenticationDefaults.AuthenticationScheme;
    options.DefaultSignInScheme = CookieAuthenticationDefaults.AuthenticationScheme;
});
services.AddTransient<IClaimsTransformation, WebSIMManager.CmsRoleClaimsTransformation>();

services.Configure<IdentityOptions>(options =>
{
    // Default Lockout settings.
    options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromDays(365 * 100);
    options.Lockout.MaxFailedAccessAttempts = 5;
    options.Lockout.AllowedForNewUsers = true;
});

//
services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
});

//DI for controler
services.AddTransient<IBufferedFileUploadService, BufferedFileUploadLocalService>();
services.AddTransient<IStreamFileUploadService, StreamFileUploadLocalService>();
services.AddSingleton<IHttpContextAccessor, HttpContextAccessor>();

//DI for Login
services.AddTransient<UserManager<AppUser>, UserManager<AppUser>>();
services.AddTransient<SignInManager<AppUser>, SignInManager<AppUser>>();
services.AddTransient<RoleManager<AppRole>, RoleManager<AppRole>>();
services.AddTransient<IAccountRepository, AccountRepository>();
services.AddTransient<IRoleRepository, RoleRepository>();

//Add log
services.AddTransient<ILogExceptionRepository, LogExceptionRepository>();
services.AddTransient<ILogActionRepository, LogActionRepository>();

//Add SIM, News
services.AddTransient<ISIMRepository, SIMRepository>();
services.AddTransient<ISIMOrderRepository, SIMOrderRepository>();
services.AddTransient<IContactRepository, ContactRepository>();
services.AddTransient<ICollaboratorsGroupRepository, CollaboratorsGroupRepository>();
services.AddTransient<INewsRepository, NewsRepository>();

//Other
services.AddTransient<IDebtRepository, DebtRepository>();
services.AddTransient<IBankRepository, BankRepository>();
services.AddTransient<IShippingUnitRepository, ShippingUnitRepository>();
services.AddTransient<IGoodsDeliveryNoteOfSimRepository, GoodsDeliveryNoteOfSimRepository>();
services.AddTransient<IWarehouseRepository, WarehouseRepository>();
services.AddTransient<ISystemConfigRepository, SystemConfigRepository>();
services.AddTransient<IAuctionRepository, AuctionRepository>();
services.AddTransient<INotificationRepository, NotificationRepository>();
services.AddTransient<IAppContentRepository, AppContentRepository>();
services.AddTransient<ICashBookRepository, CashBookRepository>();

services.AddControllersWithViews();
services.AddRazorPages();

//services.AddMvc(options =>
//    options.Filters.Add(new AutoValidateAntiforgeryTokenAttribute())).AddRazorOptions();
//Get Ip
services.AddSingleton<IHttpContextAccessor, HttpContextAccessor>();
services
    .AddMvc()
    .AddRazorPagesOptions(options =>
    {
        options.Conventions.AddPageRoute("/login", "");
    });
services.ConfigureApplicationCookie(o =>
{
    o.ExpireTimeSpan = TimeSpan.FromDays(1);
    o.SlidingExpiration = true;
});
services.AddCors(options =>
{
    options.AddPolicy(
        "AllowAll",
        policy =>
        {
            policy.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod();
        }
    );
});

// Handle Application of Game
var app = builder.Build();

// Restore the public scheme before HTTPS redirection and cookie middleware run.
app.UseForwardedHeaders();

// Đặt middleware localization
app.UseRequestLocalization(localizationOptions);

app.UseCors("AllowAll");

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();
}
else
{
    app.UseDeveloperExceptionPage();
}

using (var serviceScope = app.Services.GetRequiredService<IServiceScopeFactory>().CreateScope())
{
    var context = serviceScope.ServiceProvider.GetService<SIMCenterDbContext>();
    context.Database.Migrate();
}

app.UseHttpsRedirection();

// Before any other output generating middleware handlers

app.UseStaticFiles();

app.UseSession();

app.UseAuthentication();

// Gia hạn cookie đăng nhập khi đã hết 15 phút nhưng refresh token CMS còn hiệu lực.
app.Use(
    async (context, next) =>
    {
        if (
            context.User.Identity?.IsAuthenticated != true
            && !(
                context.Request.Path.StartsWithSegments("/login")
                && !HttpMethods.IsGet(context.Request.Method)
            )
            && !context.Request.Path.StartsWithSegments("/logout")
            && CmsRefreshCookie.TryRead(context.Request, out var sessionId, out var refreshToken)
        )
        {
            var repository = context.RequestServices.GetRequiredService<IAccountRepository>();
            var refreshed = await repository.RefreshCmsSession(sessionId, refreshToken);
            if (refreshed.HasValue)
            {
                var (userId, userName, isStaff, nextToken) = refreshed.Value;
                var principal = CmsRefreshCookie.CreatePrincipal(
                    userId,
                    userName,
                    sessionId,
                    isStaff
                );
                await context.SignInAsync(
                    CookieAuthenticationDefaults.AuthenticationScheme,
                    principal,
                    new AuthenticationProperties
                    {
                        IsPersistent = true,
                        ExpiresUtc = DateTimeOffset.UtcNow.AddMinutes(15),
                    }
                );
                if (nextToken != null)
                    CmsRefreshCookie.Write(context, sessionId, nextToken);
                context.User = await context
                    .RequestServices.GetRequiredService<IClaimsTransformation>()
                    .TransformAsync(principal);
            }
        }
        await next();
    }
);

app.UseRouting();

app.UseAuthorization();

app.MapControllerRoute(name: "default", pattern: "{controller=Acc}/{action=Index}/{id?}");
app.UseStatusCodePages(async context =>
{
    context.HttpContext.Response.Redirect("/forbidden");
});
app.UseEndpoints(endpoints =>
{
    endpoints.MapRazorPages();
    endpoints.MapGet(
        "/",
        async context =>
        {
            var destination = "/login";
            if (context.User.Identity?.IsAuthenticated == true)
                destination =
                    context.User.FindFirst("CmsIsStaff")?.Value == "false" ? "/AppAgent" : "/admin";
            context.Response.Redirect(destination);
        }
    );
});
app.MapRazorPages();

app.MapControllers(); // Sử dụng Controller

app.Run();
