using Arboretum.Backend.Model;
using Arboretum.Backend.Services;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Arboretum.Backend.Tests;

public class MonitoringServiceTests : IDisposable
{
    private readonly ArboretumDbContext _db;
    private readonly MonitoringService _monitoringService;

    public MonitoringServiceTests()
    {
        var options = new DbContextOptionsBuilder<ArboretumDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;

        _db = new ArboretumDbContext(options);
        _monitoringService = new MonitoringService(_db);
    }

    public void Dispose()
    {
        _db.Database.EnsureDeleted();
        _db.Dispose();
    }

    [Fact]
    public async Task UpdateIndicatorAsync_UpdatesSpecifiedValues()
    {
        // Arrange
        var indicator = new AnalyticsIndicator
        {
            AirTemperatureValue = 20.0f,
            WaterTemperatureValue = 18.0f,
            PHValue = 7.0f,
            KPICategory = "Test Category",
            Timestamp = DateTime.UtcNow.AddHours(-1)
        };
        _db.AnalyticsIndicators.Add(indicator);
        await _db.SaveChangesAsync();

        var originalTimestamp = indicator.Timestamp;

        // Act
        var result = await _monitoringService.UpdateIndicatorAsync(
            indicator.IndicatorID,
            airTemperature: 25.5f,
            waterTemperature: 22.0f,
            ph: 6.5f,
            turbidity: null,
            airQuality: null,
            light: null,
            humidity: null,
            waterLevel: 1.8f
        );

        // Assert
        Assert.NotNull(result);
        Assert.Equal(25.5f, result.AirTemperatureValue);
        Assert.Equal(22.0f, result.WaterTemperatureValue);
        Assert.Equal(6.5f, result.PHValue);
        Assert.Equal(1.8f, result.WaterLevelValue);
        Assert.NotEqual(originalTimestamp, result.Timestamp);

        var dbIndicator = await _db.AnalyticsIndicators.FindAsync(indicator.IndicatorID);
        Assert.Equal(25.5f, dbIndicator!.AirTemperatureValue);
        Assert.Equal(22.0f, dbIndicator.WaterTemperatureValue);
        Assert.Equal(6.5f, dbIndicator.PHValue);
    }

    [Fact]
    public async Task UpdateIndicatorAsync_NonExistentId_ReturnsNull()
    {
        // Act
        var result = await _monitoringService.UpdateIndicatorAsync(
            999,
            airTemperature: 25.5f,
            waterTemperature: 22.0f,
            ph: 6.5f,
            turbidity: null,
            airQuality: null,
            light: null,
            humidity: null,
            waterLevel: null
        );

        // Assert
        Assert.Null(result);
    }
}
