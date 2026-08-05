using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Softelle.Api.Data;
using Softelle.Api.Data.Entities;
using Softelle.Api.Dtos;
using Softelle.Api.Services;

namespace Softelle.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase
{
    private readonly SoftelleContext _context;
    private readonly NotificationService _notifications;
    private readonly CouponService _coupons;

    public OrdersController(SoftelleContext context, NotificationService notifications, CouponService coupons)
    {
        _context = context;
        _notifications = notifications;
        _coupons = coupons;
    }

    private async Task<decimal> GetFreeShippingThresholdAsync()
    {
        var setting = await _context.Settings.AsNoTracking().FirstOrDefaultAsync(s => s.Key == "shipping");
        if (setting?.Value is not null)
        {
            using var doc = JsonDocument.Parse(setting.Value);
            if (doc.RootElement.TryGetProperty("freeThreshold", out var t) && t.TryGetDecimal(out var threshold))
                return threshold;
        }

        return 75;
    }

    [HttpGet("track/{orderNumber}")]
    public async Task<IActionResult> TrackByNumber(string orderNumber, [FromQuery] string? phone)
    {
        if (string.IsNullOrWhiteSpace(phone))
            return BadRequest(new { message = "Le numéro de téléphone est requis pour suivre une commande." });

        var order = await LoadQuery()
            .FirstOrDefaultAsync(o => o.OrderNumber == orderNumber);
        if (order is null)
            return NotFound();

        var ownerPhone = order.Phone ?? order.Client?.Phone;
        var given = OnlyDigits(phone);
        var stored = OnlyDigits(ownerPhone);
        if (string.IsNullOrEmpty(given) || !string.Equals(given, stored, StringComparison.Ordinal))
            return NotFound();

        return Ok(ToResponse(order));
    }

    private static string? OnlyDigits(string? value)
    {
        if (string.IsNullOrWhiteSpace(value))
            return null;
        var buffer = new System.Text.StringBuilder(value.Length);
        foreach (var c in value)
        {
            if (char.IsAsciiDigit(c))
                buffer.Append(c);
        }
        return buffer.ToString();
    }

    [Authorize(Roles = "ADMIN")]
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var orders = await LoadQuery()
            .OrderByDescending(o => o.CreatedAt)
            .ToListAsync();

        return Ok(orders.Select(ToResponse));
    }

    [Authorize(Roles = "ADMIN")]
    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id)
    {
        var order = await LoadQuery().FirstOrDefaultAsync(o => o.Id == id);
        if (order is null)
            return NotFound();

        return Ok(ToResponse(order));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] OrderRequest request)
    {
        if (request.Items is null || request.Items.Count == 0)
            return BadRequest(new { message = "La commande doit contenir au moins un article." });
        if (request.ClientId is null)
            return BadRequest(new { message = "Le client est obligatoire." });
        if (request.CommuneId is null)
            return BadRequest(new { message = "La commune de livraison est obligatoire." });

        var client = await _context.Clients.FindAsync(request.ClientId.Value);
        if (client is null)
            return BadRequest(new { message = "Client introuvable." });

        var commune = await _context.Communes
            .Include(c => c.Willaya)
            .FirstOrDefaultAsync(c => c.Id == request.CommuneId.Value);
        if (commune is null)
            return BadRequest(new { message = "Commune introuvable." });

        var productIds = request.Items.Select(i => i.ProductId).Distinct().ToList();
        var products = await _context.Products
            .Include(p => p.Images)
            .Where(p => productIds.Contains(p.Id))
            .ToDictionaryAsync(p => p.Id);

        decimal subtotal = 0;
        var orderItems = new List<OrderItem>();
        foreach (var item in request.Items)
        {
            if (!products.TryGetValue(item.ProductId, out var product))
                return BadRequest(new { message = $"Produit {item.ProductId} introuvable." });
            if (item.Quantity <= 0)
                return BadRequest(new { message = "Quantité invalide." });

            var price = product.DiscountPrice ?? product.Price ?? 0;
            subtotal += price * item.Quantity;
            orderItems.Add(new OrderItem
            {
                ProductId = product.Id,
                Name = product.Name,
                Image = product.Images
                    .OrderBy(i => i.SortOrder ?? 0)
                    .Where(i => !string.IsNullOrWhiteSpace(i.Url))
                    .Select(i => i.Url!)
                    .FirstOrDefault(),
                Color = item.Color,
                Size = item.Size,
                Quantity = item.Quantity,
                Price = price,
            });
        }

        var (coupon, discount, couponError) = await _coupons.EvaluateAsync(request.CouponCode, subtotal);
        if (!string.IsNullOrWhiteSpace(request.CouponCode) && coupon is null)
            return BadRequest(new { message = couponError ?? "Code promotionnel invalide." });

        var deliveryFee = (subtotal - discount) >= await GetFreeShippingThresholdAsync() ? 0 : commune.DeliveryPrice ?? 0;
        var total = subtotal - discount + deliveryFee;
        var now = DateTime.UtcNow;
        var lastId = await _context.Orders.MaxAsync(o => (long?)o.Id) ?? 0;
        var pendingStatusId = await _context.OrderStatuses
            .Where(s => s.Name == "pending")
            .Select(s => s.Id)
            .FirstAsync();

        foreach (var item in request.Items)
        {
            if (products.TryGetValue(item.ProductId, out var product))
                product.Stock = Math.Max(0, (product.Stock ?? 0) - item.Quantity);
        }

        var order = new Order
        {
            ClientId = client.Id,
            CommuneId = commune.Id,
            OrderNumber = $"SL-{1000 + lastId + 1}",
            Subtotal = subtotal,
            Discount = discount,
            DeliveryFee = deliveryFee,
            TotalAmount = total,
            CreatedAt = now,
            UpdatedAt = now,
            PaymentMethod = request.PaymentMethod,
            Address = request.Address,
            Phone = request.Phone,
            Notes = request.Notes,
            Source = request.Source,
            OrderItems = orderItems,
        };

        _context.Orders.Add(order);
        _context.OrderStatusOrders.Add(new OrderStatusOrder
        {
            Order = order,
            OrderStatusId = pendingStatusId,
            CreateAt = now,
        });

        await _context.SaveChangesAsync();

        if (coupon is not null)
            await _coupons.IncrementUsageAsync(coupon.Id);

        await _notifications.CreateAsync(
            "new_order",
            $"Nouvelle commande {order.OrderNumber}",
            $"Commande {order.OrderNumber} reçue de {client.FirstName} {client.LastName} ({commune.Name}) pour {total:0.00} DA.",
            orderId: order.Id);

        return CreatedAtAction(nameof(GetById), new { id = order.Id }, await ToResponseAsync(order.Id));
    }

    [Authorize(Roles = "ADMIN")]
    [HttpPut("{id:long}")]
    public async Task<IActionResult> Update(long id, [FromBody] OrderRequest request)
    {
        var order = await _context.Orders
            .Include(o => o.OrderItems)
            .FirstOrDefaultAsync(o => o.Id == id);
        if (order is null)
            return NotFound();

        order.Address = request.Address;
        order.Phone = request.Phone;
        order.PaymentMethod = request.PaymentMethod;
        order.Notes = request.Notes;
        order.Source = request.Source;
        order.UpdatedAt = DateTime.UtcNow;

        if (request.Items is { Count: > 0 } && order.OrderItems.Count != request.Items.Count)
        {
            _context.OrderItems.RemoveRange(order.OrderItems);
            order.OrderItems.Clear();

            var productIds = request.Items.Select(i => i.ProductId).Distinct().ToList();
            var products = await _context.Products
                .Where(p => productIds.Contains(p.Id))
                .ToDictionaryAsync(p => p.Id);

            decimal subtotal = 0;
            foreach (var item in request.Items)
            {
                if (!products.TryGetValue(item.ProductId, out var product))
                    return BadRequest(new { message = $"Produit {item.ProductId} introuvable." });
                var price = product.DiscountPrice ?? product.Price ?? 0;
                subtotal += price * item.Quantity;
                order.OrderItems.Add(new OrderItem
                {
                    ProductId = product.Id,
                    Name = product.Name,
                    Color = item.Color,
                    Size = item.Size,
                    Quantity = item.Quantity,
                    Price = price,
                });
            }

            var commune = await _context.Communes.FindAsync(order.CommuneId);
            var deliveryFee = subtotal >= await GetFreeShippingThresholdAsync() ? 0 : commune?.DeliveryPrice ?? 0;
            order.Subtotal = subtotal;
            order.Discount = 0;
            order.DeliveryFee = deliveryFee;
            order.TotalAmount = subtotal + deliveryFee;
        }

        await _context.SaveChangesAsync();

        return Ok(await ToResponseAsync(order.Id));
    }

    [Authorize(Roles = "ADMIN")]
    [HttpDelete("{id:long}")]
    public async Task<IActionResult> Delete(long id)
    {
        var order = await _context.Orders.FindAsync(id);
        if (order is null)
            return NotFound();

        var notifications = _context.Notifications.Where(n => n.OrderId == id);
        _context.Notifications.RemoveRange(notifications);
        _context.Orders.Remove(order);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    [Authorize(Roles = "ADMIN")]
    [HttpPut("{id:long}/status")]
    public async Task<IActionResult> SetStatus(long id, [FromBody] SetOrderStatusRequest request)
    {
        var order = await _context.Orders.FindAsync(id);
        if (order is null)
            return NotFound();

        var status = await _context.OrderStatuses
            .FirstOrDefaultAsync(s => s.Name == request.Status);
        if (status is null)
            return BadRequest(new { message = "Statut invalide." });

        var previousStatus = await _context.OrderStatusOrders
            .Where(o => o.OrderId == id)
            .OrderBy(o => o.CreateAt)
            .ThenBy(o => o.OrderStatusId)
            .Select(o => o.OrderStatus!.Name)
            .LastOrDefaultAsync();

        var exists = await _context.OrderStatusOrders.AnyAsync(o => o.OrderId == id && o.OrderStatusId == status.Id);
        if (!exists)
        {
            _context.OrderStatusOrders.Add(new OrderStatusOrder
            {
                OrderId = id,
                OrderStatusId = status.Id,
                CreateAt = DateTime.UtcNow,
            });
            order.UpdatedAt = DateTime.UtcNow;

            if (status.Name == "cancelled" && previousStatus != "cancelled")
            {
                await AdjustStockAsync(id, +1);
            }
            else if (previousStatus == "cancelled" && status.Name != "cancelled")
            {
                await AdjustStockAsync(id, -1);
            }

            await _context.SaveChangesAsync();

            if (status.Name == "cancelled")
            {
                await _notifications.CreateAsync(
                    "order_cancelled",
                    $"Commande {order.OrderNumber} annulée",
                    $"La commande {order.OrderNumber} a été annulée.",
                    orderId: order.Id);
            }
        }

        return Ok(await ToResponseAsync(id));
    }

    private IQueryable<Order> LoadQuery() =>
        _context.Orders
            .AsNoTracking()
            .Include(o => o.Client)
            .Include(o => o.Commune).ThenInclude(c => c.Willaya)
            .Include(o => o.OrderItems)
            .Include(o => o.OrderStatusOrders).ThenInclude(so => so.OrderStatus);

    private async Task AdjustStockAsync(long orderId, int factor)
    {
        var items = await _context.OrderItems
            .Where(i => i.OrderId == orderId)
            .ToListAsync();
        var productIds = items.Select(i => i.ProductId).Distinct().ToList();
        var products = await _context.Products
            .Where(p => productIds.Contains(p.Id))
            .ToDictionaryAsync(p => p.Id);

        foreach (var item in items)
        {
            if (!products.TryGetValue(item.ProductId, out var product)) continue;
            var delta = (item.Quantity ?? 0) * factor;
            product.Stock = Math.Max(0, (product.Stock ?? 0) + delta);
        }
    }

    private async Task<OrderResponse> ToResponseAsync(long id) =>
        ToResponse(await LoadQuery().FirstAsync(o => o.Id == id));

    private static OrderResponse ToResponse(Order order)
    {
        var items = order.OrderItems.Select(i => new OrderItemResponse
        {
            ProductId = i.ProductId,
            Name = i.Name ?? i.Product?.Name,
            Image = i.Image,
            Color = i.Color,
            Size = i.Size,
            Quantity = i.Quantity ?? 0,
            Price = i.Price ?? 0,
        }).ToList();

        var timeline = order.OrderStatusOrders
            .Where(so => so.OrderStatus is not null)
            .OrderBy(so => so.CreateAt)
            .ThenBy(so => so.OrderStatusId)
            .Select(so => new OrderTimelineEntry
            {
                StatusId = so.OrderStatusId,
                Status = so.OrderStatus!.Name,
                CreatedAt = so.CreateAt,
            })
            .ToList();

        return new OrderResponse
        {
            Id = order.Id,
            OrderNumber = order.OrderNumber,
            ClientId = order.ClientId,
            ClientName = order.Client != null
                ? $"{order.Client.FirstName} {order.Client.LastName}".Trim()
                : null,
            ClientPhone = order.Client?.Phone,
            Wilaya = order.Commune?.Willaya?.Name,
            Commune = order.Commune?.Name,
            Address = order.Address,
            Phone = order.Phone,
            Quantity = items.Sum(i => i.Quantity),
            Subtotal = order.Subtotal ?? items.Sum(i => i.Price * i.Quantity),
            Discount = order.Discount ?? 0,
            DeliveryFee = order.DeliveryFee ?? 0,
            Total = order.TotalAmount ?? 0,
            PaymentMethod = order.PaymentMethod,
            Status = timeline.LastOrDefault()?.Status,
            Source = order.Source,
            Notes = order.Notes,
            CreatedAt = order.CreatedAt,
            UpdatedAt = order.UpdatedAt,
            Items = items,
            Timeline = timeline,
        };
    }
}
