using Arboretum.Backend.Model;
using Arboretum.Backend.Services;

namespace Arboretum.Backend.Endpoints;

public static class MonitoringEndpoints
{
    public static void MapMonitoringEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/monitoring").WithTags("Monitoring");

        // Get all sensors (Dashboard view)
        group.MapGet("/sensors", async (MonitoringService service) => 
            await service.GetAllSensorsAsync());

        // Register a new hardware sensor
        group.MapPost("/sensors", async (IotSensor sensor, MonitoringService service) =>
        {
            var created = await service.RegisterSensorAsync(sensor);
            return Results.Created($"/api/monitoring/sensors/{created.SensorID}", created);
        });

        group.MapGet("/sensors/{sensorId:int}/readings", async (int sensorId, MonitoringService service) => 
            await service.GetSensorReadingsAsync(sensorId));

        group.MapPost("/readings", async (AnalyticsIndicator reading, MonitoringService service) =>
        {
            var created = await service.RecordReadingAsync(reading);
            return Results.Created($"/api/monitoring/readings/{created.IndicatorID}", created);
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