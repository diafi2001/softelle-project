using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Softelle.Api.Data;
using Softelle.Api.Data.Entities;
using Softelle.Api.Dtos;

namespace Softelle.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "ADMIN")]
public class ClientsController : ControllerBase
{
    private record OrderStats(int Count, decimal Total);

    private readonly SoftelleContext _context;

    public ClientsController(SoftelleContext context)
    {
        _context = context;
    }

    [AllowAnonymous]
    [EnableRateLimiting("write")]
    [HttpPost("guest")]
    public async Task<IActionResult> CreateGuest([FromBody] GuestClientRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.FirstName) &&
            string.IsNullOrWhiteSpace(request.Email) &&
            string.IsNullOrWhiteSpace(request.Phone))
        {
            return BadRequest(new { message = "Le prénom, l'email ou le téléphone est obligatoire." });
        }

        var email = request.Email?.Trim().ToLowerInvariant();
        if (!string.IsNullOrEmpty(email))
        {
            var existing = await _context.Clients
                .AsNoTracking()
                .FirstOrDefaultAsync(c => c.Email == email);
            if (existing is not null && existing.HasAccount != true)
                return Ok(ToGuestResponse(existing));
        }

        var customerRoleId = await _context.Roles
            .Where(r => r.Name == "CUSTOMER")
            .Select(r => r.Id)
            .FirstAsync();

        var client = new Client
        {
            FirstName = request.FirstName?.Trim(),
            LastName = request.LastName?.Trim(),
            Email = email ?? "",
            Phone = request.Phone?.Trim() ?? "",
            HasAccount = false,
            RoleId = customerRoleId,
            CreatedAt = DateTime.UtcNow,
        };

        _context.Clients.Add(client);
        await _context.SaveChangesAsync();

        return Ok(ToGuestResponse(client));
    }

    private static GuestClientResponse ToGuestResponse(Client client) =>
        new()
        {
            Id = client.Id,
            FirstName = client.FirstName,
            LastName = client.LastName,
            Email = client.Email,
            Phone = client.Phone,
        };

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var clients = await _context.Clients
            .AsNoTracking()
            .OrderByDescending(c => c.CreatedAt)
            .ToListAsync();

        var clientIds = clients.Select(c => c.Id).ToList();

        var defaultAddresses = await _context.Addresses
            .AsNoTracking()
            .Include(a => a.Commune).ThenInclude(c => c.Willaya)
            .Where(a => a.IsDefault && clientIds.Contains(a.ClientId))
            .ToDictionaryAsync(a => a.ClientId);

        var lastOrderDates = await _context.Orders
            .AsNoTracking()
            .Where(o => clientIds.Contains(o.ClientId))
            .GroupBy(o => o.ClientId)
            .Select(g => new { ClientId = g.Key, LastAt = (DateTime?)g.Max(o => o.CreatedAt) })
            .ToDictionaryAsync(x => x.ClientId, x => x.LastAt);

        var orderStats = await _context.Orders
            .AsNoTracking()
            .Where(o => clientIds.Contains(o.ClientId) && o.TotalAmount != null)
            .GroupBy(o => o.ClientId)
            .Select(g => new { ClientId = g.Key, Count = g.Count(), Total = g.Sum(o => o.TotalAmount ?? 0) })
            .ToDictionaryAsync(x => x.ClientId, x => new OrderStats(x.Count, x.Total));

        var result = clients.Select(c => ToResponse(
            c,
            defaultAddresses.GetValueOrDefault(c.Id),
            lastOrderDates.GetValueOrDefault(c.Id),
            orderStats.GetValueOrDefault(c.Id)));

        return Ok(result);
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id)
    {
        var client = await _context.Clients.AsNoTracking().FirstOrDefaultAsync(c => c.Id == id);
        if (client is null)
            return NotFound();

        var address = await _context.Addresses
            .AsNoTracking()
            .Include(a => a.Commune).ThenInclude(c => c.Willaya)
            .Where(a => a.ClientId == id)
            .OrderByDescending(a => a.IsDefault)
            .FirstOrDefaultAsync();

        var lastOrderDate = await _context.Orders
            .AsNoTracking()
            .Where(o => o.ClientId == id)
            .MaxAsync(o => (DateTime?)o.CreatedAt);

        var orderCount = await _context.Orders.CountAsync(o => o.ClientId == id);
        var totalSpent = await _context.Orders
            .Where(o => o.ClientId == id && o.TotalAmount != null)
            .SumAsync(o => o.TotalAmount ?? 0);

        return Ok(ToResponse(client, address, lastOrderDate, new OrderStats(orderCount, totalSpent)));
    }

    private static ClientResponse ToResponse(
        Client client,
        Address? address,
        DateTime? lastOrderDate,
        OrderStats? orderStats)
    {
        var fullName = $"{client.FirstName} {client.LastName}".Trim();

        return new ClientResponse
        {
            Id = client.Id,
            FirstName = client.FirstName,
            LastName = client.LastName,
            Name = string.IsNullOrWhiteSpace(fullName) ? client.Email : fullName,
            Email = client.Email,
            Phone = client.Phone,
            HasAccount = client.HasAccount,
            AdminRole = client.AdminRole,
            Status = client.HasAccount == true ? "active" : "inactive",
            Address = address?.Street,
            Commune = address?.Commune?.Name,
            Wilaya = address?.Commune?.Willaya?.Name,
            OrderCount = orderStats?.Count ?? 0,
            TotalSpent = orderStats?.Total ?? 0,
            LastLogin = lastOrderDate ?? client.CreatedAt,
            CreatedAt = client.CreatedAt,
        };
    }
}
