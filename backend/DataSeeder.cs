using System;
using System.Collections.Generic;
using System.Linq;
using Arboretum.Backend.Model;
using BCrypt.Net;

namespace Arboretum.Backend.Seeder;

// This class is responsible for seeding the database with initial mock data.
// It checks if the database is empty and, if so, populates it with sample entries for testing and development purposes.

public static class DataSeeder
{
    public static void SeedUsers(UserDbContext db)
    {
        if (!db.Users.Any())
        {
            var adminUser = new UserData
            {
                Name = "Admin User",
                Email = "admin@arboretum.com",
                Password = BCrypt.Net.BCrypt.HashPassword("Admin123!"),
                Role = "Admin",
                IsActivated = true,
                Phone = "1234567890"
            };

            db.Users.Add(adminUser);
            db.SaveChanges();
        }
    }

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
                new LandscapeElement { ElementName = "Humber Pond", Latitude = 43.727880m, Longitude = -79.601773m, QRCodeToken = "POND-001", TreeSpecies = new List<TreeSpecies> { trees[4] }, FishSpecies = new List<FishSpecies> { fishes[0], fishes[1] } },
                new LandscapeElement { ElementName = "Oak Grove", Latitude = 43.726534m, Longitude = -79.612134m, QRCodeToken = "GROVE-001", TreeSpecies = new List<TreeSpecies> { trees[0] }, FishSpecies = new List<FishSpecies>() },
                new LandscapeElement { ElementName = "Pine Forest", Latitude = 43.723495m, Longitude = -79.611054m, QRCodeToken = "FOREST-001", TreeSpecies = new List<TreeSpecies> { trees[1] }, FishSpecies = new List<FishSpecies>() },
                new LandscapeElement { ElementName = "Teaching Gardens Pond", Latitude = 43.725717m, Longitude = -79.608475m, QRCodeToken = "POND-002", TreeSpecies = new List<TreeSpecies> { trees[4] }, FishSpecies = new List<FishSpecies> { fishes[2], fishes[5] } },
                new LandscapeElement { ElementName = "Birch Walk", Latitude = 43.725603m, Longitude = -79.604858m, QRCodeToken = "WALK-001", TreeSpecies = new List<TreeSpecies> { trees[2] }, FishSpecies = new List<FishSpecies>() },
                new LandscapeElement { ElementName = "Zen Garden", Latitude = 43.727561m, Longitude = -79.616871m, QRCodeToken = "GARDEN-001", TreeSpecies = new List<TreeSpecies> { trees[3], trees[5] }, FishSpecies = new List<FishSpecies>() }
            };

            var indicators = new List<AnalyticsIndicator>
            {
                // 3 Main Indicator Groups with 6 distinct sensor values each
                new AnalyticsIndicator { LandscapeElement = elements[0], AirTemperatureValue = 22.5f, WaterTemperatureValue = 21.0f, TurbidityValue = 5.0f, AirQualityValue = 98.0f, PHValue = 7.2f, LightValue = 300.0f, HumidityValue = 60.5f, WaterLevelValue = 1.2f, Timestamp = DateTime.UtcNow, KPICategory = "Koi Pond Overall Health" },
                new AnalyticsIndicator { LandscapeElement = elements[1], AirTemperatureValue = 18.0f, WaterTemperatureValue = 15.5f, TurbidityValue = 10.0f, AirQualityValue = 95.0f, PHValue = 6.5f, LightValue = 250.0f, HumidityValue = 55.0f, WaterLevelValue = 0.8f, Timestamp = DateTime.UtcNow, KPICategory = "Grove Vitality Score" },
                new AnalyticsIndicator { LandscapeElement = elements[3], AirTemperatureValue = 20.0f, WaterTemperatureValue = 19.5f, TurbidityValue = 15.0f, AirQualityValue = 90.0f, PHValue = 7.0f, LightValue = 400.0f, HumidityValue = 65.0f, WaterLevelValue = 1.5f, Timestamp = DateTime.UtcNow, KPICategory = "Rexdale Pond Environment" }
            };

            var sensors = new List<IotSensor>
            {
                // All 6 physical sensors linked to Indicator Group 1 (Main Koi Pond)
                new IotSensor { SensorName = "Temp Sensor", SensorType = "Temperature", Status = "Active", LandscapeElement = elements[0], AnalyticsIndicator = indicators[0] },
                new IotSensor { SensorName = "Turbidity Sensor", SensorType = "Turbidity", Status = "Active", LandscapeElement = elements[0], AnalyticsIndicator = indicators[0] },
                new IotSensor { SensorName = "Air Quality Sensor", SensorType = "AirQuality", Status = "Active", LandscapeElement = elements[0], AnalyticsIndicator = indicators[0] },
                new IotSensor { SensorName = "pH Sensor", SensorType = "pH", Status = "Active", LandscapeElement = elements[0], AnalyticsIndicator = indicators[0] },
                new IotSensor { SensorName = "Light Sensor", SensorType = "Light", Status = "Active", LandscapeElement = elements[0], AnalyticsIndicator = indicators[0] },
                new IotSensor { SensorName = "Humidity Sensor", SensorType = "Humidity", Status = "Active", LandscapeElement = elements[0], AnalyticsIndicator = indicators[0] },

                // All 6 physical sensors linked to Indicator Group 2 (Oak Grove)
                new IotSensor { SensorName = "Grove Temp Sensor", SensorType = "Temperature", Status = "Active", LandscapeElement = elements[1], AnalyticsIndicator = indicators[1] },
                new IotSensor { SensorName = "Grove Turbidity Sensor", SensorType = "Turbidity", Status = "Active", LandscapeElement = elements[1], AnalyticsIndicator = indicators[1] },
                new IotSensor { SensorName = "Grove Air Quality", SensorType = "AirQuality", Status = "Active", LandscapeElement = elements[1], AnalyticsIndicator = indicators[1] },
                new IotSensor { SensorName = "Grove pH Sensor", SensorType = "pH", Status = "Active", LandscapeElement = elements[1], AnalyticsIndicator = indicators[1] },
                new IotSensor { SensorName = "Grove Light Sensor", SensorType = "Light", Status = "Active", LandscapeElement = elements[1], AnalyticsIndicator = indicators[1] },
                new IotSensor { SensorName = "Grove Humidity Sensor", SensorType = "Humidity", Status = "Active", LandscapeElement = elements[1], AnalyticsIndicator = indicators[1] },

                // All 6 physical sensors linked to Indicator Group 3 (Rexdale Pond)
                new IotSensor { SensorName = "Rexdale Pond Temp", SensorType = "Temperature", Status = "Active", LandscapeElement = elements[3], AnalyticsIndicator = indicators[2] },
                new IotSensor { SensorName = "Rexdale Pond Turbidity", SensorType = "Turbidity", Status = "Active", LandscapeElement = elements[3], AnalyticsIndicator = indicators[2] },
                new IotSensor { SensorName = "Rexdale Pond Air Quality", SensorType = "AirQuality", Status = "Active", LandscapeElement = elements[3], AnalyticsIndicator = indicators[2] },
                new IotSensor { SensorName = "Rexdale Pond pH", SensorType = "pH", Status = "Active", LandscapeElement = elements[3], AnalyticsIndicator = indicators[2] },
                new IotSensor { SensorName = "Rexdale Pond Light", SensorType = "Light", Status = "Active", LandscapeElement = elements[3], AnalyticsIndicator = indicators[2] },
                new IotSensor { SensorName = "Rexdale Pond Humidity", SensorType = "Humidity", Status = "Active", LandscapeElement = elements[3], AnalyticsIndicator = indicators[2] }
            };

            var alerts = new List<Alert>
            {
                new Alert { MinValue = 90.0f, MaxValue = 100.0f, WarningMessage = "Pond Health Dropping", ColorCode = "#FFA500", AnalyticsIndicator = indicators[0] },
                new Alert { MinValue = 80.0f, MaxValue = 100.0f, WarningMessage = "Grove Vitality Low", ColorCode = "#FFFF00", AnalyticsIndicator = indicators[1] }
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
