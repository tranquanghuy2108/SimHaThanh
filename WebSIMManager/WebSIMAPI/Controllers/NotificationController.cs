using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Models.Responses;
using Models.ViewModels;
using Repositories.Interface;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace WebSIMAPI.Controllers
{
    [Route("api/noti")]
    [ApiController]
    [Authorize]
    public class NotificationController : ControllerBase
    {
        private readonly INotificationRepository _notiRepository;
        public NotificationController(INotificationRepository notiRepository)
        {
            _notiRepository = notiRepository;
        }

        [HttpPost("get-my-noti")]
        [ProducesResponseType(typeof(ResponseDataViewModel<NotificationModel>), 200)]
        public IActionResult GetNotification([FromBody] Guid userId)
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var currentUserId)) return Unauthorized();
            return Ok(_notiRepository.GetNotificationByUser(currentUserId));
        }

        [HttpPost("read-noti")]
        [ProducesResponseType(typeof(ResponseDataModel<string>), 200)]
        public IActionResult ReadNotification([FromBody] ReadNotification request)
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var userId)) return Unauthorized();
            request.userId = userId;
            return Ok(_notiRepository.ReadNotification(request));
        }

    }
}
