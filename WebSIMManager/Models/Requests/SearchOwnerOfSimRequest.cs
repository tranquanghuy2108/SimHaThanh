using System.ComponentModel.DataAnnotations;

namespace Models.Requests
{
    public class SearchOwnerOfSimRequest
    {
        [Required]
        public string SimNumber { get; set; } = "";

        // Kept for request compatibility; the API takes the effective user ID from the token.
        public Guid? UserId { get; set; }
    }
}
