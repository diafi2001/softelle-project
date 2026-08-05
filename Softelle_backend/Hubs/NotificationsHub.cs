using Microsoft.AspNetCore.SignalR;

namespace Softelle.Api.Hubs;

public class NotificationsHub : Hub
{
    public override async Task OnConnectedAsync()
    {
        var role = Context.User?.FindFirst("role")?.Value;
        if (role != "ADMIN")
        {
            Context.Abort();
            return;
        }

        await base.OnConnectedAsync();
    }
}
