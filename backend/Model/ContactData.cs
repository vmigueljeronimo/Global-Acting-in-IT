//Contact data model
namespace Lab.Model;

// This class acts as a blueprint for a single entry in the address book.
// Maps to the "Contacts" table in the database.
class ContactData
{
    // Primary Key for the table. EF Core automatically assumes 'Id' is the Primary Key.
    public int Id { get; set; }
    
    // Initialized to string.Empty to avoid null reference exceptions.
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    
    // The '?' means this property is allowed to be null (optional field).
    public string? Phone { get; set; }
  
}
 