using Lab.Model;
using Lab.Services;

namespace Lab.Endpoints;

public static class ArboretumEndpoints
{
    public static void MapArboretumEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/arboretum").WithTags("Arboretum");

        // --- Fish Endpoints ---
        group.MapGet("/fish", async (ArboretumService service) => 
            await service.GetAllFishAsync());

        group.MapGet("/fish/{id:int}", async (int id, ArboretumService service) =>
            await service.GetFishByIdAsync(id) is { } fish ? Results.Ok(fish) : Results.NotFound());

        group.MapPost("/fish", async (FishSpecies fish, ArboretumService service) =>
        {
            var created = await service.CreateFishAsync(fish);

            return Results.Created($"/api/arboretum/fish/{created.SpeciesID}", created);
        });
    }
}