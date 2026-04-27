using Arboretum.Backend.Model;
using Microsoft.EntityFrameworkCore;

namespace Arboretum.Backend.Services;

public class EngagementService
{
    private readonly ArboretumDbContext _db;
    public EngagementService(ArboretumDbContext db)
    {
        _db = db;
    }

    // --- Interaction Logic ---
    public async Task<List<Interaction>> GetAllInteractionsAsync() 
        => await _db.Interactions.ToListAsync();

    public async Task<Interaction> CreateInteractionAsync(Interaction newInteraction)
    {
        // Set the timestamp to "Now" if it wasn't provided
        if (newInteraction.Timestamp == default) 
            newInteraction.Timestamp = DateTime.UtcNow;

        _db.Interactions.Add(newInteraction);
        await _db.SaveChangesAsync();
        return newInteraction;
    }
}