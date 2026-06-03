using Arboretum.Backend.Model;
using Microsoft.EntityFrameworkCore;

namespace Arboretum.Backend.Services;

public class ArboretumService
{
    private readonly ArboretumDbContext _db;
    private readonly AiValidationService _aiService;

    public ArboretumService(ArboretumDbContext db, AiValidationService aiService)
    {
        _db = db;
        _aiService = aiService;
    }

    // --- Fish Species ---
    public async Task<List<FishSpecies>> GetAllFishAsync()
        => await _db.FishSpecies.Where(f => f.ValidationStatus == "active").ToListAsync();

    public async Task<List<FishSpecies>> GetFlaggedFishAsync()
        => await _db.FishSpecies
            .Where(f => f.ValidationStatus == "pending" || f.ValidationStatus == "flagged")
            .ToListAsync();

    public async Task<FishSpecies?> ValidateFishAsync(int id)
    {
        var fish = await _db.FishSpecies.FindAsync(id);
        if (fish == null) return null;

        fish.ValidationStatus = "active";
        fish.AiFlagReason = null;
        await _db.SaveChangesAsync();
        return fish;
    }

    public async Task<FishSpecies?> GetFishByIdAsync(int id) => await _db.FishSpecies.FindAsync(id);

    public async Task<FishSpecies> CreateFishAsync(FishSpecies newFish)
    {
        newFish.ValidationStatus = "pending";
        _db.FishSpecies.Add(newFish);
        await _db.SaveChangesAsync();

        var picturesPath = Path.Combine(Directory.GetCurrentDirectory(), "pictures");
        _ = Task.Run(async () => await _aiService.ValidateAsync(newFish.SpeciesID, picturesPath));

        return newFish;
    }

    public async Task<FishSpecies?> UpdateFishAsync(int id, FishSpecies updatedFish)
    {
        var fish = await _db.FishSpecies.FindAsync(id);
        if (fish == null) return null;

        fish.CommonName = updatedFish.CommonName;
        fish.ScientificName = updatedFish.ScientificName;
        fish.Description = updatedFish.Description;
        fish.HabitatType = updatedFish.HabitatType;
        fish.TypeID = updatedFish.TypeID;
        fish.ImageFileName = updatedFish.ImageFileName;

        await _db.SaveChangesAsync();
        return fish;
    }

    public async Task<bool> DeleteFishAsync(int id)
    {
        var fish = await _db.FishSpecies.FindAsync(id);
        if (fish == null) return false;

        _db.FishSpecies.Remove(fish);
        await _db.SaveChangesAsync();
        return true;
    }

    // --- Tree Species ---
    public async Task<List<TreeSpecies>> GetAllTreesAsync()
        => await _db.TreeSpecies.ToListAsync();

    public async Task<TreeSpecies?> GetTreeByIdAsync(int id)
        => await _db.TreeSpecies.FindAsync(id);

    public async Task<TreeSpecies> CreateTreeAsync(TreeSpecies newTree)
    {
        _db.TreeSpecies.Add(newTree);
        await _db.SaveChangesAsync();
        return newTree;
    }

    public async Task<TreeSpecies?> UpdateTreeAsync(int id, TreeSpecies updatedTree)
    {
        var tree = await _db.TreeSpecies.FindAsync(id);
        if (tree == null) return null;

        tree.CommonName = updatedTree.CommonName;
        tree.ScientificName = updatedTree.ScientificName;
        tree.HabitatType = updatedTree.HabitatType;
        tree.Description = updatedTree.Description;

        await _db.SaveChangesAsync();
        return tree;
    }

    public async Task<bool> DeleteTreeAsync(int id)
    {
        var tree = await _db.TreeSpecies.FindAsync(id);
        if (tree == null) return false;

        _db.TreeSpecies.Remove(tree);
        await _db.SaveChangesAsync();
        return true;
    }

    // --- Landscape Elements ---
    public async Task<List<LandscapeElement>> GetAllElementsAsync()
        => await _db.LandscapeElements.ToListAsync();

    public async Task<LandscapeElement?> GetElementByIdAsync(int id)
        => await _db.LandscapeElements.FindAsync(id);

    public async Task<LandscapeElement> CreateElementAsync(LandscapeElement newElement)
    {
        _db.LandscapeElements.Add(newElement);
        await _db.SaveChangesAsync();
        return newElement;
    }

    public async Task<LandscapeElement?> UpdateElementAsync(int id, LandscapeElement updatedElement)
    {
        var element = await _db.LandscapeElements.FindAsync(id);
        if (element == null) return null;

        element.ElementName = updatedElement.ElementName;
        element.Latitude = updatedElement.Latitude;
        element.Longitude = updatedElement.Longitude;
        element.QRCodeToken = updatedElement.QRCodeToken;

        await _db.SaveChangesAsync();
        return element;
    }

    public async Task<bool> DeleteElementAsync(int id)
    {
        var element = await _db.LandscapeElements.FindAsync(id);
        if (element == null) return false;

        _db.LandscapeElements.Remove(element);
        await _db.SaveChangesAsync();
        return true;
    }
}
