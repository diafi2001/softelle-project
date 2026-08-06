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
public class CategoriesController : ControllerBase
{
    private readonly SoftelleContext _context;

    public CategoriesController(SoftelleContext context)
    {
        _context = context;
    }

    [EnableRateLimiting("read")]
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var categories = await _context.Categories
            .AsNoTracking()
            .OrderBy(c => c.Id)
            .Select(c => new CategoryResponse
            {
                Id = c.Id,
                Name = c.Name ?? "",
                Description = c.Description,
                Image = c.Image,
                IsActive = c.IsActive,
                ProductCount = c.Products.Count,
            })
            .ToListAsync();

        return Ok(categories);
    }

    [EnableRateLimiting("read")]
    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id)
    {
        var category = await _context.Categories
            .AsNoTracking()
            .Where(c => c.Id == id)
            .Select(c => new CategoryResponse
            {
                Id = c.Id,
                Name = c.Name ?? "",
                Description = c.Description,
                Image = c.Image,
                IsActive = c.IsActive,
                ProductCount = c.Products.Count,
            })
            .FirstOrDefaultAsync();

        if (category is null)
            return NotFound();

        return Ok(category);
    }

    [Authorize(Roles = "ADMIN")]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CategoryRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Name))
            return BadRequest(new { message = "Le nom de la catégorie est obligatoire." });

        var name = request.Name.Trim();
        if (await _context.Categories.AnyAsync(c => c.Name == name))
            return Conflict(new { message = "Une catégorie avec ce nom existe déjà." });

        var category = new Category
        {
            Name = name,
            Description = request.Description?.Trim(),
            Image = request.Image?.Trim(),
            IsActive = request.IsActive,
        };
        _context.Categories.Add(category);
        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetById),
            new { id = category.Id },
            new CategoryResponse
            {
                Id = category.Id,
                Name = category.Name ?? "",
                Description = category.Description,
                Image = category.Image,
                IsActive = category.IsActive,
                ProductCount = 0,
            });
    }

    [Authorize(Roles = "ADMIN")]
    [HttpPut("{id:long}")]
    public async Task<IActionResult> Update(long id, [FromBody] CategoryRequest request)
    {
        var category = await _context.Categories.FindAsync(id);
        if (category is null)
            return NotFound();

        if (string.IsNullOrWhiteSpace(request.Name))
            return BadRequest(new { message = "Le nom de la catégorie est obligatoire." });

        var name = request.Name.Trim();
        if (await _context.Categories.AnyAsync(c => c.Name == name && c.Id != id))
            return Conflict(new { message = "Une catégorie avec ce nom existe déjà." });

        category.Name = name;
        category.Description = request.Description?.Trim();
        category.Image = request.Image?.Trim();
        category.IsActive = request.IsActive;
        await _context.SaveChangesAsync();

        var productCount = await _context.Products.CountAsync(p => p.CategoryId == id);
        return Ok(new CategoryResponse
        {
            Id = category.Id,
            Name = category.Name ?? "",
            Description = category.Description,
            Image = category.Image,
            IsActive = category.IsActive,
            ProductCount = productCount,
        });
    }

    [Authorize(Roles = "ADMIN")]
    [HttpDelete("{id:long}")]
    public async Task<IActionResult> Delete(long id)
    {
        var category = await _context.Categories.FindAsync(id);
        if (category is null)
            return NotFound();

        if (await _context.Products.AnyAsync(p => p.CategoryId == id))
            return Conflict(new { message = "Impossible de supprimer : des produits utilisent cette catégorie." });

        _context.Categories.Remove(category);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}
