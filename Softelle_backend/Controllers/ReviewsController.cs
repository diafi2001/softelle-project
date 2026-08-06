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
public class ReviewsController : ControllerBase
{
    private static readonly string[] AllowedStatuses = { "approved", "pending", "rejected" };

    private readonly SoftelleContext _context;
    private readonly JwtService _jwt;
    private readonly NotificationService _notifications;

    public ReviewsController(SoftelleContext context, JwtService jwt, NotificationService notifications)
    {
        _context = context;
        _jwt = jwt;
        _notifications = notifications;
    }

    [EnableRateLimiting("read")]
    [HttpGet("/api/products/{id:long}/reviews")]
    public async Task<IActionResult> GetByProduct(long id)
    {
        var product = await _context.Products.AsNoTracking().AnyAsync(p => p.Id == id);
        if (!product)
            return NotFound();

        var reviews = await _context.Reviews
            .AsNoTracking()
            .Include(r => r.Client)
            .Where(r => r.ProductId == id && r.Status == "approved")
            .OrderByDescending(r => r.CreatedAt)
            .Select(r => new ReviewResponse
            {
                Id = r.Id,
                ProductId = r.ProductId,
                ProductName = r.Product.Name ?? "",
                ClientId = r.ClientId,
                CustomerName = (r.Client.FirstName + " " + r.Client.LastName).Trim(),
                Rating = r.Rating ?? 0,
                Title = r.Title,
                Text = r.Message,
                Location = r.Location,
                Status = r.Status ?? "",
                Verified = r.IsVerified,
                CreatedAt = r.CreatedAt,
            })
            .ToListAsync();

        return Ok(reviews);
    }

    [EnableRateLimiting("read")]
    [HttpGet("/api/products/{id:long}/reviews/stats")]
    public async Task<IActionResult> GetStats(long id)
    {
        var product = await _context.Products.AsNoTracking().AnyAsync(p => p.Id == id);
        if (!product)
            return NotFound();

        var rows = await _context.Reviews
            .AsNoTracking()
            .Where(r => r.ProductId == id && r.Status == "approved")
            .GroupBy(r => r.Rating)
            .Select(g => new { Rating = g.Key ?? 0, Count = g.Count() })
            .ToListAsync();

        var breakdown = new Dictionary<int, int>();
        for (var i = 1; i <= 5; i++)
            breakdown[i] = rows.Where(x => x.Rating == i).Select(x => x.Count).FirstOrDefault();

        var total = rows.Sum(x => x.Count);
        var average = total == 0 ? 0 : (double)rows.Sum(x => x.Rating * x.Count) / total;

        return Ok(new ReviewStatsResponse
        {
            AverageRating = Math.Round(average, 1),
            Count = total,
            Breakdown = breakdown,
        });
    }

    [EnableRateLimiting("read")]
    [HttpGet("featured")]
    public async Task<IActionResult> GetFeatured([FromQuery] int limit = 6)
    {
        var reviews = await _context.Reviews
            .AsNoTracking()
            .Include(r => r.Client)
            .Include(r => r.Product)
            .Where(r => r.Status == "approved")
            .OrderByDescending(r => r.CreatedAt)
            .Take(Math.Clamp(limit, 1, 50))
            .Select(r => new ReviewResponse
            {
                Id = r.Id,
                ProductId = r.ProductId,
                ProductName = r.Product.Name ?? "",
                ClientId = r.ClientId,
                CustomerName = (r.Client.FirstName + " " + r.Client.LastName).Trim(),
                Rating = r.Rating ?? 0,
                Title = r.Title,
                Text = r.Message,
                Location = r.Location,
                Status = r.Status ?? "",
                Verified = r.IsVerified,
                CreatedAt = r.CreatedAt,
            })
            .ToListAsync();

        return Ok(reviews);
    }

    [EnableRateLimiting("write")]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] ReviewRequest request)
    {
        if (request.Rating < 1 || request.Rating > 5)
            return BadRequest(new { message = "La note doit être comprise entre 1 et 5." });

        if (string.IsNullOrWhiteSpace(request.Message))
            return BadRequest(new { message = "Le commentaire est obligatoire." });

        var product = await _context.Products.FirstOrDefaultAsync(p => p.Id == request.ProductId);
        if (product is null)
            return BadRequest(new { message = "Produit introuvable." });

        var userId = _jwt.GetUserId(User);
        if (userId == 0)
            userId = request.ClientId ?? 0;
        if (userId == 0)
            return BadRequest(new { message = "Client introuvable." });

        var client = await _context.Clients.FirstOrDefaultAsync(c => c.Id == userId);
        if (client is null)
            return BadRequest(new { message = "Client introuvable." });

        if (client.HasAccount == true && _jwt.GetUserId(User) != client.Id)
            return Unauthorized(new { message = "Impossible d'écrire un avis au nom de ce client." });

        var existing = await _context.Reviews
            .AnyAsync(r => r.ProductId == request.ProductId && r.ClientId == userId);
        if (existing)
            return Conflict(new { message = "Vous avez déjà donné un avis sur ce produit." });

        var verified = await _context.OrderItems
            .AnyAsync(i => i.Order.ClientId == userId && i.ProductId == request.ProductId);

        var review = new Review
        {
            ClientId = userId,
            ProductId = request.ProductId,
            Rating = request.Rating,
            Title = request.Title?.Trim(),
            Message = request.Message?.Trim(),
            Location = request.Location?.Trim(),
            Status = "pending",
            IsVerified = verified,
            CreatedAt = DateTime.UtcNow,
        };

        _context.Reviews.Add(review);
        await _context.SaveChangesAsync();

        await _notifications.CreateAsync(
            "new_review",
            "Nouvel avis client",
            $"Avis {request.Rating} étoile(s) laissé sur {product.Name}.",
            productId: product.Id);

        return Ok(ToResponse(review, product.Name));
    }

    [Authorize(Roles = "ADMIN")]
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? status = null, [FromQuery] long? productId = null, [FromQuery] int limit = 100)
    {
        IQueryable<Review> query = _context.Reviews
            .AsNoTracking()
            .Include(r => r.Product)
            .Include(r => r.Client);

        if (!string.IsNullOrWhiteSpace(status))
            query = query.Where(r => r.Status == status.Trim().ToLowerInvariant());
        if (productId is not null)
            query = query.Where(r => r.ProductId == productId);

        var reviews = await query
            .OrderByDescending(r => r.CreatedAt)
            .ThenByDescending(r => r.Id)
            .Take(Math.Clamp(limit, 1, 500))
            .Select(r => new ReviewResponse
            {
                Id = r.Id,
                ProductId = r.ProductId,
                ProductName = r.Product.Name ?? "",
                ClientId = r.ClientId,
                CustomerName = (r.Client.FirstName + " " + r.Client.LastName).Trim(),
                Rating = r.Rating ?? 0,
                Title = r.Title,
                Text = r.Message,
                Location = r.Location,
                Status = r.Status ?? "",
                Verified = r.IsVerified,
                CreatedAt = r.CreatedAt,
            })
            .ToListAsync();

        return Ok(reviews);
    }

    [Authorize(Roles = "ADMIN")]
    [HttpPut("{id:long}/status")]
    public async Task<IActionResult> SetStatus(long id, [FromBody] SetReviewStatusRequest request)
    {
        var review = await _context.Reviews.FindAsync(id);
        if (review is null)
            return NotFound();

        var status = request.Status.Trim().ToLowerInvariant();
        if (!AllowedStatuses.Contains(status))
            return BadRequest(new { message = "Statut invalide. Valeurs autorisées : approved, pending, rejected." });

        review.Status = status;
        await _context.SaveChangesAsync();

        var productName = await _context.Products.Where(p => p.Id == review.ProductId).Select(p => p.Name).FirstOrDefaultAsync();
        return Ok(ToResponse(review, productName));
    }

    [Authorize(Roles = "ADMIN")]
    [HttpDelete("{id:long}")]
    public async Task<IActionResult> Delete(long id)
    {
        var review = await _context.Reviews.FindAsync(id);
        if (review is null)
            return NotFound();

        _context.Reviews.Remove(review);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    private static ReviewResponse ToResponse(Review r, string? productName) =>
        new()
        {
            Id = r.Id,
            ProductId = r.ProductId,
            ProductName = productName ?? "",
            ClientId = r.ClientId,
            CustomerName = "",
            Rating = r.Rating ?? 0,
            Title = r.Title,
            Text = r.Message,
            Location = r.Location,
            Status = r.Status ?? "",
            Verified = r.IsVerified,
            CreatedAt = r.CreatedAt,
        };
}
