using Arboretum.Backend.Model;
using Arboretum.Backend.Services;

namespace Arboretum.Backend.Endpoints;

public static class EngagementEndpoints
{
    public static void MapEngagementEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/engagement").WithTags("Engagement");

        // Log a new interaction (Visitor scans a QR code)
        group.MapPost("/interactions", async (Interaction interaction, EngagementService service) =>
        {
            var created = await service.CreateInteractionAsync(interaction);
            return Results.Created($"/api/engagement/interactions/{created.InteractionID}", created);
        });

        // Get interaction history (For the Staff Dashboard stats)
        group.MapGet("/interactions", async (EngagementService service) =>
            await service.GetAllInteractionsAsync());
    }
}
