namespace Softelle.Api.Dtos;

public class AnalyticsResponse
{
    public AnalyticsKpis Kpis { get; set; } = new();
    public List<MonthlySeriesPoint> Series { get; set; } = new();
    public List<TopProductDto> TopProducts { get; set; } = new();
    public List<CategoryRevenueDto> TopCategories { get; set; } = new();
    public List<WilayaRevenueDto> RevenueByWilaya { get; set; } = new();
    public List<DeliveryStatusCountDto> DeliveryPerformance { get; set; } = new();
    public PaymentSplitDto PaymentSplit { get; set; } = new();
    public double RepeatRate { get; set; }
    public InventoryDto Inventory { get; set; } = new();
}

public class AnalyticsKpis
{
    public double TotalRevenue { get; set; }
    public int TotalOrders { get; set; }
    public int TodayOrders { get; set; }
    public Dictionary<string, int> StatusCounts { get; set; } = new();
    public int TotalCustomers { get; set; }
    public int ActiveCustomers { get; set; }
    public int TotalProducts { get; set; }
    public double ConversionRate { get; set; }
    public double AvgOrderValue { get; set; }
    public double MonthlySales { get; set; }
    public int Visitors { get; set; }
    public double DeliveredRevenue { get; set; }
}

public class MonthlySeriesPoint
{
    public string Key { get; set; } = "";
    public string Label { get; set; } = "";
    public double Revenue { get; set; }
    public int Orders { get; set; }
    public int Customers { get; set; }
    public int CumulativeCustomers { get; set; }
    public int Visitors { get; set; }
}

public class TopProductDto
{
    public long ProductId { get; set; }
    public string Name { get; set; } = "";
    public string? Image { get; set; }
    public int Quantity { get; set; }
    public double Revenue { get; set; }
}

public class CategoryRevenueDto
{
    public string Category { get; set; } = "";
    public double Revenue { get; set; }
}

public class WilayaRevenueDto
{
    public string Wilaya { get; set; } = "";
    public double Revenue { get; set; }
}

public class DeliveryStatusCountDto
{
    public string Key { get; set; } = "";
    public int Count { get; set; }
}

public class PaymentSplitDto
{
    public int Cod { get; set; }
    public int Card { get; set; }
}

public class InventoryDto
{
    public int TotalUnits { get; set; }
    public int ReservedUnits { get; set; }
    public int AvailableUnits { get; set; }
    public int LowStock { get; set; }
    public int OutOfStock { get; set; }
    public double InventoryValue { get; set; }
}
