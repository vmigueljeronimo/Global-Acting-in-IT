using System;
using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;

namespace Lab.Model;

// Represents a data reading (like temperature or soil moisture) taken by an IoT sensor.
// Maps to the "AnalyticsIndicators" table in the database.
public class AnalyticsIndicator
{
    // Primary Key for the table.
    [Key] public int IndicatorID { get; set; }
    
    // Foreign Key connecting this reading to the sensor that generated it.
    [MaxLength(50)] public string SensorID { get; set; } = string.Empty;

    // The actual recorded value and when it was taken.
    public float Value { get; set; }
    public DateTime Timestamp { get; set; }
    
    // The category of data (e.g., 'Temperature'). Limited to 50 characters.
    [MaxLength(50)] public string KPICategory { get; set; } = string.Empty;
}