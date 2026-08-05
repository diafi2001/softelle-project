namespace Softelle.Api.Dtos;

public class CategoryRequest
{
    public string Name { get; set; } = "";
}

public class CategoryResponse
{
    public long Id { get; set; }
    public string Name { get; set; } = "";
    public int ProductCount { get; set; }
}
