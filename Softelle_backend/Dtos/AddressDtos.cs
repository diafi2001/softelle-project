namespace Softelle.Api.Dtos;

public class AddressRequest
{
    public string Label { get; set; } = "Autre";
    public string Street { get; set; } = "";
    public long? CommuneId { get; set; }
    public string? Phone { get; set; }
    public bool IsDefault { get; set; }
}

public class AddressResponse
{
    public long Id { get; set; }
    public long ClientId { get; set; }
    public string Label { get; set; } = "";
    public string Street { get; set; } = "";
    public long? CommuneId { get; set; }
    public string? Commune { get; set; }
    public string? Wilaya { get; set; }
    public string? Phone { get; set; }
    public bool IsDefault { get; set; }
    public DateTime? CreatedAt { get; set; }
}
