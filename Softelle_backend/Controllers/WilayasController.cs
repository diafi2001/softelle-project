using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Softelle.Api.Data;
using Softelle.Api.Dtos;

namespace Softelle.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class WilayasController : ControllerBase
{
    private readonly SoftelleContext _context;

    public WilayasController(SoftelleContext context)
    {
        _context = context;
    }

    [EnableRateLimiting("read")]
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var wilayas = await _context.Willayas
            .AsNoTracking()
            .OrderBy(w => w.Id)
            .Select(w => new WilayaResponse
            {
                Id = w.Id,
                Code = w.Code,
                Name = w.Name ?? "",
                ArName = w.ArName,
                Longitude = w.Longitude,
                Latitude = w.Latitude,
            })
            .ToListAsync();

        return Ok(wilayas);
    }

    [EnableRateLimiting("read")]
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var wilaya = await _context.Willayas
            .AsNoTracking()
            .Where(w => w.Id == id)
            .Select(w => new WilayaResponse
            {
                Id = w.Id,
                Code = w.Code,
                Name = w.Name ?? "",
                ArName = w.ArName,
                Longitude = w.Longitude,
                Latitude = w.Latitude,
            })
            .FirstOrDefaultAsync();

        if (wilaya is null)
            return NotFound();

        return Ok(wilaya);
    }

    [EnableRateLimiting("read")]
    [HttpGet("{id:int}/communes")]
    public async Task<IActionResult> GetCommunes(int id)
    {
        var exists = await _context.Willayas.AsNoTracking().AnyAsync(w => w.Id == id);
        if (!exists)
            return NotFound();

        var communes = await _context.Communes
            .AsNoTracking()
            .Where(c => c.WillayaId == id)
            .OrderBy(c => c.Name)
            .Select(c => new CommuneResponse
            {
                Id = c.Id,
                WillayaId = c.WillayaId,
                PostCode = c.PostCode,
                Name = c.Name ?? "",
                ArName = c.ArName,
                Longitude = c.Longitude,
                Latitude = c.Latitude,
                DeliveryPrice = c.DeliveryPrice,
            })
            .ToListAsync();

        return Ok(communes);
    }
}

[ApiController]
[Route("api/[controller]")]
public class CommunesController : ControllerBase
{
    private readonly SoftelleContext _context;

    public CommunesController(SoftelleContext context)
    {
        _context = context;
    }

    [EnableRateLimiting("read")]
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var communes = await _context.Communes
            .AsNoTracking()
            .OrderBy(c => c.Name)
            .Select(c => new CommuneResponse
            {
                Id = c.Id,
                WillayaId = c.WillayaId,
                PostCode = c.PostCode,
                Name = c.Name ?? "",
                ArName = c.ArName,
                Longitude = c.Longitude,
                Latitude = c.Latitude,
                DeliveryPrice = c.DeliveryPrice,
            })
            .ToListAsync();

        return Ok(communes);
    }
}
