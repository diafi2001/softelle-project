namespace Softelle.Api.Data.Entities;

public class Review
{
    public long Id { get; set; }
    public long ClientId { get; set; }
    public long ProductId { get; set; }
    public int? Rating { get; set; }
    public string? Message { get; set; }
    public string? Title { get; set; }
    public string? Location { get; set; }
    public string? Status { get; set; } = "pending";
    public bool IsVerified { get; set; }
    public DateTime? CreatedAt { get; set; }

    public Client Client { get; set; } = null!;
    public Product Product { get; set; } = null!;
}
