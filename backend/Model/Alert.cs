using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace Arboretum.Backend.Model;


// Maps to the "Alerts" table in the database.
public class Alert
{
    // Primary var for the table.
    [Key] 
    public int AlertID { get; set; }
    
    // Foreign Key connecting this alert to the specific data reading that triggered it.
    public int IndicatorID { get; set; }

    [ForeignKey("IndicatorID")]
    public AnalyticsIndicator? AnalyticsIndicator { get; set; }

    // Details about the alert thresholds and messages.
    public float MinValue { get; set; }
    public float MaxValue { get; set; }
    [MaxLength(255)] 
    public string WarningMessage { get; set; } = string.Empty;
    [MaxLength(7)] 
    public string ColorCode { get; set; } = string.Empty;
}