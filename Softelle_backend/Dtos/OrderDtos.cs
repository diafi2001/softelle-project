namespace Softelle.Api.Dtos;

public class OrderItemRequest
{
    public long ProductId { get; set; }
    public int Quantity { get; set; }
    public string? Color { get; set; }
    public string? Size { get; set; }
}

public class OrderRequest
{
    public long? ClientId { get; set; }
    public long? CommuneId { get; set; }
    public string? Address { get; set; }
    public string? Phone { get; set; }
    public string? PaymentMethod { get; set; }
    public string? Delivery { get; set; }
    public string? Notes { get; set; }
    public string? Source { get; set; }
    public string? CouponCode { get; set; }
    public List<OrderItemRequest> Items { get; set; } = new();
}

public class OrderItemResponse
{
    public long ProductId { get; set; }
    public string? Name { get; set; }
    public string? Image { get; set; }
    public string? Color { get; set; }
    public string? Size { get; set; }
    public int Quantity { get; set; }
    public decimal Price { get; set; }
}

public class OrderTimelineEntry
{
    public long StatusId { get; set; }
    public string? Status { get; set; }
    public DateTime? CreatedAt { get; set; }
}

public class OrderResponse
{
    public long Id { get; set; }
    public string? OrderNumber { get; set; }
    public long? ClientId { get; set; }
    public string? ClientName { get; set; }
    public string? ClientPhone { get; set; }
    public string? Wilaya { get; set; }
    public string? Commune { get; set; }
    public string? Address { get; set; }
    public string? Phone { get; set; }
    public int Quantity { get; set; }
    public decimal Subtotal { get; set; }
    public decimal Discount { get; set; }
    public decimal DeliveryFee { get; set; }
    public decimal Total { get; set; }
    public string? PaymentMethod { get; set; }
    public string? DeliveryType { get; set; }
    public string? Status { get; set; }
    public string? Source { get; set; }
    public string? Notes { get; set; }
    public DateTime? CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public List<OrderItemResponse> Items { get; set; } = new();
    public List<OrderTimelineEntry> Timeline { get; set; } = new();
}

public class SetOrderStatusRequest
{
    public string Status { get; set; } = "";
}
