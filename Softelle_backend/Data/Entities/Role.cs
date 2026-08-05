namespace Softelle.Api.Data.Entities;

public class Role
{
    public long Id { get; set; }
    public string? Name { get; set; }

    public ICollection<Client> Clients { get; set; } = new List<Client>();
}
