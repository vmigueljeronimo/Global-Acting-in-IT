using System;
using System.Collections.Generic;
using System.Linq;
using Arboretum.Backend.Model;

namespace Arboretum.Backend.Seeder;

// This class is responsible for seeding the database with initial mock data.
// It checks if the database is empty and, if so, populates it with sample entries for testing and development purposes.

public static class DataSeeder
{
    public static void Seed(ArboretumDbContext db)
    {
        // Seed mock data if the database is currently empty
        if (!db.LandscapeElements.Any())
        {
            var trees = new List<TreeSpecies>
            {
                new TreeSpecies { CommonName = "Oak", ScientificName = "Quercus", Description = "A strong, large tree", HabitatType = "Forest", TypeID = 1 },
                new TreeSpecies { CommonName = "Pine", ScientificName = "Pinus", Description = "Evergreen conifer", HabitatType = "Forest", TypeID = 2 },
                new TreeSpecies { CommonName = "Birch", ScientificName = "Betula", Description = "White bark", HabitatType = "Forest", TypeID = 3 },
                new TreeSpecies { CommonName = "Maple", ScientificName = "Acer", Description = "Colorful autumn leaves", HabitatType = "Forest", TypeID = 4 },
                new TreeSpecies { CommonName = "Willow", ScientificName = "Salix", Description = "Weeping branches", HabitatType = "Riparian", TypeID = 5 },
                new TreeSpecies { CommonName = "Cherry", ScientificName = "Prunus", Description = "Spring blossoms", HabitatType = "Garden", TypeID = 6 }
            };

            var fishes = new List<FishSpecies>
            {
                new FishSpecies { CommonName = "Koi", ScientificName = "Cyprinus rubrofuscus", Description = "Colorful ornamental carp", HabitatType = "Pond", TypeID = 1 },
                new FishSpecies { CommonName = "Goldfish", ScientificName = "Carassius auratus", Description = "Small ornamental fish", HabitatType = "Pond", TypeID = 2 },
                new FishSpecies { CommonName = "Catfish", ScientificName = "Siluriformes", Description = "Bottom feeder", HabitatType = "Lake", TypeID = 3 },
                new FishSpecies { CommonName = "Trout", ScientificName = "Oncorhynchus", Description = "Freshwater fish", HabitatType = "River", TypeID = 4 },
                new FishSpecies { CommonName = "Bass", ScientificName = "Micropterus", Description = "Game fish", HabitatType = "Lake", TypeID = 5 },
                new FishSpecies { CommonName = "Bluegill", ScientificName = "Lepomis macrochirus", Description = "Panfish", HabitatType = "Lake", TypeID = 6 }
            };

            var elements = new List<LandscapeElement>
            {
                new LandscapeElement { ElementName = "Main Koi Pond", Latitude = 48.2082m, Longitude = 16.3738m, QRCodeToken = "POND-001", TreeSpecies = new List<TreeSpecies> { trees[4] }, FishSpecies = new List<FishSpecies> { fishes[0], fishes[1] } },
                new LandscapeElement { ElementName = "Oak Grove", Latitude = 48.2083m, Longitude = 16.3739m, QRCodeToken = "GROVE-001", TreeSpecies = new List<TreeSpecies> { trees[0] }, FishSpecies = new List<FishSpecies>() },
                new LandscapeElement { ElementName = "Pine Forest", Latitude = 48.2084m, Longitude = 16.3740m, QRCodeToken = "FOREST-001", TreeSpecies = new List<TreeSpecies> { trees[1] }, FishSpecies = new List<FishSpecies>() },
                new LandscapeElement { ElementName = "Lily Pond", Latitude = 48.2085m, Longitude = 16.3741m, QRCodeToken = "POND-002", TreeSpecies = new List<TreeSpecies> { trees[4] }, FishSpecies = new List<FishSpecies> { fishes[2], fishes[5] } },
                new LandscapeElement { ElementName = "Birch Walk", Latitude = 48.2086m, Longitude = 16.3742m, QRCodeToken = "WALK-001", TreeSpecies = new List<TreeSpecies> { trees[2] }, FishSpecies = new List<FishSpecies>() },
                new LandscapeElement { ElementName = "Zen Garden", Latitude = 48.2087m, Longitude = 16.3743m, QRCodeToken = "GARDEN-001", TreeSpecies = new List<TreeSpecies> { trees[3], trees[5] }, FishSpecies = new List<FishSpecies>() }
            };

            var sensors = new List<IotSensor>
            {
                new IotSensor { SensorName = "Pond Water Temp", SensorType = "Temperature", Status = "Active", LandscapeElement = elements[0] },
                new IotSensor { SensorName = "Grove Soil Moisture", SensorType = "Moisture", Status = "Active", LandscapeElement = elements[1] },
                new IotSensor { SensorName = "Forest Air Quality", SensorType = "AirQuality", Status = "Active", LandscapeElement = elements[2] },
                new IotSensor { SensorName = "Lily Pond pH", SensorType = "pH", Status = "Active", LandscapeElement = elements[3] },
                new IotSensor { SensorName = "Walk Light Level", SensorType = "Light", Status = "Inactive", LandscapeElement = elements[4] },
                new IotSensor { SensorName = "Garden Humidity", SensorType = "Humidity", Status = "Active", LandscapeElement = elements[5] }
            };

            var indicators = new List<AnalyticsIndicator>
            {
                new AnalyticsIndicator { Value = 22.5f, Timestamp = DateTime.UtcNow, KPICategory = "Temperature", IotSensor = sensors[0] },
                new AnalyticsIndicator { Value = 45.0f, Timestamp = DateTime.UtcNow, KPICategory = "Moisture", IotSensor = sensors[1] },
                new AnalyticsIndicator { Value = 98.0f, Timestamp = DateTime.UtcNow, KPICategory = "AirQuality", IotSensor = sensors[2] },
                new AnalyticsIndicator { Value = 7.2f, Timestamp = DateTime.UtcNow, KPICategory = "pH", IotSensor = sensors[3] },
                new AnalyticsIndicator { Value = 300.0f, Timestamp = DateTime.UtcNow, KPICategory = "Light", IotSensor = sensors[4] },
                new AnalyticsIndicator { Value = 60.5f, Timestamp = DateTime.UtcNow, KPICategory = "Humidity", IotSensor = sensors[5] }
            };

            var alerts = new List<Alert>
            {
                new Alert { MinValue = 15.0f, MaxValue = 25.0f, WarningMessage = "Temp outside optimal range", ColorCode = "#FF0000", AnalyticsIndicator = indicators[0] },
                new Alert { MinValue = 30.0f, MaxValue = 60.0f, WarningMessage = "Moisture too low", ColorCode = "#FFA500", AnalyticsIndicator = indicators[1] },
                new Alert { MinValue = 90.0f, MaxValue = 100.0f, WarningMessage = "Air quality dropping", ColorCode = "#FFFF00", AnalyticsIndicator = indicators[2] },
                new Alert { MinValue = 6.5f, MaxValue = 8.0f, WarningMessage = "pH imbalance", ColorCode = "#FF0000", AnalyticsIndicator = indicators[3] },
                new Alert { MinValue = 100.0f, MaxValue = 500.0f, WarningMessage = "Low light warning", ColorCode = "#FFA500", AnalyticsIndicator = indicators[4] },
                new Alert { MinValue = 40.0f, MaxValue = 80.0f, WarningMessage = "Humidity warning", ColorCode = "#FFFF00", AnalyticsIndicator = indicators[5] }
            };

            var interactions = new List<Interaction>
            {
                new Interaction { Timestamp = DateTime.UtcNow.AddMinutes(-10), DeviceType = "iOS", LandscapeElement = elements[0] },
                new Interaction { Timestamp = DateTime.UtcNow.AddMinutes(-20), DeviceType = "Android", LandscapeElement = elements[1] },
                new Interaction { Timestamp = DateTime.UtcNow.AddMinutes(-30), DeviceType = "iOS", LandscapeElement = elements[2] },
                new Interaction { Timestamp = DateTime.UtcNow.AddMinutes(-40), DeviceType = "Windows", LandscapeElement = elements[3] },
                new Interaction { Timestamp = DateTime.UtcNow.AddMinutes(-50), DeviceType = "Android", LandscapeElement = elements[4] },
                new Interaction { Timestamp = DateTime.UtcNow.AddMinutes(-60), DeviceType = "iOS", LandscapeElement = elements[5] }
            };

            db.TreeSpecies.AddRange(trees);
            db.FishSpecies.AddRange(fishes);
            db.LandscapeElements.AddRange(elements);
            db.IotSensors.AddRange(sensors);
            db.AnalyticsIndicators.AddRange(indicators);
            db.Alerts.AddRange(alerts);
            db.Interactions.AddRange(interactions);

            db.SaveChanges();
        }
    }
}