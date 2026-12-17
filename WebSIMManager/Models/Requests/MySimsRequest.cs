using Commons.Enums;

namespace Models.Requests
{
    public class MySimsRequest
    {
        public int pageIndex { get; set; }
        public int pageSize { get; set; }
        public string? keyword { get; set; }
        public Guid userId { get; set; }
        public SimOnAppStatus simOnAppStatus { get; set; }
    }
}
