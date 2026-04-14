CREATE TABLE IF NOT EXISTS landscape_elements (
    element_id VARCHAR(50) PRIMARY KEY,
    element_name VARCHAR(100) NOT NULL,
    latitude VARCHAR(50) NOT NULL,
    longitude VARCHAR(50) NOT NULL,
    qrcode_token VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS species (
    species_id SERIAL PRIMARY KEY,
    common_name VARCHAR(50) NOT NULL,
    scientific_name VARCHAR(50) NOT NULL,
    description VARCHAR(255) NOT NULL,
    habitat_type VARCHAR(50) NOT NULL,
    type_id VARCHAR(50) NOT NULL,
    species_type VARCHAR(20) NOT NULL
);

CREATE TABLE IF NOT EXISTS species_location (
    location_id SERIAL PRIMARY KEY,
    species_id INT NOT NULL REFERENCES species(species_id),
    element_id VARCHAR(50) NOT NULL REFERENCES landscape_elements(element_id)
);

CREATE TABLE IF NOT EXISTS green_spaces (
    space_id VARCHAR(50) PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS iot_sensor (
    sensor_id SERIAL PRIMARY KEY,
    element_id VARCHAR(50) NOT NULL REFERENCES landscape_elements(element_id),
    sensor_name VARCHAR(50) NOT NULL,
    sensor_type VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS analytics_indicator (
    indicator_id SERIAL PRIMARY KEY,
    sensor_id INT NOT NULL REFERENCES iot_sensor(sensor_id),
    value REAL NOT NULL,
    timestamp TIMESTAMPTZ NOT NULL,
    kpi_category VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS alert (
    alert_id SERIAL PRIMARY KEY,
    indicator_id INT NOT NULL REFERENCES analytics_indicator(indicator_id),
    min_value REAL NOT NULL,
    max_value REAL NOT NULL,
    warning_message VARCHAR(255) NOT NULL,
    color_code VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
    user_id SERIAL PRIMARY KEY,
    user_name VARCHAR(50) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS interaction (
    interaction_id SERIAL PRIMARY KEY,
    event_timestamp TIMESTAMPTZ NOT NULL,
    device_type VARCHAR(50) NOT NULL,
    element_id VARCHAR(50) NOT NULL REFERENCES landscape_elements(element_id)
);

INSERT INTO landscape_elements (element_id, element_name, latitude, longitude, qrcode_token)
VALUES
    ('ELEMENT-001', 'Wetland Zone A', '51.4416N', '5.4697E', 'QRTOKEN-A'),
    ('ELEMENT-002', 'Riparian Meadow', '51.4418N', '5.4701E', 'QRTOKEN-B'),
    ('ELEMENT-003', 'Canopy Grove', '51.4420N', '5.4704E', 'QRTOKEN-C')
on CONFLICT DO NOTHING;

INSERT INTO species (common_name, scientific_name, description, habitat_type, type_id, species_type)
VALUES
    ('Common Carp', 'Cyprinus carpio', 'A freshwater fish common in wetland pools.', 'Freshwater', 'FISH-01', 'Fish'),
    ('Willow', 'Salix alba', 'A tree that grows near rivers and wetlands.', 'Riparian', 'TREE-01', 'Tree')
on CONFLICT DO NOTHING;

INSERT INTO species_location (species_id, element_id)
VALUES
    (1, 'ELEMENT-001'),
    (2, 'ELEMENT-003')
on CONFLICT DO NOTHING;

INSERT INTO green_spaces (space_id)
VALUES
    ('SPACE-001')
on CONFLICT DO NOTHING;

INSERT INTO iot_sensor (element_id, sensor_name, sensor_type, status)
VALUES
    ('ELEMENT-001', 'Water Level Sensor', 'Water', 'Active'),
    ('ELEMENT-002', 'Air Quality Sensor', 'Air', 'Active')
on CONFLICT DO NOTHING;

INSERT INTO analytics_indicator (sensor_id, value, timestamp, kpi_category)
VALUES
    (1, 12.4, NOW() - INTERVAL '30 minutes', 'Water Level'),
    (2, 0.03, NOW() - INTERVAL '20 minutes', 'Air Pollution')
on CONFLICT DO NOTHING;

INSERT INTO alert (indicator_id, min_value, max_value, warning_message, color_code)
VALUES
    (1, 0.0, 15.0, 'Water level is normal', 'Green'),
    (2, 0.0, 0.05, 'Air quality is good', 'Green')
on CONFLICT DO NOTHING;

INSERT INTO users (user_name, password, role)
VALUES
    ('admin', 'P@ssword123', 'Administrator'),
    ('fielduser', 'Field@2026', 'User')
on CONFLICT DO NOTHING;

INSERT INTO interaction (event_timestamp, device_type, element_id)
VALUES
    (NOW() - INTERVAL '10 minutes', 'Mobile App', 'ELEMENT-001');
