using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Softelle.Api.Data;
using Softelle.Api.Data.Entities;
using Softelle.Api.Dtos;
using Softelle.Api.Services;

namespace Softelle.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "ADMIN")]
public class CouponsController : ControllerBase
{
    private readonly SoftelleContext _context;
    private readonly CouponService _coupons;

    public CouponsController(SoftelleContext context, CouponService coupons)
    {
        _context = context;
        _coupons = coupons;
    }

    [AllowAnonymous]
    [EnableRateLimiting("write")]
    [HttpGet("validate/{code}")]
    public async Task<IActionResult> ValidateCode(string code, [FromQuery] decimal? subtotal)
    {
        var (coupon, discount, error) = await _coupons.EvaluateAsync(code, subtotal ?? 0);
        if (coupon is null)
            return Ok(new
            {
                valid = false,
                message = error ?? "Code promotionnel invalide.",
            });

        return Ok(new
        {
            valid = true,
            code = coupon.Code,
            type = coupon.Type,
            value = coupon.Value,
            minSpend = coupon.MinSpend,
            maxDiscount = coupon.MaxDiscount,
            discount,
        });
    }

    private static CouponResponse ToResponse(Coupon coupon) => new()
    {
        Id = coupon.Id,
        Code = coupon.Code,
        Type = coupon.Type,
        Value = coupon.Value,
        MinSpend = coupon.MinSpend,
        MaxDiscount = coupon.MaxDiscount,
        UsageLimit = coupon.UsageLimit,
        UsedCount = coupon.UsedCount,
        ExpiresAt = coupon.ExpiresAt,
        Active = coupon.Active,
        CreatedAt = coupon.CreatedAt,
    };

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var coupons = await _context.Coupons
            .AsNoTracking()
            .OrderByDescending(c => c.CreatedAt)
            .ToListAsync();
        return Ok(coupons.Select(ToResponse));
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id)
    {
        var coupon = await _context.Coupons.AsNoTracking().FirstOrDefaultAsync(c => c.Id == id);
        if (coupon is null)
            return NotFound();
        return Ok(ToResponse(coupon));
    }

    private async Task<(bool valid, string? error)> Validate(CouponRequest request, long? excludeId = null)
    {
        if (string.IsNullOrWhiteSpace(request.Code))
            return (false, "Le code du coupon est obligatoire.");
        if (request.Value is not > 0)
            return (false, "La valeur du coupon doit être positive.");
        if (request.Type != "percent" && request.Type != "fixed")
            return (false, "Le type du coupon doit être 'percent' ou 'fixed'.");
        if (request.Type == "percent" && request.Value > 100)
            return (false, "Un pourcentage ne peut pas dépasser 100.");

        var code = request.Code.Trim().ToUpperInvariant();
        if (await _context.Coupons.AnyAsync(c => c.Code == code && c.Id != excludeId))
            return (false, "Un coupon avec ce code existe déjà.");

        return (true, null);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CouponRequest request)
    {
        var (valid, error) = await Validate(request);
        if (!valid)
            return BadRequest(new { message = error });

        var coupon = new Coupon
        {
            Code = request.Code.Trim().ToUpperInvariant(),
            Type = request.Type,
            Value = request.Value!.Value,
            MinSpend = request.MinSpend,
            MaxDiscount = request.MaxDiscount,
            UsageLimit = request.UsageLimit,
            ExpiresAt = request.ExpiresAt,
            Active = request.Active,
            CreatedAt = DateTime.UtcNow,
        };

        _context.Coupons.Add(coupon);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = coupon.Id }, ToResponse(coupon));
    }

    [HttpPut("{id:long}")]
    public async Task<IActionResult> Update(long id, [FromBody] CouponRequest request)
    {
        var coupon = await _context.Coupons.FindAsync(id);
        if (coupon is null)
            return NotFound();

        var (valid, error) = await Validate(request, id);
        if (!valid)
            return BadRequest(new { message = error });

        coupon.Code = request.Code.Trim().ToUpperInvariant();
        coupon.Type = request.Type;
        coupon.Value = request.Value!.Value;
        coupon.MinSpend = request.MinSpend;
        coupon.MaxDiscount = request.MaxDiscount;
        coupon.UsageLimit = request.UsageLimit;
        coupon.ExpiresAt = request.ExpiresAt;
        coupon.Active = request.Active;
        await _context.SaveChangesAsync();

        return Ok(ToResponse(coupon));
    }

    [HttpDelete("{id:long}")]
    public async Task<IActionResult> Delete(long id)
    {
        var coupon = await _context.Coupons.FindAsync(id);
        if (coupon is null)
            return NotFound();

        _context.Coupons.Remove(coupon);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}
