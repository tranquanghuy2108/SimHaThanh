using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Models.Requests;
using Models.Responses;
using Models.ViewModels;
using Repositories.Interface;

namespace WebSIMAPI.Controllers
{
    [Route("api/auction")]
    [ApiController]
    [Authorize]
    public class AuctionController : Controller
    {
        private readonly IAuctionRepository _auctionRepository;
        public AuctionController(IAuctionRepository auctionRepository)
        {
            _auctionRepository = auctionRepository;
        }

        [HttpPost("get-current-auction")]
        [ProducesResponseType(typeof(ResponseDataViewModel<AuctionViewModel>), 200)]
        public ResponseDataViewModel<AuctionViewModel> GetCurrentAuction()
        {
            return _auctionRepository.GetCurentAuction();
        }
        [HttpPost("get-my-auction")]
        [ProducesResponseType(typeof(ResponseDataViewModel<AuctionViewModel>), 200)]
        public IActionResult GetMyAuction([FromBody] Guid userId)
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var currentUserId)) return Unauthorized();
            return Ok(_auctionRepository.GetMyAuction(currentUserId));
        }
        [HttpPost("get-all-auction")]
        [ProducesResponseType(typeof(ResponseDataViewModel<AuctionViewModel>), 200)]
        public ResponseDataViewModel<AuctionViewModel> GetAuction([FromBody] GetPagingRequest request)
        {
            return _auctionRepository.GetAuction(request);
        }
        [HttpPost("bidding-auction")]
        [ProducesResponseType(typeof(ResponseDataModel<string>), 200)]
        public IActionResult BiddingAuction([FromBody] AuctionUserBiddingModel request)
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var userId)) return Unauthorized();
            request.UserId = userId;
            return Ok(_auctionRepository.CreateBiddingAuction(request));
        }
    }
}
