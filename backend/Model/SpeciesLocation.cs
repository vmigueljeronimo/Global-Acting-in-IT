using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;

namespace Lab.Model;

// A bridge (or mapping) table that connects a species to a physical landscape element.
// [Keyless] tells Entity Framework that this table does not have a unique Primary Key.
[Keyless]
public class SpeciesLocation
{
    // Foreign Key pointing to a Fish or Tree species.
    [MaxLength(50)] public string SpeciesID { get; set; } = string.Empty;
    
    // Foreign Key pointing to a Landscape Element.
    [MaxLength(50)] public string ElementID { get; set; } = string.Empty;
}