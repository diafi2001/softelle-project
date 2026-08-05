using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Softelle.Api.Data;
using Softelle.Api.Data.Entities;
using Softelle.Api.Dtos;
using Softelle.Api.Security;

namespace Softelle.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AddressesController : ControllerBase
{
    private readonly SoftelleContext _context;
    private readonly JwtService _jwt;

    public AddressesController(SoftelleContext context, JwtService jwt)
    {
        _context = context;
        _jwt = jwt;
    }

    [Authorize]
    [HttpGet]
    public async Task<IActionResult> GetMine()
    {
        var userId = _jwt.GetUserId(User);
        return Ok(await LoadQuery(userId).ToListAsync());
    }

    [Authorize(Roles = "ADMIN")]
    [HttpGet("client/{clientId:long}")]
    public async Task<IActionResult> GetByClient(long clientId)
    {
        if (!await _context.Clients.AnyAsync(c => c.Id == clientId))
            return NotFound();

        return Ok(await LoadQuery(clientId).ToListAsync());
    }

    [Authorize]
    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id)
    {
        var userId = _jwt.GetUserId(User);
        var address = await LoadQuery(userId).FirstOrDefaultAsync(a => a.Id == id);
        if (address is null)
            return NotFound();

        return Ok(address);
    }

    [Authorize]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] AddressRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Street))
            return BadRequest(new { message = "L'adresse est obligatoire." });

        var userId = _jwt.GetUserId(User);
        var address = new Address
        {
            ClientId = userId,
            Label = string.IsNullOrWhiteSpace(request.Label) ? "Autre" : request.Label.Trim(),
            Street = request.Street.Trim(),
            CommuneId = request.CommuneId,
            Phone = request.Phone,
            IsDefault = request.IsDefault,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow,
        };

        if (address.IsDefault)
            await ClearDefaultAsync(userId);

        _context.Addresses.Add(address);
        await _context.SaveChangesAsync();

        return Ok(await ToResponseAsync(userId, address.Id));
    }

    [Authorize]
    [HttpPut("{id:long}")]
    public async Task<IActionResult> Update(long id, [FromBody] AddressRequest request)
    {
        var userId = _jwt.GetUserId(User);
        var address = await _context.Addresses.FirstOrDefaultAsync(a => a.Id == id && a.ClientId == userId);
        if (address is null)
            return NotFound();

        if (string.IsNullOrWhiteSpace(request.Street))
            return BadRequest(new { message = "L'adresse est obligatoire." });

        address.Label = string.IsNullOrWhiteSpace(request.Label) ? "Autre" : request.Label.Trim();
        address.Street = request.Street.Trim();
        address.CommuneId = request.CommuneId;
        address.Phone = request.Phone;
        address.UpdatedAt = DateTime.UtcNow;

        if (request.IsDefault && !address.IsDefault)
            await ClearDefaultAsync(userId);

        address.IsDefault = request.IsDefault;
        await _context.SaveChangesAsync();

        return Ok(await ToResponseAsync(userId, address.Id));
    }

    [Authorize]
    [HttpPut("{id:long}/default")]
    public async Task<IActionResult> SetDefault(long id)
    {
        var userId = _jwt.GetUserId(User);
        var address = await _context.Addresses.FirstOrDefaultAsync(a => a.Id == id && a.ClientId == userId);
        if (address is null)
            return NotFound();

        await ClearDefaultAsync(userId);
        address.IsDefault = true;
        address.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return Ok(await ToResponseAsync(userId, address.Id));
    }

    [Authorize]
    [HttpDelete("{id:long}")]
    public async Task<IActionResult> Delete(long id)
    {
        var userId = _jwt.GetUserId(User);
        var address = await _context.Addresses.FirstOrDefaultAsync(a => a.Id == id && a.ClientId == userId);
        if (address is null)
            return NotFound();

        var wasDefault = address.IsDefault;
        _context.Addresses.Remove(address);
        await _context.SaveChangesAsync();

        if (wasDefault)
        {
            var fallback = await _context.Addresses
                .Where(a => a.ClientId == userId)
                .OrderBy(a => a.CreatedAt)
                .FirstOrDefaultAsync();
            if (fallback is not null)
            {
                fallback.IsDefault = true;
                await _context.SaveChangesAsync();
            }
        }

        return NoContent();
    }

    private async Task ClearDefaultAsync(long clientId)
    {
        await _context.Addresses
            .Where(a => a.ClientId == clientId && a.IsDefault)
            .ExecuteUpdateAsync(s => s.SetProperty(a => a.IsDefault, false));
    }

    private async Task<AddressResponse?> ToResponseAsync(long clientId, long id) =>
        await LoadQuery(clientId).FirstOrDefaultAsync(a => a.Id == id);

    private IQueryable<AddressResponse> LoadQuery(long clientId) =>
        _context.Addresses
            .AsNoTracking()
            .Include(a => a.Commune).ThenInclude(c => c!.Willaya)
            .Where(a => a.ClientId == clientId)
            .OrderByDescending(a => a.IsDefault)
            .ThenByDescending(a => a.CreatedAt)
            .Select(a => new AddressResponse
            {
                Id = a.Id,
                ClientId = a.ClientId,
                Label = a.Label,
                Street = a.Street,
                CommuneId = a.CommuneId,
                Commune = a.Commune != null ? a.Commune.Name : null,
                Wilaya = a.Commune != null && a.Commune.Willaya != null ? a.Commune.Willaya.Name : null,
                Phone = a.Phone,
                IsDefault = a.IsDefault,
                CreatedAt = a.CreatedAt,
            });
}
