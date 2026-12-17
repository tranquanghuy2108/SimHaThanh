using Commons.Models;

namespace WebClient.Models
{
    public class VinaphonePackagesPageModel
    {
        public string SimNumber { get; set; } = "";
        public bool HasSearched { get; set; }
        public string? ErrorMessage { get; set; }
        public IReadOnlyList<GetAvailablePersonalizedPackages_DATA_ITEM> Packages { get; set; }
            = Array.Empty<GetAvailablePersonalizedPackages_DATA_ITEM>();
    }
}
