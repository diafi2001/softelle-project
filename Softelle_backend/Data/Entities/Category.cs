namespace Softelle.Api.Data.Entities;

public class Category
{
    public long Id { get; set; }
    public string? Name { get; set; }

    public ICollection<Product> Products { get; set; } = new List<Product>();
    public ICollection<Image> Images { get; set; } = new List<Image>();
}
