namespace Softelle.Api.Dtos;

public class ProductColorDto
{
    public string Name { get; set; } = "";
    public string Hex { get; set; } = "";
}

public class ProductRequest
{
    public string Name { get; set; } = "";
    public string? Sku { get; set; }
    public string? Description { get; set; }
    public string? Badge { get; set; }
    public string? Category { get; set; }
    public string? Brand { get; set; }
    public decimal? Price { get; set; }
    public decimal? DiscountPrice { get; set; }
    public int? Stock { get; set; }
    public string? Status { get; set; }
    public string? Image { get; set; }
    public List<string> Gallery { get; set; } = new();
    public List<ProductColorDto> Colors { get; set; } = new();
    public List<string> Sizes { get; set; } = new();
}

public class ProductResponse
{
    public long Id { get; set; }
    public string? Name { get; set; }
    public string? Sku { get; set; }
    public string? Description { get; set; }
    public string? Badge { get; set; }
    public string? Category { get; set; }
    public string? Brand { get; set; }
    public decimal? Price { get; set; }
    public decimal? DiscountPrice { get; set; }
    public int? Stock { get; set; }
    public string? Status { get; set; }
    public string? Image { get; set; }
    public List<string> Gallery { get; set; } = new();
    public List<ProductColorDto> Colors { get; set; } = new();
    public List<string> Sizes { get; set; } = new();
}

public static class ProductStatus
{
    public const string Active = "active";
    public const string Draft = "draft";
    public const string Archived = "archived";

    public static int ToInt(string? status) => status switch
    {
        Active => 1,
        Archived => 3,
        _ => 2
    };

    public static string FromInt(int? status) => status switch
    {
        1 => Active,
        3 => Archived,
        _ => Draft
    };
}
