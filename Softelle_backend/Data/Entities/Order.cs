namespace Softelle.Api.Data.Entities;

public class Order
{
    public long Id { get; set; }
    public long CommuneId { get; set; }
    public long ClientId { get; set; }
    public string? OrderNumber { get; set; }
    public decimal? Subtotal { get; set; }
    public decimal? Discount { get; set; }
    public decimal? DeliveryFee { get; set; }
    public decimal? TotalAmount { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public string? PaymentMethod { get; set; }
    public string? DeliveryType { get; set; }
    public string? Address { get; set; }
    public string? Phone { get; set; }
    public string? Notes { get; set; }
    public string? Source { get; set; }

    public Commune Commune { get; set; } = null!;
    public Client Client { get; set; } = null!;
    public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
    public ICollection<OrderStatusOrder> OrderStatusOrders { get; set; } = new List<OrderStatusOrder>();
    public ICollection<Notification> Notifications { get; set; } = new List<Notification>();
}
