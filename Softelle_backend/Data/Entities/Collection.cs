namespace Softelle.Api.Data.Entities;

public class Collection
{
    public long Id { get; set; }
    public string? Name { get; set; }
    public string? Tagline { get; set; }
    public string? Image { get; set; }
    public string? Href { get; set; }
    public bool IsActive { get; set; } = true;
    public int SortOrder { get; set; }
}
