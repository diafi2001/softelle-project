namespace Softelle.Api.Data.Entities;

public class Image
{
    public long Id { get; set; }
    public long? ProductId { get; set; }
    public long? CategoryId { get; set; }
    public int? TypeOffreId { get; set; }
    public string? Url { get; set; }
    public bool? IsPrimary { get; set; }
    public string? Alt { get; set; }
    public int? SortOrder { get; set; }

    public Product? Product { get; set; }
    public Category? Category { get; set; }
    public TypeOffre? TypeOffre { get; set; }
}
