namespace Softelle.Api.Data.Entities;

public class Willaya
{
    public int Id { get; set; }
    public string? Code { get; set; }
    public string? Name { get; set; }
    public string? ArName { get; set; }
    public string? Longitude { get; set; }
    public string? Latitude { get; set; }

    public ICollection<Commune> Communes { get; set; } = new List<Commune>();
}
