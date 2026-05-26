using Arboretum.Backend.Model;
using Arboretum.Backend.Services;
using Arboretum.Backend.DTOs;

namespace Arboretum.Backend.Endpoints;

public static class MonitoringEndpoints
{
    public static void MapMonitoringEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/monitoring").WithTags("Monitoring");

        // Get all sensors (Dashboard view)
        group.MapGet("/sensors", async (MonitoringService service) =>
            await service.GetAllSensorsAsync());

        // Get a specific sensor by ID
        group.MapGet("/sensors/{id:int}", async (int id, MonitoringService service) =>
            await service.GetSensorByIdAsync(id) is { } sensor ? Results.Ok(sensor) : Results.NotFound());

        // Register a new hardware sensor
        group.MapPost("/sensors", async (IotSensor sensor, MonitoringService service) =>
        {
            var created = await service.RegisterSensorAsync(sensor);
            return Results.Created($"/api/monitoring/sensors/{created.SensorID}", created);
        });

        group.MapGet("/sensors/{sensorId:int}/readings", async (int sensorId, MonitoringService service) =>
            await service.GetSensorReadingsAsync(sensorId));

        // Get all indicator groups
        group.MapGet("/indicators", async (int? days, MonitoringService service) =>
            await service.GetAllIndicatorsAsync(days));

        // Get indicators for a specific physical element (History)
        group.MapGet("/indicators/element/{elementId:int}", async (int elementId, int? days, MonitoringService service) =>
            await service.GetIndicatorsByElementIdAsync(elementId, days));

        // Get a specific indicator group
        group.MapGet("/indicators/{id:int}", async (int id, MonitoringService service) =>
            await service.GetIndicatorByIdAsync(id) is { } indicator ? Results.Ok(indicator) : Results.NotFound());

        // Post a new indicator group (replaces old /readings endpoint)
        group.MapPost("/indicators", async (AnalyticsIndicator indicator, MonitoringService service) =>
        {
            var created = await service.RecordReadingAsync(indicator);
            return Results.Created($"/api/monitoring/indicators/{created.IndicatorID}", created);
        });

        // Patch an existing indicator group values
        group.MapPatch("/indicators/{id:int}", async (int id, IndicatorUpdateRequest request, MonitoringService service) =>
        {
            var updated = await service.UpdateIndicatorAsync(
                id,
                request.AirTemperatureValue,
                request.WaterTemperatureValue,
                request.PHValue,
                request.TurbidityValue,
                request.AirQualityValue,
                request.LightValue,
                request.HumidityValue,
                request.WaterLevelValue
            );

            return updated is not null ? Results.Ok(updated) : Results.NotFound();
        });

        group.MapDelete("/indicators/{id:int}", async (int id, MonitoringService service) =>
        {
            var deleted = await service.DeleteIndicatorAsync(id);
            return deleted ? Results.NoContent() : Results.NotFound();
        });

        // Get all alerts
        group.MapGet("/alerts", async (MonitoringService service) =>
            await service.GetAllAlertsAsync());

        // Post a new alert (usually triggered by a background logic check)
        group.MapPost("/alerts", async (Alert alert, MonitoringService service) =>
        {
            var created = await service.CreateAlertAsync(alert);
            return Results.Created($"/api/monitoring/alerts/{created.AlertID}", created);
        });
    }
}
