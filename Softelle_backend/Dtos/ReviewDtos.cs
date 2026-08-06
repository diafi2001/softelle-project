namespace Softelle.Api.Dtos;

public class ReviewRequest
{
    public long ProductId { get; set; }
    public long? ClientId { get; set; }
    public int Rating { get; set; }
    public string? Title { get; set; }
    public string? Message { get; set; }
    public string? Location { get; set; }
}

public class SetReviewStatusRequest
{
    public string Status { get; set; } = "";
}

public class ReviewResponse
{
    public long Id { get; set; }
    public long ProductId { get; set; }
    public string ProductName { get; set; } = "";
    public long ClientId { get; set; }
    public string CustomerName { get; set; } = "";
    public int Rating { get; set; }
    public string? Title { get; set; }
    public string? Text { get; set; }
    public string? Location { get; set; }
    public string Status { get; set; } = "";
    public bool Verified { get; set; }
    public DateTime? CreatedAt { get; set; }
}

public class ReviewStatsResponse
{
    public double AverageRating { get; set; }
    public int Count { get; set; }
    public Dictionary<int, int> Breakdown { get; set; } = new();
}
