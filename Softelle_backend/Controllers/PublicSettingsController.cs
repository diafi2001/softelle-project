using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Softelle.Api.Data;
using Softelle.Api.Data.Entities;

namespace Softelle.Api.Controllers;

[ApiController]
[Route("api/settings/public")]
public class PublicSettingsController : ControllerBase
{
    private readonly SoftelleContext _context;

    public PublicSettingsController(SoftelleContext context)
    {
        _context = context;
    }

    [EnableRateLimiting("read")]
    [HttpGet]
    public async Task<IActionResult> Get()
    {
        var rows = await _context.Settings.AsNoTracking().ToListAsync();

        var store = JsonObjectOf(rows, "store");
        var shipping = JsonObjectOf(rows, "shipping");

        return Ok(new
        {
            store = new
            {
                name = Str(store, "name", "Softelle"),
                tagline = Str(store, "tagline", "Luxury sleepwear, satin robes & loungewear"),
                email = Str(store, "email", "hello@softelle.com"),
                phone = Str(store, "phone", "0550 12 34 56"),
                currency = Str(store, "currency", "USD"),
            },
            shipping = new
            {
                freeThreshold = Int(shipping, "freeThreshold", 75),
                dispatchHours = Int(shipping, "dispatchHours", 24),
                homeDays = Str(shipping, "homeDays", "3–5"),
                communeDays = Str(shipping, "communeDays", "2–4"),
                nationalCoverage = Bool(shipping, "nationalCoverage", true),
                defaultHomeFee = Int(shipping, "defaultHomeFee", 6),
                defaultCommuneFee = Int(shipping, "defaultCommuneFee", 3),
                wilayas = shipping["wilayas"] is JsonArray wilayas ? wilayas : new JsonArray(),
            },
        });
    }

    private static JsonObject JsonObjectOf(List<Setting> rows, string key)
    {
        var row = rows.FirstOrDefault(r => r.Key == key);
        if (row?.Value is null)
            return new JsonObject();
        try
        {
            return JsonNode.Parse(row.Value) as JsonObject ?? new JsonObject();
        }
        catch
        {
            return new JsonObject();
        }
    }

    private static string Str(JsonObject obj, string key, string fallback)
    {
        if (obj.TryGetPropertyValue(key, out var node) && node is JsonValue value &&
            value.TryGetValue<string>(out var result) && !string.IsNullOrWhiteSpace(result))
            return result;
        return fallback;
    }

    private static int Int(JsonObject obj, string key, int fallback)
    {
        if (obj.TryGetPropertyValue(key, out var node) && node is JsonValue value &&
            value.TryGetValue<int>(out var result))
            return result;
        return fallback;
    }

    private static bool Bool(JsonObject obj, string key, bool fallback)
    {
        if (obj.TryGetPropertyValue(key, out var node) && node is JsonValue value &&
            value.TryGetValue<bool>(out var result))
            return result;
        return fallback;
    }
}
