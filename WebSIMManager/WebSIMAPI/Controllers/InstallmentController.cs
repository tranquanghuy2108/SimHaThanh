using Commons.Helper;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Models.ViewModels;
using Repositories.Interface;

namespace WebSIMAPI.Controllers
{
    [Route("api/tra-gop")]
    [ApiController]
    [Authorize]
    public class InstallmentController : Controller
    {

        private readonly ISIMOrderRepository _simorderRepository;
        private readonly ISystemConfigRepository _systemConfigRepository;
        public InstallmentController(ISIMOrderRepository simorderRepository, ISystemConfigRepository systemConfigRepository)
        {
            _simorderRepository = simorderRepository;
            _systemConfigRepository = systemConfigRepository;
        }

        [HttpPost("get-installment-config")]
        [ProducesResponseType(typeof(InstallmentSimConfigModel), 200)]
        public InstallmentSimConfigModel GetInstallmentConfig()
        {
            return _systemConfigRepository.GetInstallmentSimConfig();
        }

        [HttpPost("ds-sim-tra-gop")]
        [ProducesResponseType(typeof(List<InstallmentSimViewModel>), 200)]
        public IActionResult GetInstallmentSim(Guid userId)
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var currentUserId)) return Unauthorized();
            return Ok(_simorderRepository.GetInstallmentOrder(currentUserId));
        }

    }
}
