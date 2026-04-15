using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;

namespace Lab.Model;


// Maps to the "Alerts" table in the database.
public class Alert
{
    // Primary var for the table.
    [Key] public int AlertID { get; set; }
    
    // Foreign Key connecting this alert to the specific data reading that triggered it.
    [MaxLength(50)] public string IndicatorID { get; set; } = string.Empty;

    // Details about the alert thresholds and messages.
    [MaxLength(50)] public string MinValue { get; set; } = string.Empty;
    [MaxLength(50)] public string MaxValue { get; set; } = string.Empty;
    [MaxLength(50)] public string WarningMessage { get; set; } = string.Empty;
    [MaxLength(50)] public string ColorCode { get; set; } = string.Empty;
}