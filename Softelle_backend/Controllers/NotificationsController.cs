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
public class NotificationsController : ControllerBase
{
    private readonly SoftelleContext _context;

    public NotificationsController(SoftelleContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int limit = 50, [FromQuery] bool unreadOnly = false)
    {
        IQueryable<Notification> query = _context.Notifications.AsNoTracking().Include(n => n.TypeNotification);
        if (unreadOnly)
            query = query.Where(n => !n.Read);

        var notifications = await query
            .OrderByDescending(n => n.CreatedAt)
            .ThenByDescending(n => n.Id)
            .Take(Math.Clamp(limit, 1, 200))
            .Select(n => new NotificationResponse
            {
                Id = n.Id,
                Type = n.TypeNotification == null ? "system" : n.TypeNotification!.Name ?? "system",
                Title = n.Title,
                Message = n.Message,
                Read = n.Read,
                CreatedAt = n.CreatedAt,
            })
            .ToListAsync();

        return Ok(notifications);
    }

    [HttpGet("unread-count")]
    public async Task<IActionResult> UnreadCount()
    {
        var count = await _context.Notifications.CountAsync(n => !n.Read);
        return Ok(new { count });
    }

    [HttpPut("{id:long}/read")]
    public async Task<IActionResult> MarkRead(long id)
    {
        var notification = await _context.Notifications.FindAsync(id);
        if (notification is null)
            return NotFound();

        if (!notification.Read)
        {
            notification.Read = true;
            await _context.SaveChangesAsync();
        }

        return NoContent();
    }

    [HttpPut("read-all")]
    public async Task<IActionResult> MarkAllRead()
    {
        await _context.Notifications
            .Where(n => !n.Read)
            .ExecuteUpdateAsync(s => s.SetProperty(n => n.Read, true));

        return NoContent();
    }

    [HttpDelete("{id:long}")]
    public async Task<IActionResult> Delete(long id)
    {
        var notification = await _context.Notifications.FindAsync(id);
        if (notification is null)
            return NotFound();

        _context.Notifications.Remove(notification);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}
