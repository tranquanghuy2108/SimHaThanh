using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Models.Requests;
using Models.Responses;
using Models.ViewModels;
using Repositories.Interface;

namespace WebSIMAPI.Controllers
{
    [ApiController]
    [Route("api/post")]
    [Authorize]
    public class PostController : ControllerBase
    {
        private readonly IPostRepository _postRepository;

        public PostController(IPostRepository postRepository)
        {
            _postRepository = postRepository;
        }

        //POST
        [HttpPost("create-post")]
        [ProducesResponseType(typeof(ResponseDataModel<string>), 200)]
        public IActionResult CreatePost([FromBody] PostCreateRequestModel request)
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var userId)) return Unauthorized();
            request.UserID = userId;
            return Ok(_postRepository.CreatePost(request));
        }

        [HttpPost("get-all-post")]
        [ProducesResponseType(typeof(ResponseDataViewModel<PostViewModel>), 200)]
        public IActionResult GetAllPost([FromBody] GetPostRequest request)
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var userId)) return Unauthorized();
            request.UserId = userId;
            return Ok(_postRepository.GetAllPost(request));
        }

        //POST_IMAGE

        [HttpPost("get-images-of-post")]
        [ProducesResponseType(typeof(ResponseDataViewModel<PostImageViewModel>), 200)]
        public ResponseDataViewModel<PostImageViewModel> GetImagePost(
            [FromBody] GetImageRequest request
        )
        {
            return _postRepository.GetPostImage(request);
        }

        //POST_COMMENT
        [HttpPost("create-post-comment")]
        [ProducesResponseType(typeof(ResponseDataModel<string>), 200)]
        public IActionResult CreatePostComment(
            [FromBody] PostCmtCreateRequestModel request
        )
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var userId)) return Unauthorized();
            request.UserID = userId;
            return Ok(_postRepository.CreatePostComment(request));
        }

        [HttpPost("get-comments-of-post")]
        [ProducesResponseType(typeof(ResponseDataViewModel<PostCommentViewModel>), 200)]
        public ResponseDataViewModel<PostCommentViewModel> GetPostComment(
            [FromBody] GetCommentRequest request
        )
        {
            return _postRepository.GetPostComment(request);
        }

        //POST_LIKE
        [HttpPost("like-post")]
        [ProducesResponseType(typeof(ResponseDataModel<string>), 200)]
        public IActionResult LikePost([FromBody] PostLikeRequestModel request)
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var userId)) return Unauthorized();
            request.UserID = userId;
            return Ok(_postRepository.Like(request));
        }

        [HttpPost("unlike-post")]
        [ProducesResponseType(typeof(ResponseDataModel<string>), 200)]
        public IActionResult UnLikePost([FromBody] PostLikeRequestModel request)
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var userId)) return Unauthorized();
            request.UserID = userId;
            return Ok(_postRepository.UnLike(request));
        }

        [HttpPost("get-post-like")]
        [ProducesResponseType(typeof(ResponseDataViewModel<PostLikeViewModel>), 200)]
        public ResponseDataViewModel<PostLikeViewModel> GetTotalLike(
            [FromBody] GetLikeRequest request
        )
        {
            return _postRepository.GetTotalLike(request);
        }

        [HttpPost("get-post-comment-count")]
        [ProducesResponseType(typeof(ResponseDataModel<CommentCountViewModel>), 200)]
        public IActionResult GetTotalComment(
            [FromBody] PostLikeRequestModel request
        )
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var userId)) return Unauthorized();
            request.UserID = userId;
            return Ok(_postRepository.GetTotalComment(request));
        }

        //POST_IMAGE_LIKE*/

        [HttpPost("report-post")]
        [ProducesResponseType(typeof(ResponseDataModel<string>), 200)]
        public IActionResult ReportPost([FromBody] ReportPostRequestModel request)
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var userId)) return Unauthorized();
            request.UserID = userId;
            return Ok(_postRepository.ReportPost(request));
        }

        [HttpPost("block-user")]
        [ProducesResponseType(typeof(ResponseDataModel<string>), 200)]
        public IActionResult BlockUser([FromBody] BlockUserRequestModel request)
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var userId)) return Unauthorized();
            request.UserID = userId;
            return Ok(_postRepository.BlockUser(request));
        }
    }
}
