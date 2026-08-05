using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using Softelle.Api.Data;
using Softelle.Api.Data.Entities;
using Softelle.Api.Dtos;
using Softelle.Api.Hubs;

namespace Softelle.Api.Services;

public class NotificationService
{
    private readonly SoftelleContext _context;
    private readonly IHubContext<NotificationsHub> _hub;

    public NotificationService(SoftelleContext context, IHubContext<NotificationsHub> hub)
    {
        _context = context;
        _hub = hub;
    }

    public async Task<NotificationResponse> CreateAsync(
        string typeName,
        string title,
        string message,
        long? productId = null,
        long? orderId = null,
        long? clientId = null,
        CancellationToken ct = default)
    {
        var type = await _context.TypeNotifications
            .FirstOrDefaultAsync(t => t.Name == typeName, ct);

        var notification = new Notification
        {
            TypeNotificationId = type?.Id,
            ProductId = productId,
            OrderId = orderId,
            ClientId = clientId,
            Title = title,
            Message = message,
            Read = false,
            CreatedAt = DateTime.UtcNow,
        };

        _context.Notifications.Add(notification);
        await _context.SaveChangesAsync(ct);

        var response = ToResponse(notification, type?.Name);
        await _hub.Clients.All.SendAsync("notificationReceived", response, ct);
        return response;
    }

    internal static NotificationResponse ToResponse(Notification n, string? typeName) =>
        new()
        {
            Id = n.Id,
            Type = typeName ?? "system",
            Title = n.Title,
            Message = n.Message,
            Read = n.Read,
            CreatedAt = n.CreatedAt,
        };
}
