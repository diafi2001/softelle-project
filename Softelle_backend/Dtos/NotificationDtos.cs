namespace Softelle.Api.Dtos;

public class NotificationResponse
{
    public long Id { get; set; }
    public string Type { get; set; } = "";
    public string? Title { get; set; }
    public string? Message { get; set; }
    public bool Read { get; set; }
    public DateTime? CreatedAt { get; set; }
}
