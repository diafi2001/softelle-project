namespace Softelle.Api.Data.Entities;

public class Address
{
    public long Id { get; set; }
    public long ClientId { get; set; }
    public string Label { get; set; } = "Autre";
    public string Street { get; set; } = "";
    public long? CommuneId { get; set; }
    public string? Phone { get; set; }
    public bool IsDefault { get; set; }
    public DateTime? CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }

    public Client? Client { get; set; }
    public Commune? Commune { get; set; }
}
