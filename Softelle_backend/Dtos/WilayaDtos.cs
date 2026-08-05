namespace Softelle.Api.Dtos;

public class WilayaResponse
{
    public int Id { get; set; }
    public string? Code { get; set; }
    public string Name { get; set; } = "";
    public string? ArName { get; set; }
    public string? Longitude { get; set; }
    public string? Latitude { get; set; }
}

public class CommuneResponse
{
    public long Id { get; set; }
    public int? WillayaId { get; set; }
    public string? PostCode { get; set; }
    public string Name { get; set; } = "";
    public string? ArName { get; set; }
    public string? Longitude { get; set; }
    public string? Latitude { get; set; }
    public decimal? DeliveryPrice { get; set; }
}
