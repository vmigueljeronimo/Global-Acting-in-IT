using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;

namespace Lab.Model;

// A bridge (or mapping) table that connects a species to a physical landscape element.
// [Keyless] tells Entity Framework that this table does not have a unique Primary Key.
[Keyless]
public class SpeciesLocation
{
    // Foreign Key pointing to a Fish or Tree species.
    public int SpeciesID { get; set; }
    
    // Foreign Key pointing to a Landscape Element.
    public int ElementID { get; set; }
}