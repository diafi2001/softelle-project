namespace Softelle.Api.Dtos;

public class CollectionRequest
{
    public string Name { get; set; } = "";
    public string? Tagline { get; set; }
    public string? Image { get; set; }
    public string? Href { get; set; }
    public bool IsActive { get; set; } = true;
    public int SortOrder { get; set; }
}

public class CollectionResponse
{
    public long Id { get; set; }
    public string Name { get; set; } = "";
    public string? Tagline { get; set; }
    public string? Image { get; set; }
    public string? Href { get; set; }
    public bool IsActive { get; set; }
    public int SortOrder { get; set; }
}
