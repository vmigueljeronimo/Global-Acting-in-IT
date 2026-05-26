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
        => await _db.IotSensors.Include(s => s.LandscapeElement).Include(s => s.AnalyticsIndicator).ToListAsync();

    public async Task<IotSensor?> GetSensorByIdAsync(int id)
        => await _db.IotSensors.Include(s => s.LandscapeElement).Include(s => s.AnalyticsIndicator).FirstOrDefaultAsync(s => s.SensorID == id);

    public async Task<IotSensor> RegisterSensorAsync(IotSensor newSensor)
    {
        _db.IotSensors.Add(newSensor);
        await _db.SaveChangesAsync();
        return newSensor;
    }

    // ---AnalyticsIndicator Logic---
    public async Task<List<AnalyticsIndicator>> GetAllIndicatorsAsync(int? days = null)
    {
        var query = _db.AnalyticsIndicators.AsQueryable();

        if (days.HasValue && days.Value > 0)
        {
            var cutoff = DateTime.UtcNow.AddDays(-days.Value);
            query = query.Where(a => a.Timestamp >= cutoff);
        }

        return await query
            .Include(a => a.IotSensors)
            .OrderByDescending(a => a.Timestamp)
            .ToListAsync();
    }

    public async Task<AnalyticsIndicator?> GetIndicatorByIdAsync(int id)
    {
        return await _db.AnalyticsIndicators
            .Include(a => a.IotSensors)
            .FirstOrDefaultAsync(a => a.IndicatorID == id);
    }

    public async Task<List<AnalyticsIndicator>> GetSensorReadingsAsync(int sensorId)
    {
        return await _db.AnalyticsIndicators
            .Where(a => a.IotSensors.Any(s => s.SensorID == sensorId))
            .OrderByDescending(a => a.Timestamp)
            .Take(50)
            .ToListAsync();
    }

    public async Task<List<AnalyticsIndicator>> GetIndicatorsByElementIdAsync(int elementId, int? days = null)
    {
        var query = _db.AnalyticsIndicators
            .Where(a => a.ElementID == elementId);

        if (days.HasValue && days.Value > 0)
        {
            var cutoff = DateTime.UtcNow.AddDays(-days.Value);
            query = query.Where(a => a.Timestamp >= cutoff);
        }

        return await query
            .OrderByDescending(a => a.Timestamp)
            .Take(days.HasValue ? 1000 : 100) // Increase limit for larger timeframes
            .ToListAsync();
    }

    public async Task<AnalyticsIndicator> RecordReadingAsync(AnalyticsIndicator reading)
    {
        if (reading.Timestamp == default)
            reading.Timestamp = DateTime.UtcNow;

        _db.AnalyticsIndicators.Add(reading);
        await _db.SaveChangesAsync();

        // Hybrid Logic: Update all sensors at this location to point to this LATEST reading
        if (reading.ElementID.HasValue)
        {
            var sensors = await _db.IotSensors
                .Where(s => s.ElementID == reading.ElementID.Value)
                .ToListAsync();

            foreach (var sensor in sensors)
            {
                sensor.IndicatorID = reading.IndicatorID;
                sensor.Status = "Active";
            }

            await _db.SaveChangesAsync();
        }

        return reading;
    }

    public async Task<AnalyticsIndicator?> UpdateIndicatorAsync(int id, float? airTemperature, float? waterTemperature, float? ph, float? turbidity, float? airQuality, float? light, float? humidity, float? waterLevel)
    {
        var indicator = await _db.AnalyticsIndicators.FindAsync(id);
        if (indicator == null) return null;

        if (airTemperature.HasValue) indicator.AirTemperatureValue = airTemperature.Value;
        if (waterTemperature.HasValue) indicator.WaterTemperatureValue = waterTemperature.Value;
        if (ph.HasValue) indicator.PHValue = ph.Value;
        if (turbidity.HasValue) indicator.TurbidityValue = turbidity.Value;
        if (airQuality.HasValue) indicator.AirQualityValue = airQuality.Value;
        if (light.HasValue) indicator.LightValue = light.Value;
        if (humidity.HasValue) indicator.HumidityValue = humidity.Value;
        if (waterLevel.HasValue) indicator.WaterLevelValue = waterLevel.Value;

        indicator.Timestamp = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return indicator;
    }

    // Get all alerts with the related indicator data included
    public async Task<List<Alert>> GetAllAlertsAsync()
    {
        return await _db.Alerts
            .Include(a => a.AnalyticsIndicator)
            .OrderByDescending(a => a.AlertID) // Newest alerts first
            .ToListAsync();
    }

    public async Task<bool> DeleteIndicatorAsync(int id)
    {
        var indicator = await _db.AnalyticsIndicators
            .Include(a => a.IotSensors)
            .FirstOrDefaultAsync(a => a.IndicatorID == id);
        if (indicator == null) return false;

        foreach (var sensor in indicator.IotSensors)
            sensor.IndicatorID = null;

        _db.AnalyticsIndicators.Remove(indicator);
        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<Alert> CreateAlertAsync(Alert newAlert)
    {
        _db.Alerts.Add(newAlert);
        await _db.SaveChangesAsync();
        return newAlert;
    }
}
