function getAll(db, limit = 50) {
  return db.prepare(`
    SELECT a.*, r.customerName, r.pickupAddress, d.name as driverName
    FROM activity_log a
    LEFT JOIN rides r ON r.id = a.rideId
    LEFT JOIN drivers d ON d.id = a.driverId
    ORDER BY a.createdAt DESC
    LIMIT ?
  `).all(limit);
}

function log(db, rideId, driverId, event, metadata = {}) {
  const result = db.prepare(`
    INSERT INTO activity_log (rideId, driverId, event, metadata, createdAt)
    VALUES (?, ?, ?, ?, datetime('now'))
  `).run(rideId || null, driverId || null, event, JSON.stringify(metadata));
  return result.lastInsertRowid;
}

module.exports = { getAll, log };
