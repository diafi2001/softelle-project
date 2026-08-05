namespace Softelle.Api.Data.Entities;

public class OrderStatusOrder
{
    public long OrderStatusId { get; set; }
    public long OrderId { get; set; }
    public DateTime? CreateAt { get; set; }

    public OrderStatus OrderStatus { get; set; } = null!;
    public Order Order { get; set; } = null!;
}
