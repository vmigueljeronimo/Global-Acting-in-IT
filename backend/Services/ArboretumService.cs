using Arboretum.Backend.Model;
using Microsoft.EntityFrameworkCore;

namespace Arboretum.Backend.Services;

public class ArboretumService
{
    private readonly ArboretumDbContext _db;

    public ArboretumService(ArboretumDbContext db)
    {
        _db = db;
    }

    // --- Fish Species ---
    public async Task<List<FishSpecies>> GetAllFishAsync() => await _db.FishSpecies.ToListAsync();
    public async Task<FishSpecies?> GetFishByIdAsync(int id) => await _db.FishSpecies.FindAsync(id);
    public async Task<FishSpecies> CreateFishAsync(FishSpecies newFish)
    {
        _db.FishSpecies.Add(newFish);
        await _db.SaveChangesAsync();
        return newFish;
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
}