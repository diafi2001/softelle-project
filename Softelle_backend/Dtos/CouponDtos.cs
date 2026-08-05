namespace Softelle.Api.Dtos;

public class CouponRequest
{
    public string Code { get; set; } = "";
    public string Type { get; set; } = "percent";
    public decimal? Value { get; set; }
    public decimal? MinSpend { get; set; }
    public decimal? MaxDiscount { get; set; }
    public int? UsageLimit { get; set; }
    public DateTime? ExpiresAt { get; set; }
    public bool Active { get; set; } = true;
}

public class CouponResponse
{
    public long Id { get; set; }
    public string Code { get; set; } = "";
    public string Type { get; set; } = "percent";
    public decimal? Value { get; set; }
    public decimal? MinSpend { get; set; }
    public decimal? MaxDiscount { get; set; }
    public int? UsageLimit { get; set; }
    public int UsedCount { get; set; }
    public DateTime? ExpiresAt { get; set; }
    public bool Active { get; set; }
    public DateTime CreatedAt { get; set; }
}
