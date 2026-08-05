namespace Softelle.Api.Data.Entities;

public class Notification
{
    public long Id { get; set; }
    public long? ClientId { get; set; }
    public long? TypeNotificationId { get; set; }
    public long? ProductId { get; set; }
    public long? OrderId { get; set; }
    public bool Read { get; set; }
    public string? Title { get; set; }
    public string? Message { get; set; }
    public DateTime? CreatedAt { get; set; }

    public Client? Client { get; set; }
    public TypeNotification? TypeNotification { get; set; }
    public Product? Product { get; set; }
    public Order? Order { get; set; }
}
