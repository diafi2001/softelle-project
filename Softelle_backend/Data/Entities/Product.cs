namespace Softelle.Api.Data.Entities;

public class Product
{
    public long Id { get; set; }
    public long? BrandId { get; set; }
    public int? TypeOffreId { get; set; }
    public long CategoryId { get; set; }
    public string Sku { get; set; } = "";
    public string? Name { get; set; }
    public string? Description { get; set; }
    public string? Badge { get; set; }
    public decimal? Price { get; set; }
    public decimal? DiscountPrice { get; set; }
    public int? Stock { get; set; }
    public int? Statuts { get; set; }

    public Brand? Brand { get; set; }
    public TypeOffre? TypeOffre { get; set; }
    public Category Category { get; set; } = null!;
    public ICollection<Image> Images { get; set; } = new List<Image>();
    public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
    public ICollection<Review> Reviews { get; set; } = new List<Review>();
    public ICollection<Notification> Notifications { get; set; } = new List<Notification>();
    public ICollection<ProductColor> ProductColors { get; set; } = new List<ProductColor>();
    public ICollection<ProductSize> ProductSizes { get; set; } = new List<ProductSize>();
}
