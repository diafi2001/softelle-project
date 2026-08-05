namespace Softelle.Api.Dtos;

public class RegisterRequest
{
    public string FirstName { get; set; } = "";
    public string? LastName { get; set; }
    public string Email { get; set; } = "";
    public string Password { get; set; } = "";
    public string? Phone { get; set; }
}

public class UpdateProfileRequest
{
    public string? FirstName { get; set; }
    public string? LastName { get; set; }
    public string? Phone { get; set; }
}

public class LoginRequest
{
    public string Email { get; set; } = "";
    public string Password { get; set; } = "";
}

public class AuthUserResponse
{
    public long Id { get; set; }
    public string? FirstName { get; set; }
    public string? LastName { get; set; }
    public string? Name { get; set; }
    public string Email { get; set; } = "";
    public string? Phone { get; set; }
    public string? Role { get; set; }
    public string? AdminRole { get; set; }
    public bool HasAccount { get; set; }
    public DateTime? CreatedAt { get; set; }
    public List<AccountOrderResponse> Orders { get; set; } = new();
}

public class AccountOrderResponse
{
    public string OrderNumber { get; set; } = "";
    public int ItemCount { get; set; }
    public decimal Total { get; set; }
    public DateTime? Date { get; set; }
    public string? DeliveryLabel { get; set; }
}

public class AuthResponse
{
    public string Token { get; set; } = "";
    public DateTime ExpiresAt { get; set; }
    public AuthUserResponse User { get; set; } = new();
}
