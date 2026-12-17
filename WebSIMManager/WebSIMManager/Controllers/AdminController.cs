using Commons.Constants;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Mvc;
using Models.ViewModels;
using Repositories.Interface;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using System.Net;
using Commons.Sessions;

namespace WebSIMManager.Controllers
{
    public class AdminController : BaseController
    {
        private readonly IAccountRepository _accountRepository;

        public AdminController(IAccountRepository accountRepository)
        {
            _accountRepository = accountRepository;
        }

        [Authorize]
        [Route("admin")]
        public IActionResult Index()
        {
            string ip = Response.HttpContext.Connection.RemoteIpAddress.ToString();
            if (ip == "::1")
            {
                ip = Dns.GetHostEntry(Dns.GetHostName()).AddressList[1].ToString();
            }
            SessionsData.IPAddress = ip;
            return RedirectToAction("AskSim", "SIMOrder"); ;
        }
        [Route("login")]
        public async Task<IActionResult> Login()
        {
            if (User.Identity?.IsAuthenticated == true)
                return User.FindFirstValue("CmsIsStaff") == "false"
                    ? RedirectToAction("Index", "AppAgent")
                    : RedirectToAction(nameof(Index));

            ViewBag.ShowCaptcha = 0;
            if (CmsRefreshCookie.TryRead(Request, out var sessionId, out var refreshToken))
                await _accountRepository.RevokeCmsSession(sessionId, refreshToken);
            CmsRefreshCookie.Delete(HttpContext);
            await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
            await HttpContext.SignOutAsync(Microsoft.AspNetCore.Identity.IdentityConstants.ApplicationScheme);
            foreach (var cookie in HttpContext.Request.Cookies.Keys.Where(name =>
                name.Contains("AspNetCore.Identity.Application") ||
                name.Contains("AspNetCore.Cookies") ||
                name == "AuthCookie" || name == ".AdventureWorks.Session"))
                Response.Cookies.Delete(cookie);
            return View();
        }
        //
        [HttpPost]
        [Route("login")]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Login(LoginRequest loginData)
        {
            if (!ModelState.IsValid)
            {
                return View(loginData);
            }
            ViewBag.ShowCaptcha = 0;
            var countLogin = _accountRepository.GetCountIPLogin(HttpContext.Connection.RemoteIpAddress.ToString());
            if (countLogin >= 3)
                ViewBag.ShowCaptcha = 1;

            //if (countLogin >= 4)
            //{
            //    if (!CaptchaHelper.ValidateCaptchaCode(loginData.CaptchaCode, HttpContext))
            //    {
            //        ModelState.AddModelError(String.Empty, "Mã captcha bạn nhập không đúng.");
            //        return View(loginData);
            //    }
            //}

            var response = await _accountRepository.Authenticate(loginData);
            if (response.Code == "0")
            {
                ModelState.AddModelError(String.Empty, response.Message ?? "");
                return View(loginData);
            }
            if (response.Code == "-1")
            {
                ViewBag.LoginErr = "";

                ModelState.AddModelError(String.Empty, "Thông tin đăng nhập không đúng.");
                return View(loginData);
            }

            _accountRepository.ResetCountIPLogin(HttpContext.Connection.RemoteIpAddress.ToString());
            if (CmsRefreshCookie.TryRead(Request, out var previousSessionId, out var previousToken))
                await _accountRepository.RevokeCmsSession(previousSessionId, previousToken);
            var cmsSession = await _accountRepository.CreateCmsSession(response.Data.Id);
            var userPrincipal = CmsRefreshCookie.CreatePrincipal(response.Data.Id, response.Data.Username ?? "", cmsSession.SessionId, response.Data.IsStaff);

            var autheProperties = new AuthenticationProperties
            {
                ExpiresUtc = DateTimeOffset.UtcNow.AddMinutes(15),
                IsPersistent = true
            };

            await HttpContext.SignInAsync(
                CookieAuthenticationDefaults.AuthenticationScheme,
                userPrincipal,
                autheProperties);
            CmsRefreshCookie.Write(HttpContext, cmsSession.SessionId, cmsSession.RefreshToken);

            if (response.Data.IsStaff) return RedirectToAction("Index", "Admin");
            else return RedirectToAction("Index", "AppAgent");
        }

        [Route("logout")]
        public async Task<IActionResult> Logout()
        {
            if (Guid.TryParse(User.FindFirstValue("CmsSessionId"), out var sessionId))
                await _accountRepository.RevokeCmsSession(sessionId);
            if (CmsRefreshCookie.TryRead(Request, out var refreshSessionId, out var refreshToken) && refreshSessionId != sessionId)
                await _accountRepository.RevokeCmsSession(refreshSessionId, refreshToken);
            CmsRefreshCookie.Delete(HttpContext);
            if (HttpContext.Request.Cookies.Count > 0)
            {
                var siteCookies = HttpContext.Request.Cookies.Where(c => c.Key.Contains("AspNetCore.") ||
                        c.Key.Contains("Microsoft.Authentication") ||
                        c.Key.Contains("AuthCookie") ||
                        c.Key.Contains(".AdventureWorks.Session"));
                foreach (var cookie in siteCookies)
                {
                    Response.Cookies.Delete(cookie.Key);
                }
            }

            SessionsData.IPAddress = "";
            await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
            await HttpContext.SignOutAsync(Microsoft.AspNetCore.Identity.IdentityConstants.ApplicationScheme);
            HttpContext.Session.Clear();
            return RedirectToAction(nameof(Login));
        }        
        [Route("forbidden")]
        public IActionResult Forbidden()
        {
            return View();
        }

    }
}
