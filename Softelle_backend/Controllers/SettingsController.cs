using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Softelle.Api.Data;
using Softelle.Api.Data.Entities;

namespace Softelle.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SettingsController : ControllerBase
{
    private static readonly string[] KnownKeys =
    {
        "store", "shipping", "payments", "taxes", "notifications", "emailTemplates", "smsTemplates",
    };

    private readonly SoftelleContext _context;

    public SettingsController(SoftelleContext context)
    {
        _context = context;
    }

    [Authorize(Roles = "ADMIN")]
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var rows = await _context.Settings.AsNoTracking().ToListAsync();
        var sections = new Dictionary<string, JsonElement>();
        foreach (var row in rows)
        {
            if (string.IsNullOrWhiteSpace(row.Value))
                continue;
            using var doc = JsonDocument.Parse(row.Value);
            sections[row.Key] = doc.RootElement.Clone();
        }

        return Ok(sections);
    }

    [Authorize(Roles = "ADMIN")]
    [HttpPut("{key}")]
    public async Task<IActionResult> UpdateSection(string key, [FromBody] JsonElement value)
    {
        if (!KnownKeys.Contains(key))
            return BadRequest(new { message = $"Clé inconnue. Autorités : {string.Join(", ", KnownKeys)}." });

        await UpsertAsync(key, value.GetRawText());
        return NoContent();
    }

    [Authorize(Roles = "ADMIN")]
    [HttpPut]
    public async Task<IActionResult> UpdateAll([FromBody] JsonObject body)
    {
        foreach (var key in KnownKeys)
        {
            if (body.TryGetPropertyValue(key, out var value) && value is JsonObject obj)
            {
                await UpsertAsync(key, obj.ToJsonString());
            }
        }

        return NoContent();
    }

    private async Task UpsertAsync(string key, string json)
    {
        var setting = await _context.Settings.FirstOrDefaultAsync(s => s.Key == key);
        if (setting is null)
        {
            _context.Settings.Add(new Setting { Key = key, Value = json });
        }
        else
        {
            setting.Value = json;
        }

        await _context.SaveChangesAsync();
    }
}
