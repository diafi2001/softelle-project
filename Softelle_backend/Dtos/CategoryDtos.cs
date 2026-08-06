namespace Softelle.Api.Dtos;

public class CategoryRequest
{
    public string Name { get; set; } = "";
    public string? Description { get; set; }
    public string? Image { get; set; }
    public bool IsActive { get; set; } = true;
}

public class CategoryResponse
{
    public long Id { get; set; }
    public string Name { get; set; } = "";
    public string? Description { get; set; }
    public string? Image { get; set; }
    public bool IsActive { get; set; } = true;
    public int ProductCount { get; set; }
}
