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
public class CollectionsController : ControllerBase
{
    private readonly SoftelleContext _context;

    public CollectionsController(SoftelleContext context)
    {
        _context = context;
    }

    [EnableRateLimiting("read")]
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var collections = await _context.Collections
            .AsNoTracking()
            .OrderBy(c => c.SortOrder)
            .ThenBy(c => c.Id)
            .Select(c => new CollectionResponse
            {
                Id = c.Id,
                Name = c.Name ?? "",
                Tagline = c.Tagline,
                Image = c.Image,
                Href = c.Href,
                IsActive = c.IsActive,
                SortOrder = c.SortOrder,
            })
            .ToListAsync();

        return Ok(collections);
    }

    [EnableRateLimiting("read")]
    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id)
    {
        var collection = await _context.Collections
            .AsNoTracking()
            .Where(c => c.Id == id)
            .Select(c => new CollectionResponse
            {
                Id = c.Id,
                Name = c.Name ?? "",
                Tagline = c.Tagline,
                Image = c.Image,
                Href = c.Href,
                IsActive = c.IsActive,
                SortOrder = c.SortOrder,
            })
            .FirstOrDefaultAsync();

        if (collection is null)
            return NotFound();

        return Ok(collection);
    }

    [Authorize(Roles = "ADMIN")]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CollectionRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Name))
            return BadRequest(new { message = "Le nom de la collection est obligatoire." });

        var collection = new Collection
        {
            Name = request.Name.Trim(),
            Tagline = request.Tagline?.Trim(),
            Image = request.Image?.Trim(),
            Href = request.Href?.Trim(),
            IsActive = request.IsActive,
            SortOrder = request.SortOrder,
        };
        _context.Collections.Add(collection);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = collection.Id }, ToResponse(collection));
    }

    [Authorize(Roles = "ADMIN")]
    [HttpPut("{id:long}")]
    public async Task<IActionResult> Update(long id, [FromBody] CollectionRequest request)
    {
        var collection = await _context.Collections.FindAsync(id);
        if (collection is null)
            return NotFound();

        if (string.IsNullOrWhiteSpace(request.Name))
            return BadRequest(new { message = "Le nom de la collection est obligatoire." });

        collection.Name = request.Name.Trim();
        collection.Tagline = request.Tagline?.Trim();
        collection.Image = request.Image?.Trim();
        collection.Href = request.Href?.Trim();
        collection.IsActive = request.IsActive;
        collection.SortOrder = request.SortOrder;
        await _context.SaveChangesAsync();

        return Ok(ToResponse(collection));
    }

    [Authorize(Roles = "ADMIN")]
    [HttpDelete("{id:long}")]
    public async Task<IActionResult> Delete(long id)
    {
        var collection = await _context.Collections.FindAsync(id);
        if (collection is null)
            return NotFound();

        _context.Collections.Remove(collection);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    private static CollectionResponse ToResponse(Collection c) =>
        new()
        {
            Id = c.Id,
            Name = c.Name ?? "",
            Tagline = c.Tagline,
            Image = c.Image,
            Href = c.Href,
            IsActive = c.IsActive,
            SortOrder = c.SortOrder,
        };
}
