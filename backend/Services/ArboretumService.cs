using Lab.Model;
using Microsoft.EntityFrameworkCore;

namespace Lab.Services;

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
}