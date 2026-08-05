namespace Softelle.Api.Data.Entities;

public class ProductSize
{
    public long ProductId { get; set; }
    public int SizeId { get; set; }

    public Product Product { get; set; } = null!;
    public Size Size { get; set; } = null!;
}
