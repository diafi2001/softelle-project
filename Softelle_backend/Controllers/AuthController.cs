using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Softelle.Api.Data;
using Softelle.Api.Data.Entities;
using Softelle.Api.Dtos;
using Softelle.Api.Security;
using Softelle.Api.Services;

namespace Softelle.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly SoftelleContext _context;
    private readonly JwtService _jwt;
    private readonly NotificationService _notifications;

    public AuthController(SoftelleContext context, JwtService jwt, NotificationService notifications)
    {
        _context = context;
        _jwt = jwt;
        _notifications = notifications;
    }

    [EnableRateLimiting("auth")]
    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.FirstName) ||
            string.IsNullOrWhiteSpace(request.Email) ||
            string.IsNullOrWhiteSpace(request.Password))
        {
            return BadRequest(new { message = "Prénom, email et mot de passe sont obligatoires." });
        }

        var email = request.Email.Trim().ToLowerInvariant();
        if (await _context.Clients.AnyAsync(c => c.Email == email))
            return Conflict(new { message = "Un compte existe déjà avec cet email." });

        var customerRoleId = await _context.Roles
            .Where(r => r.Name == "CUSTOMER")
            .Select(r => r.Id)
            .FirstAsync();

        var client = new Client
        {
            FirstName = request.FirstName.Trim(),
            LastName = request.LastName?.Trim(),
            Email = email,
            Phone = request.Phone ?? "",
            HasAccount = true,
            PasswordHash = PasswordHasher.Hash(request.Password),
            RoleId = customerRoleId,
            CreatedAt = DateTime.UtcNow,
        };

        _context.Clients.Add(client);
        await _context.SaveChangesAsync();
        await _context.Entry(client).Reference(c => c.Role).LoadAsync();

        await _notifications.CreateAsync(
            "new_customer",
            "Nouveau client inscrit",
            $"{client.FirstName} {client.LastName}".Trim() + " vient de créer un compte.",
            clientId: client.Id);

        return Ok(await BuildAuthResponseAsync(client));
    }

    [EnableRateLimiting("auth")]
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var client = await _context.Clients
            .Include(c => c.Role)
            .FirstOrDefaultAsync(c => c.Email == email);

        if (client is null || string.IsNullOrEmpty(client.PasswordHash) ||
            !PasswordHasher.Verify(request.Password, client.PasswordHash))
        {
            return Unauthorized(new { message = "Email ou mot de passe incorrect." });
        }

        return Ok(await BuildAuthResponseAsync(client));
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<IActionResult> Me()
    {
        var userId = _jwt.GetUserId(User);
        var client = await _context.Clients
            .Include(c => c.Role)
            .FirstOrDefaultAsync(c => c.Id == userId);

        if (client is null)
            return Unauthorized();

        return Ok(await ToUserAsync(client));
    }

    [Authorize]
    [HttpPut("me")]
    public async Task<IActionResult> UpdateProfile([FromBody] UpdateProfileRequest request)
    {
        var userId = _jwt.GetUserId(User);
        var client = await _context.Clients.FindAsync(userId);
        if (client is null)
            return Unauthorized();

        if (!string.IsNullOrWhiteSpace(request.FirstName))
            client.FirstName = request.FirstName.Trim();
        if (!string.IsNullOrWhiteSpace(request.LastName))
            client.LastName = request.LastName?.Trim();
        client.Phone = request.Phone ?? client.Phone;

        await _context.SaveChangesAsync();
        await _context.Entry(client).Reference(c => c.Role).LoadAsync();

        return Ok(await ToUserAsync(client));
    }

    private async Task<AuthResponse> BuildAuthResponseAsync(Client client)
    {
        var roleName = client.Role?.Name ?? "CUSTOMER";
        var name = $"{client.FirstName} {client.LastName}".Trim();
        var token = _jwt.GenerateToken(client.Id, client.Email, roleName, client.AdminRole, name, out var expiresAt);

        return new AuthResponse
        {
            Token = token,
            ExpiresAt = expiresAt,
            User = await ToUserAsync(client),
        };
    }

    private async Task<AuthUserResponse> ToUserAsync(Client client)
    {
        var orders = await _context.Orders
            .AsNoTracking()
            .Include(o => o.OrderItems)
            .Include(o => o.OrderStatusOrders).ThenInclude(so => so.OrderStatus)
            .Where(o => o.ClientId == client.Id)
            .OrderByDescending(o => o.CreatedAt)
            .ToListAsync();

        var fullName = $"{client.FirstName} {client.LastName}".Trim();
        return new AuthUserResponse
        {
            Id = client.Id,
            FirstName = client.FirstName,
            LastName = client.LastName,
            Name = string.IsNullOrWhiteSpace(fullName) ? client.Email : fullName,
            Email = client.Email,
            Phone = client.Phone,
            Role = client.Role?.Name,
            AdminRole = client.AdminRole,
            HasAccount = client.HasAccount ?? false,
            CreatedAt = client.CreatedAt,
            Orders = orders.Select(o => new AccountOrderResponse
            {
                OrderNumber = o.OrderNumber ?? "",
                ItemCount = o.OrderItems.Sum(i => i.Quantity ?? 0),
                Total = o.TotalAmount ?? 0,
                Date = o.CreatedAt,
                DeliveryLabel = o.OrderStatusOrders
                    .Where(so => so.OrderStatus is not null)
                    .OrderBy(so => so.CreateAt)
                    .ThenBy(so => so.OrderStatusId)
                    .Select(so => so.OrderStatus!.Name)
                    .LastOrDefault(),
            }).ToList(),
        };
    }
}
