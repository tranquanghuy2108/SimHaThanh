using System.ComponentModel.DataAnnotations;
using Commons.Enums;

namespace Models.Requests
{
    public class CreateSimOrderRequest
    {
        [Required]
        [MinLength(1)]
        public List<SimSelectionRequest> simInOrders { get; set; } = new();

        public string? Name { get; set; }

        [Required]
        public string PhoneNum { get; set; } = "";

        [Required]
        public string Address { get; set; } = "";

        public string? Note { get; set; }
        public PaymentType PaymentType { get; set; }
    }

    public class SimSelectionRequest
    {
        public int simId { get; set; }
        public bool? usingEsim { get; set; }
    }
}
