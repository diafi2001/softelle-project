using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Softelle.Api.Data;
using Softelle.Api.Data.Entities;
using Softelle.Api.Dtos;

namespace Softelle.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "ADMIN")]
public class AnalyticsController : ControllerBase
{
    private static readonly string[] RevenueStatuses =
    {
        "pending", "confirmed", "preparing", "packed", "shipped",
        "out_for_delivery", "delivered", "completed", "returned",
    };

    private static readonly string[] PaidStatuses = { "delivered", "completed" };

    private const int LowStockThreshold = 8;

    private readonly SoftelleContext _context;

    public AnalyticsController(SoftelleContext context)
    {
        _context = context;
    }

    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary()
    {
        var orders = await _context.Orders
            .AsNoTracking()
            .Include(o => o.Commune).ThenInclude(c => c.Willaya)
            .Include(o => o.OrderItems)
            .Include(o => o.OrderStatusOrders).ThenInclude(so => so.OrderStatus)
            .ToListAsync();

        var products = await _context.Products.AsNoTracking().Include(p => p.Category).ToListAsync();
        var customers = await _context.Clients.AsNoTracking().ToListAsync();
        var visits = await _context.Visits.AsNoTracking().ToListAsync();
        var statusNames = await _context.OrderStatuses.AsNoTracking().Select(s => s.Name).ToListAsync();

        var now = DateTime.UtcNow;

        var orderStatusById = orders.ToDictionary(
            o => o.Id,
            o => o.OrderStatusOrders
                .Where(so => so.OrderStatus is not null)
                .OrderBy(so => so.CreateAt)
                .ThenBy(so => so.OrderStatusId)
                .Select(so => so.OrderStatus!.Name)
                .LastOrDefault() ?? "pending");

        bool InRevenue(Order o) => RevenueStatuses.Contains(orderStatusById[o.Id]);
        bool InPaid(Order o) => PaidStatuses.Contains(orderStatusById[o.Id]);

        var totalRevenue = orders.Where(InRevenue).Sum(o => o.TotalAmount ?? 0);
        var deliveredRevenue = orders.Where(InPaid).Sum(o => o.TotalAmount ?? 0);
        var totalOrders = orders.Count;
        var todayOrders = orders.Count(o => o.CreatedAt.Date == now.Date);

        var statusCounts = statusNames
            .Where(name => name is not null)
            .ToDictionary(name => name!, name => orders.Count(o => orderStatusById[o.Id] == name));

        var activeCustomers = customers.Count(c => c.HasAccount == true);
        var visitorsByMonth = visits
            .GroupBy(v => new DateTime(v.Date.Year, v.Date.Month, 1))
            .ToDictionary(g => g.Key, g => g.Sum(v => v.Count));
        var totalVisitors = visits.Sum(v => v.Count);
        var conversionRate = Math.Min(99, (double)totalOrders / Math.Max(totalVisitors, 1) * 100);

        var completedOrders = orders.Count(InPaid);
        var avgOrderValue = completedOrders > 0 ? (double)deliveredRevenue / completedOrders : 0;

        var thirtyDaysAgo = now.AddDays(-30);
        var monthlySales = orders
            .Where(o => o.CreatedAt >= thirtyDaysAgo && InPaid(o))
            .Sum(o => o.TotalAmount ?? 0);

        var series = new List<MonthlySeriesPoint>();
        var cumulativeCustomers = 0;
        for (var i = 11; i >= 0; i--)
        {
            var month = new DateTime(now.Year, now.Month, 1).AddMonths(-i);
            var next = month.AddMonths(1);
            var monthOrders = orders.Where(o => o.CreatedAt >= month && o.CreatedAt < next).ToList();
            var monthRevenue = monthOrders.Where(InRevenue).Sum(o => o.TotalAmount ?? 0);
            var newCustomers = customers.Count(c => c.CreatedAt >= month && c.CreatedAt < next);
            cumulativeCustomers += newCustomers;

            series.Add(new MonthlySeriesPoint
            {
                Key = month.ToString("yyyy-MM"),
                Label = month.ToUniversalTime().ToString("O"),
                Revenue = (double)monthRevenue,
                Orders = monthOrders.Count,
                Customers = newCustomers,
                CumulativeCustomers = cumulativeCustomers,
                Visitors = visitorsByMonth.GetValueOrDefault(month),
            });
        }

        var productById = products.ToDictionary(p => p.Id);
        var productSales = new Dictionary<long, TopProductDto>();
        foreach (var order in orders)
        {
            var status = orderStatusById[order.Id];
            if (status == "cancelled" || status == "refunded")
                continue;

            foreach (var item in order.OrderItems)
            {
                if (!productSales.TryGetValue(item.ProductId, out var entry))
                {
                    var product = productById.GetValueOrDefault(item.ProductId);
                    entry = new TopProductDto
                    {
                        ProductId = item.ProductId,
                        Name = item.Name ?? product?.Name ?? "Produit",
                        Image = item.Image ?? product?.Images.FirstOrDefault(i => !string.IsNullOrWhiteSpace(i.Url))?.Url,
                    };
                    productSales[item.ProductId] = entry;
                }

                entry.Quantity += item.Quantity ?? 0;
                entry.Revenue += (double)((item.Price ?? 0) * (item.Quantity ?? 0));
            }
        }

        var topProducts = productSales.Values
            .OrderByDescending(p => p.Quantity)
            .ThenByDescending(p => p.Revenue)
            .Take(8)
            .ToList();

        var categoryRevenue = new Dictionary<string, double>();
        foreach (var order in orders)
        {
            var status = orderStatusById[order.Id];
            if (status == "cancelled" || status == "refunded")
                continue;

            foreach (var item in order.OrderItems)
            {
                var category = productById.GetValueOrDefault(item.ProductId)?.Category?.Name ?? "Autre";
                categoryRevenue.TryGetValue(category, out var current);
                categoryRevenue[category] = current + (double)((item.Price ?? 0) * (item.Quantity ?? 0));
            }
        }

        var topCategories = categoryRevenue
            .Select(kv => new CategoryRevenueDto { Category = kv.Key, Revenue = Math.Round(kv.Value, 2) })
            .OrderByDescending(c => c.Revenue)
            .Take(8)
            .ToList();

        var wilayaRevenue = new Dictionary<string, double>();
        foreach (var order in orders)
        {
            var status = orderStatusById[order.Id];
            if (status == "cancelled" || status == "refunded")
                continue;

            var wilaya = order.Commune?.Willaya?.Name ?? "Inconnue";
            wilayaRevenue.TryGetValue(wilaya, out var current);
            wilayaRevenue[wilaya] = current + (double)(order.TotalAmount ?? 0);
        }

        var revenueByWilaya = wilayaRevenue
            .Select(kv => new WilayaRevenueDto { Wilaya = kv.Key, Revenue = Math.Round(kv.Value, 2) })
            .OrderByDescending(w => w.Revenue)
            .ToList();

        var deliveryPerformance = statusCounts
            .Where(kv => kv.Key != "pending" && kv.Key != "confirmed" && kv.Key != "refunded")
            .Select(kv => new DeliveryStatusCountDto { Key = kv.Key, Count = kv.Value })
            .ToList();

        var paymentSplit = new PaymentSplitDto
        {
            Cod = orders.Count(o => o.PaymentMethod == "cod"),
            Card = orders.Count(o => o.PaymentMethod == "card"),
        };

        var orderCountByCustomer = orders
            .GroupBy(o => o.ClientId)
            .ToDictionary(g => g.Key, g => g.Count());
        var repeatCustomers = customers.Count(c => orderCountByCustomer.GetValueOrDefault(c.Id) > 1);
        var repeatRate = customers.Count > 0 ? (double)repeatCustomers / customers.Count * 100 : 0;

        var totalUnits = products.Sum(p => p.Stock ?? 0);
        var inventory = new InventoryDto
        {
            TotalUnits = totalUnits,
            ReservedUnits = 0,
            AvailableUnits = totalUnits,
            LowStock = products.Count(p => p.Stock is > 0 and <= LowStockThreshold),
            OutOfStock = products.Count(p => p.Stock == 0),
            InventoryValue = products.Sum(p => (double)((p.Stock ?? 0) * (p.DiscountPrice ?? p.Price ?? 0))),
        };

        var response = new AnalyticsResponse
        {
            Kpis = new AnalyticsKpis
            {
                TotalRevenue = (double)totalRevenue,
                DeliveredRevenue = (double)deliveredRevenue,
                TotalOrders = totalOrders,
                TodayOrders = todayOrders,
                StatusCounts = statusCounts,
                TotalCustomers = customers.Count,
                ActiveCustomers = activeCustomers,
                TotalProducts = products.Count,
                ConversionRate = Math.Round(conversionRate, 2),
                AvgOrderValue = Math.Round(avgOrderValue, 2),
                MonthlySales = (double)monthlySales,
                Visitors = totalVisitors,
            },
            Series = series,
            TopProducts = topProducts,
            TopCategories = topCategories,
            RevenueByWilaya = revenueByWilaya,
            DeliveryPerformance = deliveryPerformance,
            PaymentSplit = paymentSplit,
            RepeatRate = Math.Round(repeatRate, 2),
            Inventory = inventory,
        };

        return Ok(response);
    }
}
