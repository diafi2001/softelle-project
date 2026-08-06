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
public class ProductsController : ControllerBase
{
    private const int LowStockThreshold = 10;

    private readonly SoftelleContext _context;
    private readonly NotificationService _notifications;

    public ProductsController(SoftelleContext context, NotificationService notifications)
    {
        _context = context;
        _notifications = notifications;
    }

    [EnableRateLimiting("read")]
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var products = await _context.Products
            .AsNoTracking()
            .Include(p => p.Brand)
            .Include(p => p.Category)
            .Include(p => p.Images)
            .Include(p => p.ProductColors).ThenInclude(pc => pc.Color)
            .Include(p => p.ProductSizes).ThenInclude(ps => ps.Size)
            .OrderByDescending(p => p.Id)
            .ToListAsync();

        return Ok(products.Select(ToResponse));
    }

    [EnableRateLimiting("read")]
    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id)
    {
        var product = await _context.Products
            .AsNoTracking()
            .Include(p => p.Brand)
            .Include(p => p.Category)
            .Include(p => p.Images)
            .Include(p => p.ProductColors).ThenInclude(pc => pc.Color)
            .Include(p => p.ProductSizes).ThenInclude(ps => ps.Size)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (product is null)
            return NotFound();

        return Ok(ToResponse(product));
    }

    [Authorize(Roles = "ADMIN")]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] ProductRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Name))
            return BadRequest(new { message = "Le nom du produit est obligatoire." });

        var product = new Product
        {
            Name = request.Name.Trim(),
            Sku = request.Sku?.Trim() ?? "",
            Description = request.Description,
            Badge = request.Badge?.Trim(),
            Price = request.Price,
            DiscountPrice = request.DiscountPrice,
            Stock = request.Stock,
            Statuts = ProductStatus.ToInt(request.Status),
            BrandId = await ResolveBrandAsync(request.Brand),
            CategoryId = await ResolveCategoryAsync(request.Category),
        };

        _context.Products.Add(product);
        await SaveRelationsAsync(product, request);
        await _context.SaveChangesAsync();

        var stock = request.Stock ?? 0;
        await _notifications.CreateAsync(
            "new_product",
            "Nouveau produit ajouté",
            $"{product.Name} vient d'être ajouté au catalogue (réf. {product.Sku ?? "-"}).",
            productId: product.Id);

        if (stock > 0 && stock <= LowStockThreshold)
        {
            await _notifications.CreateAsync(
                "low_stock",
                "Stock bas",
                $"{product.Name} n'a plus que {stock} unité(s) en stock.",
                productId: product.Id);
        }

        return CreatedAtAction(nameof(GetById), new { id = product.Id }, await ToResponseByIdAsync(product.Id));
    }

    [Authorize(Roles = "ADMIN")]
    [HttpPut("{id:long}")]
    public async Task<IActionResult> Update(long id, [FromBody] ProductRequest request)
    {
        var product = await _context.Products
            .Include(p => p.Images)
            .Include(p => p.ProductColors)
            .Include(p => p.ProductSizes)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (product is null)
            return NotFound();

        var previousStock = product.Stock ?? 0;

        product.Name = request.Name.Trim();
        product.Sku = request.Sku?.Trim() ?? "";
        product.Description = request.Description;
        product.Badge = request.Badge?.Trim();
        product.Price = request.Price;
        product.DiscountPrice = request.DiscountPrice;
        product.Stock = request.Stock;
        product.Statuts = ProductStatus.ToInt(request.Status);
        product.BrandId = await ResolveBrandAsync(request.Brand);
        product.CategoryId = await ResolveCategoryAsync(request.Category);

        _context.ProductColors.RemoveRange(product.ProductColors);
        _context.ProductSizes.RemoveRange(product.ProductSizes);
        _context.Images.RemoveRange(product.Images);
        product.ProductColors.Clear();
        product.ProductSizes.Clear();
        product.Images.Clear();

        await SaveRelationsAsync(product, request);
        await _context.SaveChangesAsync();

        var newStock = product.Stock ?? 0;
        if (newStock > 0 && newStock <= LowStockThreshold && previousStock > LowStockThreshold)
        {
            await _notifications.CreateAsync(
                "low_stock",
                "Stock bas",
                $"{product.Name} n'a plus que {newStock} unité(s) en stock.",
                productId: product.Id);
        }

        return Ok(await ToResponseByIdAsync(product.Id));
    }

    [Authorize(Roles = "ADMIN")]
    [HttpDelete("{id:long}")]
    public async Task<IActionResult> Delete(long id)
    {
        var product = await _context.Products
            .Include(p => p.Images)
            .FirstOrDefaultAsync(p => p.Id == id);
        if (product is null)
            return NotFound();

        var reviews = _context.Reviews.Where(r => r.ProductId == id);
        var notifications = _context.Notifications.Where(n => n.ProductId == id);
        _context.Reviews.RemoveRange(reviews);
        _context.Notifications.RemoveRange(notifications);
        _context.Images.RemoveRange(product.Images);
        _context.Products.Remove(product);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    private async Task SaveRelationsAsync(Product product, ProductRequest request)
    {
        foreach (var color in request.Colors)
        {
            var colorId = await ResolveColorAsync(color.Name, color.Hex);
            product.ProductColors.Add(new ProductColor { Product = product, ColorId = colorId });
        }

        foreach (var size in request.Sizes)
        {
            var sizeId = await ResolveSizeAsync(size);
            product.ProductSizes.Add(new ProductSize { Product = product, SizeId = sizeId });
        }

        var urls = new List<string>();
        if (!string.IsNullOrWhiteSpace(request.Image))
            urls.Add(request.Image.Trim());
        urls.AddRange(request.Gallery.Where(u => !string.IsNullOrWhiteSpace(u)).Select(u => u.Trim()));
        urls = urls.Distinct().ToList();

        for (var i = 0; i < urls.Count; i++)
        {
            product.Images.Add(new Image
            {
                Product = product,
                Url = urls[i],
                IsPrimary = i == 0,
                Alt = product.Name,
                SortOrder = i,
            });
        }
    }

    private async Task<long?> ResolveBrandAsync(string? name)
    {
        if (string.IsNullOrWhiteSpace(name))
            return null;

        var trimmed = name.Trim();
        var brand = await _context.Brands.FirstOrDefaultAsync(b => b.Name == trimmed);
        if (brand is null)
        {
            brand = new Brand { Name = trimmed };
            _context.Brands.Add(brand);
            await _context.SaveChangesAsync();
        }
        return brand.Id;
    }

    private async Task<long> ResolveCategoryAsync(string? name)
    {
        if (string.IsNullOrWhiteSpace(name))
            return await _context.Categories.OrderBy(c => c.Id).Select(c => c.Id).FirstAsync();

        var trimmed = name.Trim();
        var category = await _context.Categories.FirstOrDefaultAsync(c => c.Name == trimmed);
        if (category is null)
        {
            category = new Category { Name = trimmed };
            _context.Categories.Add(category);
            await _context.SaveChangesAsync();
        }
        return category.Id;
    }

    private async Task<long> ResolveColorAsync(string name, string hex)
    {
        var trimmed = name.Trim();
        var color = await _context.Colors.FirstOrDefaultAsync(c => c.Name == trimmed && c.CodeHex == hex);
        if (color is null)
        {
            color = new Color { Name = trimmed, CodeHex = hex };
            _context.Colors.Add(color);
            await _context.SaveChangesAsync();
        }
        return color.Id;
    }

    private async Task<int> ResolveSizeAsync(string name)
    {
        var trimmed = name.Trim();
        var size = await _context.Sizes.FirstOrDefaultAsync(s => s.Name == trimmed);
        if (size is null)
        {
            size = new Size { Name = trimmed };
            _context.Sizes.Add(size);
            await _context.SaveChangesAsync();
        }
        return size.Id;
    }

    private async Task<ProductResponse> ToResponseByIdAsync(long id)
    {
        var product = await _context.Products
            .AsNoTracking()
            .Include(p => p.Brand)
            .Include(p => p.Category)
            .Include(p => p.Images)
            .Include(p => p.ProductColors).ThenInclude(pc => pc.Color)
            .Include(p => p.ProductSizes).ThenInclude(ps => ps.Size)
            .FirstAsync(p => p.Id == id);
        return ToResponse(product);
    }

    private static ProductResponse ToResponse(Product product)
    {
        var gallery = product.Images
            .OrderBy(i => i.SortOrder ?? 0)
            .Where(i => !string.IsNullOrWhiteSpace(i.Url))
            .Select(i => i.Url!)
            .ToList();

        return new ProductResponse
        {
            Id = product.Id,
            Name = product.Name,
            Sku = product.Sku,
            Description = product.Description,
            Badge = product.Badge,
            Category = product.Category?.Name,
            Brand = product.Brand?.Name,
            Price = product.Price,
            DiscountPrice = product.DiscountPrice,
            Stock = product.Stock,
            Status = ProductStatus.FromInt(product.Statuts),
            Image = gallery.FirstOrDefault(),
            Gallery = gallery,
            Colors = product.ProductColors.Select(pc => new ProductColorDto
            {
                Name = pc.Color?.Name ?? "",
                Hex = pc.Color?.CodeHex ?? "",
            }).ToList(),
            Sizes = product.ProductSizes.Select(ps => ps.Size?.Name ?? "").Where(s => s != "").ToList(),
        };
    }
}
