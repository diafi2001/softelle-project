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
public class VisitsController : ControllerBase
{
    private readonly SoftelleContext _context;

    public VisitsController(SoftelleContext context)
    {
        _context = context;
    }

    [EnableRateLimiting("write")]
    [HttpPost("track")]
    [AllowAnonymous]
    public async Task<IActionResult> Track()
    {
        var today = DateTime.UtcNow.Date;
        var visit = await _context.Visits.FirstOrDefaultAsync(v => v.Date == today);
        if (visit is null)
        {
            _context.Visits.Add(new Visit { Date = today, Count = 1 });
        }
        else
        {
            visit.Count++;
        }
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpGet]
    [Authorize(Roles = "ADMIN")]
    public async Task<IActionResult> GetVisits([FromQuery] int days = 365)
    {
        var since = DateTime.UtcNow.Date.AddDays(-Math.Max(1, days) + 1);
        var visits = await _context.Visits
            .AsNoTracking()
            .Where(v => v.Date >= since)
            .OrderBy(v => v.Date)
            .ToListAsync();
        return Ok(visits.Select(v => new VisitDto { Date = v.Date, Count = v.Count }));
    }
}
