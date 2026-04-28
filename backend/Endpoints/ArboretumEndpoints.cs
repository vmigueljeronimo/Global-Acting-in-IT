using Arboretum.Backend.Model;
using Arboretum.Backend.Services;

namespace Arboretum.Backend.Endpoints;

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

        group.MapPut("/fish/{id:int}", async (int id, FishSpecies updatedFish, ArboretumService service) =>
        {
            var fish = await service.UpdateFishAsync(id, updatedFish);
            return fish is not null ? Results.Ok(fish) : Results.NotFound();
        });

        // --- Tree Endpoints ---
        group.MapGet("/trees", async (ArboretumService service) => 
            await service.GetAllTreesAsync());

        group.MapGet("/trees/{id:int}", async (int id, ArboretumService service) =>
            await service.GetTreeByIdAsync(id) is { } tree ? Results.Ok(tree) : Results.NotFound());

        group.MapPost("/trees", async (TreeSpecies tree, ArboretumService service) =>
        {
            var created = await service.CreateTreeAsync(tree);

            return Results.Created($"/api/arboretum/trees/{created.SpeciesID}", created);
        });

        // --- Landscape Element Endpoints ---
        group.MapGet("/elements", async (ArboretumService service) => 
            await service.GetAllElementsAsync());

        group.MapGet("/elements/{id:int}", async (int id, ArboretumService service) =>
            await service.GetElementByIdAsync(id) is { } element ? Results.Ok(element) : Results.NotFound());

        group.MapPost("/elements", async (LandscapeElement element, ArboretumService service) =>
        {
            var created = await service.CreateElementAsync(element);
            return Results.Created($"/api/arboretum/elements/{created.ElementID}", created);
        });
    }
}