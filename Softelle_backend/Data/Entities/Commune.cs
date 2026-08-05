namespace Softelle.Api.Data.Entities;

public class Commune
{
    public long Id { get; set; }
    public int? WillayaId { get; set; }
    public string? PostCode { get; set; }
    public string? Name { get; set; }
    public string? ArName { get; set; }
    public string? Longitude { get; set; }
    public string? Latitude { get; set; }
    public decimal? DeliveryPrice { get; set; }

    public Willaya? Willaya { get; set; }
    public ICollection<Order> Orders { get; set; } = new List<Order>();
}
