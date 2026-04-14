using Npgsql;

var builder = WebApplication.CreateBuilder(args);

// Use a different default port if 5000 is already occupied.
builder.WebHost.UseUrls("http://localhost:5001");

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
        policy.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod());
});

var app = builder.Build();
app.UseCors();
app.MapGet("/", () => Results.Ok("Green Space API is running"));

string connectionString = builder.Configuration.GetConnectionString("Postgres") ??
    throw new InvalidOperationException("Connection string 'Postgres' is missing.");

app.MapGet("/api/landscape-elements", async () =>
{
    var list = new List<LandscapeElement>();
    await using var conn = new NpgsqlConnection(connectionString);
    await conn.OpenAsync();
    await using var cmd = new NpgsqlCommand(
        "SELECT element_id, element_name, latitude, longitude, qrcode_token FROM landscape_elements ORDER BY element_id",
        conn);
    await using var reader = await cmd.ExecuteReaderAsync();
    while (await reader.ReadAsync())
    {
        list.Add(new LandscapeElement(
            reader.GetString(0),
            reader.GetString(1),
            reader.GetString(2),
            reader.GetString(3),
            reader.GetString(4)
        ));
    }

    return Results.Ok(list);
});

app.MapGet("/api/species", async () =>
{
    var list = new List<Species>();
    await using var conn = new NpgsqlConnection(connectionString);
    await conn.OpenAsync();
    await using var cmd = new NpgsqlCommand(
        "SELECT species_id, common_name, scientific_name, description, habitat_type, type_id, species_type FROM species ORDER BY species_id",
        conn);
    await using var reader = await cmd.ExecuteReaderAsync();
    while (await reader.ReadAsync())
    {
        list.Add(new Species(
            reader.GetInt32(0),
            reader.GetString(1),
            reader.GetString(2),
            reader.GetString(3),
            reader.GetString(4),
            reader.GetString(5),
            reader.GetString(6)
        ));
    }

    return Results.Ok(list);
});

app.MapGet("/api/species-locations", async () =>
{
    var list = new List<SpeciesLocation>();
    await using var conn = new NpgsqlConnection(connectionString);
    await conn.OpenAsync();
    await using var cmd = new NpgsqlCommand(
        "SELECT location_id, species_id, element_id FROM species_location ORDER BY location_id",
        conn);
    await using var reader = await cmd.ExecuteReaderAsync();
    while (await reader.ReadAsync())
    {
        list.Add(new SpeciesLocation(
            reader.GetInt32(0),
            reader.GetInt32(1),
            reader.GetString(2)
        ));
    }

    return Results.Ok(list);
});

app.MapGet("/api/sensors", async () =>
{
    var list = new List<Sensor>();
    await using var conn = new NpgsqlConnection(connectionString);
    await conn.OpenAsync();
    await using var cmd = new NpgsqlCommand(
        "SELECT sensor_id, element_id, sensor_name, sensor_type, status FROM iot_sensor ORDER BY sensor_id",
        conn);
    await using var reader = await cmd.ExecuteReaderAsync();
    while (await reader.ReadAsync())
    {
        list.Add(new Sensor(
            reader.GetInt32(0),
            reader.GetString(1),
            reader.GetString(2),
            reader.GetString(3),
            reader.GetString(4)
        ));
    }

    return Results.Ok(list);
});

app.MapGet("/api/analytics", async () =>
{
    var list = new List<AnalyticsIndicator>();
    await using var conn = new NpgsqlConnection(connectionString);
    await conn.OpenAsync();
    await using var cmd = new NpgsqlCommand(
        "SELECT indicator_id, sensor_id, value, timestamp, kpi_category FROM analytics_indicator ORDER BY indicator_id",
        conn);
    await using var reader = await cmd.ExecuteReaderAsync();
    while (await reader.ReadAsync())
    {
        list.Add(new AnalyticsIndicator(
            reader.GetInt32(0),
            reader.GetInt32(1),
            reader.GetFloat(2),
            reader.GetDateTime(3),
            reader.GetString(4)
        ));
    }

    return Results.Ok(list);
});

app.MapGet("/api/alerts", async () =>
{
    var list = new List<Alert>();
    await using var conn = new NpgsqlConnection(connectionString);
    await conn.OpenAsync();
    await using var cmd = new NpgsqlCommand(
        "SELECT alert_id, indicator_id, min_value, max_value, warning_message, color_code FROM alert ORDER BY alert_id",
        conn);
    await using var reader = await cmd.ExecuteReaderAsync();
    while (await reader.ReadAsync())
    {
        list.Add(new Alert(
            reader.GetInt32(0),
            reader.GetInt32(1),
            reader.GetFloat(2),
            reader.GetFloat(3),
            reader.GetString(4),
            reader.GetString(5)
        ));
    }

    return Results.Ok(list);
});

app.MapGet("/api/users", async () =>
{
    var list = new List<User>();
    await using var conn = new NpgsqlConnection(connectionString);
    await conn.OpenAsync();
    await using var cmd = new NpgsqlCommand(
        "SELECT user_id, user_name, password, role FROM users ORDER BY user_id",
        conn);
    await using var reader = await cmd.ExecuteReaderAsync();
    while (await reader.ReadAsync())
    {
        list.Add(new User(
            reader.GetInt32(0),
            reader.GetString(1),
            reader.GetString(2),
            reader.GetString(3)
        ));
    }

    return Results.Ok(list);
});

app.MapGet("/api/interactions", async () =>
{
    var list = new List<Interaction>();
    await using var conn = new NpgsqlConnection(connectionString);
    await conn.OpenAsync();
    await using var cmd = new NpgsqlCommand(
        "SELECT interaction_id, event_timestamp, device_type, element_id FROM interaction ORDER BY interaction_id",
        conn);
    await using var reader = await cmd.ExecuteReaderAsync();
    while (await reader.ReadAsync())
    {
        list.Add(new Interaction(
            reader.GetInt32(0),
            reader.GetDateTime(1),
            reader.GetString(2),
            reader.GetString(3)
        ));
    }

    return Results.Ok(list);
});

app.MapPost("/api/interactions", async (CreateInteractionRequest request) =>
{
    await using var conn = new NpgsqlConnection(connectionString);
    await conn.OpenAsync();
    await using var cmd = new NpgsqlCommand(
        "INSERT INTO interaction (event_timestamp, device_type, element_id) VALUES (@timestamp, @deviceType, @elementId) RETURNING interaction_id",
        conn);
    cmd.Parameters.AddWithValue("@timestamp", request.EventTimestamp);
    cmd.Parameters.AddWithValue("@deviceType", request.DeviceType);
    cmd.Parameters.AddWithValue("@elementId", request.ElementID);

    var result = await cmd.ExecuteScalarAsync();
    var insertedId = result is int id ? id : 0;
    return Results.Created($"/api/interactions/{insertedId}", new { InteractionID = insertedId });
});

app.Run();

record LandscapeElement(string ElementID, string ElementName, string Latitude, string Longitude, string QRCodeToken);
record Species(int SpeciesID, string CommonName, string ScientificName, string Description, string HabitatType, string TypeID, string SpeciesType);
record SpeciesLocation(int LocationID, int SpeciesID, string ElementID);
record Sensor(int SensorID, string ElementID, string SensorName, string SensorType, string Status);
record AnalyticsIndicator(int IndicatorID, int SensorID, float Value, DateTime Timestamp, string KPIcategory);
record Alert(int AlertID, int IndicatorID, float MinValue, float MaxValue, string WarningMessage, string ColorCode);
record User(int UserID, string UserName, string Password, string Role);
record Interaction(int InteractionID, DateTime EventTimestamp, string DeviceType, string ElementID);
record CreateInteractionRequest(string DeviceType, string ElementID, DateTime EventTimestamp);
