using Microsoft.EntityFrameworkCore;
using Softelle.Api.Data;
using Softelle.Api.Data.Entities;

namespace Softelle.Api.Services;

public class CouponService
{
    private readonly SoftelleContext _context;

    public CouponService(SoftelleContext context)
    {
        _context = context;
    }

    public async Task<(Coupon? coupon, decimal discount, string? error)> EvaluateAsync(
        string? code,
        decimal subtotal)
    {
        if (string.IsNullOrWhiteSpace(code))
            return (null, 0, null);

        var normalized = code.Trim().ToUpperInvariant();
        var coupon = await _context.Coupons.AsNoTracking().FirstOrDefaultAsync(c => c.Code == normalized);
        if (coupon is null)
            return (null, 0, "Code promotionnel invalide.");
        if (!coupon.Active)
            return (null, 0, "Ce code promotionnel n'est plus actif.");
        if (coupon.ExpiresAt.HasValue && coupon.ExpiresAt < DateTime.UtcNow)
            return (null, 0, "Ce code promotionnel a expiré.");
        if (coupon.UsageLimit.HasValue && coupon.UsedCount >= coupon.UsageLimit.Value)
            return (null, 0, "Ce code promotionnel a atteint sa limite d'utilisation.");

        var discount = coupon.Type == "percent"
            ? subtotal * coupon.Value / 100m
            : Math.Min(coupon.Value, subtotal);
        if (coupon.MaxDiscount.HasValue)
            discount = Math.Min(discount, coupon.MaxDiscount.Value);
        if (coupon.MinSpend.HasValue && subtotal < coupon.MinSpend.Value)
            return (null, 0, $"Commande minimale de {coupon.MinSpend.Value:0.##} pour utiliser ce code.");

        return (coupon, discount, null);
    }

    public async Task IncrementUsageAsync(long couponId)
    {
        var coupon = await _context.Coupons.FirstOrDefaultAsync(c => c.Id == couponId);
        if (coupon is null)
            return;
        coupon.UsedCount += 1;
        await _context.SaveChangesAsync();
    }
}
