using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using EFCoreMySQL.DataContext;
using Models.Responses;
using Models.ViewModels;
using Repositories.Interface;
using WebApplicationAPI;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace WebSIMAPI.Controllers
{
    [Route("api/collaborators")]
    [ApiController]
    [Authorize]
    public class CollaboratorsGroupController : ControllerBase
    {
        private readonly ICollaboratorsGroupRepository _collaboratorsGroupRepository;
        private readonly SIMCenterDbContext _context;
        public CollaboratorsGroupController(
            ICollaboratorsGroupRepository collaboratorsGroupRepository,
            SIMCenterDbContext context)
        {
            _collaboratorsGroupRepository = collaboratorsGroupRepository;
            _context = context;
        }
        /// <summary>
        /// 
        /// </summary>
        /// <param name="userId"></param>
        /// <returns></returns>
        [HttpPost("get-my-group")]
        [ProducesResponseType(typeof(ResponseDataPagingModel<CollaboratorsGroupViewModels>), 200)]
        public IActionResult GetMyGroup([FromBody] Guid userId)
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var currentUserId)) return Unauthorized();
            return Ok(_collaboratorsGroupRepository.GetMyGroup(currentUserId));
        }
        /// <summary>
        /// 
        /// </summary>
        /// <param name="userId"></param>
        /// <returns></returns>
        [HttpPost("get-group-had-join")]
        [ProducesResponseType(typeof(ResponseDataPagingModel<CollaboratorsGroupViewModels>), 200)]
        public IActionResult GetGroupHadJoin([FromBody] Guid userId)
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var currentUserId)) return Unauthorized();
            return Ok(_collaboratorsGroupRepository.GetGroupHadJoin(currentUserId));
        }  
        /// <summary>
        /// 
        /// </summary>
        /// <param name="userId"></param>
        /// <returns></returns>
        [HttpPost("get-member-in-group")]
        [ProducesResponseType(typeof(ResponseDataPagingModel<CollaboratorsGroupMemberModel>), 200)]
        public IActionResult GetMemberInGroup([FromBody] int groupId)
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var userId)) return Unauthorized();
            if (!_context.CollaboratorsGroups.Any(x => x.Id == groupId && x.OwnerId == userId)
                && !_context.CollaboratorsGroupUsers.Any(x => x.CollaboratorsGroupId == groupId && x.UserId == userId))
                return Forbid();
            return Ok(_collaboratorsGroupRepository.GetMemberInGroup(groupId));
        } 
        /// <summary>
        /// 
        /// </summary>
        /// <param name="userId"></param>
        /// <returns></returns>
        [HttpPost("get-member-request-join")]
        [ProducesResponseType(typeof(ResponseDataPagingModel<CollaboratorsGroupMemberModel>), 200)]
        public IActionResult GetMemberReques([FromBody] Guid userId)
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var currentUserId)) return Unauthorized();
            return Ok(_collaboratorsGroupRepository.GetMemberRequest(currentUserId));
        }
        /// <summary>
        /// 
        /// </summary>
        /// <param name="Id"></param>
        /// <returns></returns>
        [HttpPost("get-group-by-id")]
        [ProducesResponseType(typeof(CollaboratorsGroupEditModels), 200)]
        public IActionResult GetGroupById([FromBody] int Id)
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var userId)) return Unauthorized();
            if (!_context.CollaboratorsGroups.Any(x => x.Id == Id && x.OwnerId == userId)
                && !_context.CollaboratorsGroupUsers.Any(x => x.CollaboratorsGroupId == Id && x.UserId == userId))
                return Forbid();
            return Ok(_collaboratorsGroupRepository.GetGroupById(Id));
        }
        /// <summary>
        /// 
        /// </summary>
        /// <param name="request"></param>
        /// <returns></returns>
        [HttpPost("create-group")]
        [ProducesResponseType(typeof(ResponseDataModel<string>), 200)]
        public IActionResult CreateGroup([FromBody] CollaboratorsGroupEditModels request)
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var userId)) return Unauthorized();
            request.IsApp = true;
            request.OwnerId = userId;
            request.discount ??= new List<DiscountModel>();
            return Ok(_collaboratorsGroupRepository.Create(request));
        }
        /// <summary>
        /// 
        /// </summary>
        /// <param name="request"></param>
        /// <returns></returns>
        [HttpPost("edit-group")]
        [ProducesResponseType(typeof(ResponseDataModel<string>), 200)]
        public IActionResult EditGroup([FromBody] CollaboratorsGroupEditModels request)
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var userId)) return Unauthorized();
            if (!_context.CollaboratorsGroups.Any(x => x.Id == request.Id && x.OwnerId == userId)) return Forbid();
            request.IsApp = true;
            request.OwnerId = userId;
            request.discount ??= new List<DiscountModel>();
            return Ok(_collaboratorsGroupRepository.Edit(request));
        }
        /// <summary>
        /// 
        /// </summary>
        /// <param name="request"></param>
        /// <returns></returns>
        [HttpPost("request-join-group")]
        [ProducesResponseType(typeof(ResponseDataModel<string>), 200)]
        public IActionResult RequestJoinGroup([FromBody] CollaboratorsGroupJoinRequestModels request)
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var userId)) return Unauthorized();
            request.userId = userId;
            return Ok(_collaboratorsGroupRepository.RequestJoin(request));
        }
        /// <summary>
        /// 
        /// </summary>
        /// <param name="request"></param>
        /// <returns></returns>
        [HttpPost("approved-request-join-group")]
        [ProducesResponseType(typeof(ResponseDataModel<string>), 200)]
        public IActionResult ApprovedRequestJoinGroup([FromBody] CollaboratorsGroupApprovedRequestModels request)
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var userId)) return Unauthorized();
            var ids = request.requestIds?.Distinct().ToArray() ?? Array.Empty<int>();
            if (ids.Length == 0) return BadRequest("Danh sách yêu cầu trống.");
            var ownedCount = (
                from joinRequest in _context.CollaboratorsGroupJoinRequests
                join groupEntity in _context.CollaboratorsGroups on joinRequest.CollaboratorsGroupId equals groupEntity.Id
                where ids.Contains(joinRequest.Id)
                    && groupEntity.OwnerId == userId
                    && joinRequest.Status == Commons.Enums.ApprovedStatus.Waiting
                select joinRequest.Id
            ).Distinct().Count();
            if (ownedCount != ids.Length) return Forbid();
            request.requestIds = ids.ToList();
            return Ok(_collaboratorsGroupRepository.Approved(request));
        }
    }
}
