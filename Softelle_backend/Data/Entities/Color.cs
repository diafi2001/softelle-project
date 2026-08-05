namespace Softelle.Api.Data.Entities;

public class Color
{
    public long Id { get; set; }
    public string? Name { get; set; }
    public string? CodeHex { get; set; }

    public ICollection<ProductColor> ProductColors { get; set; } = new List<ProductColor>();
}
