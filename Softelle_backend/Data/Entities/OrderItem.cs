namespace Softelle.Api.Data.Entities;

public class OrderItem
{
    public long Id { get; set; }
    public long OrderId { get; set; }
    public long ProductId { get; set; }
    public string? Name { get; set; }
    public string? Image { get; set; }
    public int? Quantity { get; set; }
    public decimal? Price { get; set; }
    public string? Color { get; set; }
    public string? Size { get; set; }

    public Order Order { get; set; } = null!;
    public Product Product { get; set; } = null!;
}
