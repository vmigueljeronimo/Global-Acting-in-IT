using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.IO;
using System;

namespace Arboretum.Backend.Endpoints;

public static class PictureEndpoints
{
    public static void MapPictureEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/pictures").WithTags("Pictures");

        var picturesPath = Path.Combine(Directory.GetCurrentDirectory(), "pictures");
        if (!Directory.Exists(picturesPath))
        {
            Directory.CreateDirectory(picturesPath);
        }

        group.MapPost("/", async (IFormFile file) =>
        {
            if (file == null || file.Length == 0)
                return Results.BadRequest("No file uploaded.");

            var fileName = Guid.NewGuid().ToString() + Path.GetExtension(file.FileName);
            var filePath = Path.Combine(picturesPath, fileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            return Results.Created($"/api/pictures/{fileName}", new { FileName = fileName });
        })
        .DisableAntiforgery();

        group.MapGet("/{fileName}", IResult (string fileName) =>
        {
            var filePath = Path.Combine(picturesPath, fileName);
            if (!System.IO.File.Exists(filePath))
                return Results.NotFound();

            var extension = Path.GetExtension(fileName).ToLowerInvariant();
            var contentType = extension switch
            {
                ".jpg" or ".jpeg" => "image/jpeg",
                ".png" => "image/png",
                ".gif" => "image/gif",
                ".webp" => "image/webp",
                ".svg" => "image/svg+xml",
                _ => "application/octet-stream"
            };

            return Results.File(filePath, contentType);
        });
    }
}
