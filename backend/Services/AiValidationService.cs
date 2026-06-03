using Anthropic;
using Anthropic.Models.Messages;
using Arboretum.Backend.Model;
using Microsoft.Extensions.DependencyInjection;

namespace Arboretum.Backend.Services;

public class AiValidationService
{
    private readonly AnthropicClient _client = new();
    private readonly IServiceScopeFactory _scopeFactory;

    public AiValidationService(IServiceScopeFactory scopeFactory)
    {
        _scopeFactory = scopeFactory;
    }

    public async Task ValidateAsync(int fishId, string picturesDir)
    {
        using var scope = _scopeFactory.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ArboretumDbContext>();

        var fish = await db.FishSpecies.FindAsync(fishId);
        if (fish == null) return;

        if (string.IsNullOrEmpty(fish.ImageFileName))
        {
            fish.ValidationStatus = "active";
            await db.SaveChangesAsync();
            return;
        }

        var imagePath = Path.Combine(picturesDir, fish.ImageFileName);
        if (!File.Exists(imagePath))
        {
            fish.ValidationStatus = "active";
            await db.SaveChangesAsync();
            return;
        }

        var bytes = await File.ReadAllBytesAsync(imagePath);
        var base64 = Convert.ToBase64String(bytes);
        var ext = Path.GetExtension(fish.ImageFileName).ToLowerInvariant();
        var mediaType = ext switch
        {
            ".png"  => Base64ImageSource.MediaType.ImagePng,
            ".gif"  => Base64ImageSource.MediaType.ImageGif,
            ".webp" => Base64ImageSource.MediaType.ImageWebP,
            _       => Base64ImageSource.MediaType.ImageJpeg,
        };

        try
        {
            var response = await _client.Messages.CreateAsync(new MessageCreateParams
            {
                Model = "claude-opus-4-7",
                MaxTokens = 1024,
                Thinking = new ThinkingConfigAdaptive(),
                Messages =
                [
                    new MessageParam
                    {
                        Role = Role.User,
                        Content = new List<ContentBlockParam>
                        {
                            new ImageBlockParam
                            {
                                Source = new Base64ImageSource
                                {
                                    Data = base64,
                                    MediaType = mediaType,
                                },
                            },
                            new TextBlockParam
                            {
                                Text = $"Does this image show a {fish.CommonName}? Answer YES or NO with a one-sentence reason.",
                            },
                        },
                    },
                ],
            });

            var text = response.Content
                .OfType<TextBlock>()
                .FirstOrDefault()?.Text ?? "";

            if (text.TrimStart().StartsWith("YES", StringComparison.OrdinalIgnoreCase))
            {
                fish.ValidationStatus = "active";
            }
            else
            {
                fish.ValidationStatus = "flagged";
                fish.AiFlagReason = text.Trim();
            }
        }
        catch
        {
            // Fail open: if AI is unavailable, publish the fish rather than block it
            fish.ValidationStatus = "active";
        }

        await db.SaveChangesAsync();
    }
}
