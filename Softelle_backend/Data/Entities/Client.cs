namespace Softelle.Api.Data.Entities;

public class Client
{
    public long Id { get; set; }
    public long RoleId { get; set; }
    public string? FirstName { get; set; }
    public string? LastName { get; set; }
    public string Email { get; set; } = "";
    public string Phone { get; set; } = "";
    public bool? HasAccount { get; set; }
    public string? PasswordHash { get; set; }
    public string? AdminRole { get; set; }
    public DateTime? CreatedAt { get; set; }

    public Role Role { get; set; } = null!;
    public ICollection<Order> Orders { get; set; } = new List<Order>();
    public ICollection<Review> Reviews { get; set; } = new List<Review>();
    public ICollection<Notification> Notifications { get; set; } = new List<Notification>();
}
