using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Models.Responses;
using Models.ViewModels;
using Repositories.Interface;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace WebSIMAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class CashBookController : ControllerBase
    {
        private readonly ICashBookRepository _cashBookRepository;
        public CashBookController(ICashBookRepository cashBookRepository)
        {
            _cashBookRepository = cashBookRepository;
        }

        [HttpPost("get-ki-quy")]
        [ProducesResponseType(typeof(List<CashBookModel>), 200)]
        public IActionResult GetCashBookByType([FromBody] GetCashBookOnApp request)
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var userId)) return Unauthorized();
            request.UserId = userId;
            return Ok(_cashBookRepository.GetCashBookByType(request));
        }

        [HttpPost("ki-quy")]
        [ProducesResponseType(typeof(ResponseDataModel<string>), 200)]
        public IActionResult CreateCashBook([FromBody] CashBookModel model)
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var userId)) return Unauthorized();
            model.UserId = userId;
            return Ok(_cashBookRepository.CreateCashBook(model, userId));
        }

        [HttpPost("tien-trong-quy")]
        [ProducesResponseType(typeof(double), 200)]
        public IActionResult GetMoneyInCash([FromBody] Guid userId)
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var currentUserId)) return Unauthorized();
            return Ok(_cashBookRepository.GetMoneyInCash(currentUserId));
        }
    }
}
