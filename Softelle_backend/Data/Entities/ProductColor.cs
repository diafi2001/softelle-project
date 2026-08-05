namespace Softelle.Api.Data.Entities;

public class ProductColor
{
    public long ProductId { get; set; }
    public long ColorId { get; set; }

    public Product Product { get; set; } = null!;
    public Color Color { get; set; } = null!;
}
