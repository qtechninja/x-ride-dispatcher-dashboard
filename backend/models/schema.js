function createTables(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS drivers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'available' CHECK(status IN ('available','on_trip','offline')),
      latitude REAL NOT NULL DEFAULT 40.7128,
      longitude REAL NOT NULL DEFAULT -74.0060,
      vehiclePlate TEXT NOT NULL,
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS rides (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customerName TEXT NOT NULL,
      customerPhone TEXT NOT NULL DEFAULT '',
      pickupAddress TEXT NOT NULL,
      dropoffAddress TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'requested' CHECK(status IN ('requested','assigned','en_route','completed','cancelled')),
      driverId INTEGER REFERENCES drivers(id) ON DELETE SET NULL,
      fareEstimate REAL NOT NULL DEFAULT 0,
      priority INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS activity_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      rideId INTEGER REFERENCES rides(id) ON DELETE SET NULL,
      driverId INTEGER REFERENCES drivers(id) ON DELETE SET NULL,
      event TEXT NOT NULL,
      metadata TEXT NOT NULL DEFAULT '{}',
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

module.exports = { createTables };
