using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SixLabors.ImageSharp;
using SixLabors.ImageSharp.Formats.Webp;
using SixLabors.ImageSharp.Processing;

namespace Softelle.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "ADMIN")]
public class UploadsController : ControllerBase
{
    private static readonly string[] AllowedExtensions = { ".jpg", ".jpeg", ".png", ".webp" };
    private static readonly string[] AllowedMimeTypes = { "image/jpeg", "image/png", "image/webp" };
    private const long MaxSizeBytes = 8 * 1024 * 1024;
    private const int FullMaxWidth = 1200;
    private const int ThumbWidth = 320;

    private readonly IWebHostEnvironment _env;

    public UploadsController(IWebHostEnvironment env)
    {
        _env = env;
    }

    [HttpPost("product")]
    [RequestSizeLimit(MaxSizeBytes)]
    public async Task<IActionResult> UploadProductImage(IFormFile file)
    {
        if (file is null || file.Length == 0)
            return BadRequest(new { message = "Fichier vide." });

        if (file.Length > MaxSizeBytes)
            return BadRequest(new { message = "Fichier trop volumineux (8 Mo maximum)." });

        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!AllowedExtensions.Contains(extension))
            return BadRequest(new { message = "Format non supporté (JPG, PNG ou WebP uniquement)." });

        if (!AllowedMimeTypes.Contains(file.ContentType))
            return BadRequest(new { message = "Type MIME non supporté." });

        Image image;
        try
        {
            using var input = file.OpenReadStream();
            image = await Image.LoadAsync(input);
        }
        catch
        {
            return BadRequest(new { message = "Image invalide ou corrompue." });
        }

        var folder = Path.Combine(
            _env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot"),
            "uploads", "products",
            DateTime.UtcNow.ToString("yyyy"),
            DateTime.UtcNow.ToString("MM"));
        Directory.CreateDirectory(folder);

        var fileName = $"{Guid.NewGuid():N}";
        var urlBase = $"/uploads/products/{DateTime.UtcNow:yyyy}/{DateTime.UtcNow:MM}/{fileName}";
        var fullPath = Path.Combine(folder, $"{fileName}.webp");
        var thumbPath = Path.Combine(folder, $"{fileName}-thumb.webp");

        int width;
        int height;
        using (image)
        {
            width = image.Width;
            height = image.Height;
            if (image.Width > FullMaxWidth)
            {
                var ratio = (double)FullMaxWidth / image.Width;
                image.Mutate(x => x.Resize(FullMaxWidth, Math.Max(1, (int)Math.Round(image.Height * ratio))));
            }

            await image.SaveAsWebpAsync(fullPath, new WebpEncoder { Quality = 80 });

            var thumbRatio = (double)ThumbWidth / image.Width;
            using var thumb = image.Clone(x => x.Resize(
                ThumbWidth,
                Math.Max(1, (int)Math.Round(image.Height * thumbRatio))));
            await thumb.SaveAsWebpAsync(thumbPath, new WebpEncoder { Quality = 72 });
        }

        return Ok(new
        {
            url = $"{urlBase}.webp",
            thumb = $"{urlBase}-thumb.webp",
            width,
            height,
        });
    }
}
