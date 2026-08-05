namespace Softelle.Api.Data.Entities;

public class OrderStatus
{
    public long Id { get; set; }
    public string? Name { get; set; }
    public string? Description { get; set; }

    public ICollection<OrderStatusOrder> OrderStatusOrders { get; set; } = new List<OrderStatusOrder>();
}
