namespace Softelle.Api.Data.Entities;

public class TypeNotification
{
    public long Id { get; set; }
    public string? Name { get; set; }
    public string? Message { get; set; }

    public ICollection<Notification> Notifications { get; set; } = new List<Notification>();
}
