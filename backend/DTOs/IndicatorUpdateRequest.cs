namespace Arboretum.Backend.DTOs
{
    public record IndicatorUpdateRequest(
        float? AirTemperatureValue = null,
        float? WaterTemperatureValue = null,
        float? PHValue = null,
        float? TurbidityValue = null,
        float? AirQualityValue = null,
        float? LightValue = null,
        float? HumidityValue = null,
        float? WaterLevelValue = null
    );
}
