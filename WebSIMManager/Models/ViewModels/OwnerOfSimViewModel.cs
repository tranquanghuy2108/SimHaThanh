namespace Models.ViewModels
{
    public class OwnerOfSimViewModel
    {
        public int SimId { get; set; }
        public string? SimNumber { get; set; }
        public double RetailPrice { get; set; }
        public double AgentPrice { get; set; }
        public string? Network { get; set; }
        public string? ProductType { get; set; }
        public string? SimType { get; set; }
        public DateTime SimUpdatedAt { get; set; }
        public Guid? OwnerId { get; set; }
        public string? OwnerName { get; set; }
        public string? OwnerPhoneNumber { get; set; }
        public string? OwnerAddress { get; set; }
        public DateTime? OwnerCreatedUtc { get; set; }
    }
}
