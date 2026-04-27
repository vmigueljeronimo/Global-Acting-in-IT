using Arboretum.Backend.Model;
using Microsoft.EntityFrameworkCore;

namespace Arboretum.Backend.Services;

public class MonitoringService
{
    private readonly ArboretumDbContext _db;

    public MonitoringService(ArboretumDbContext db)
    {
        _db = db;
    }

    // --- IoT Sensor Logic ---
    public async Task<List<IotSensor>> GetAllSensorsAsync() 
        => await _db.IotSensors.Include(s => s.LandscapeElement).ToListAsync();

    public async Task<IotSensor?> GetSensorByIdAsync(int id) 
        => await _db.IotSensors.Include(s => s.LandscapeElement).FirstOrDefaultAsync(s => s.SensorID == id);

    public async Task<IotSensor> RegisterSensorAsync(IotSensor newSensor)
    {
        _db.IotSensors.Add(newSensor);
        await _db.SaveChangesAsync();
        return newSensor;
    }

    // ---AnalyticsIndicator Logic---
    public async Task<List<AnalyticsIndicator>> GetSensorReadingsAsync(int sensorId)
    {
        return await _db.AnalyticsIndicators
            .Where(a => a.SensorID == sensorId)
            .OrderByDescending(a => a.Timestamp)
            .Take(50)
            .ToListAsync();
    }

    public async Task<AnalyticsIndicator> RecordReadingAsync(AnalyticsIndicator reading)
    {
        if (reading.Timestamp == default) 
            reading.Timestamp = DateTime.UtcNow;

        _db.AnalyticsIndicators.Add(reading);
        await _db.SaveChangesAsync();
        return reading;
    }

    // Get all alerts with the related indicator data included
    public async Task<List<Alert>> GetAllAlertsAsync()
    {
        return await _db.Alerts
            .Include(a => a.AnalyticsIndicator)
            .OrderByDescending(a => a.AlertID) // Newest alerts first
            .ToListAsync();
    }

    public async Task<Alert> CreateAlertAsync(Alert newAlert)
    {
        _db.Alerts.Add(newAlert);
        await _db.SaveChangesAsync();
        return newAlert;
    }
}