function getAll(db, filters = {}) {
  let query = `
    SELECT r.*, d.name as driverName, d.phone as driverPhone, d.vehiclePlate
    FROM rides r
    LEFT JOIN drivers d ON d.id = r.driverId
  `;
  const conditions = [];
  const values = [];
  if (filters.status) { conditions.push('r.status = ?'); values.push(filters.status); }
  if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
  query += ' ORDER BY r.priority DESC, r.createdAt DESC';
  return db.prepare(query).all(...values);
}

function getById(db, id) {
  return db.prepare(`
    SELECT r.*, d.name as driverName, d.phone as driverPhone, d.vehiclePlate
    FROM rides r
    LEFT JOIN drivers d ON d.id = r.driverId
    WHERE r.id = ?
  `).get(id);
}

function create(db, data) {
  const result = db.prepare(`
    INSERT INTO rides (customerName, customerPhone, pickupAddress, dropoffAddress, status, fareEstimate, priority, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, 'requested', ?, ?, datetime('now'), datetime('now'))
  `).run(
    data.customerName, data.customerPhone || '',
    data.pickupAddress, data.dropoffAddress,
    data.fareEstimate || 0,
    data.priority ? 1 : 0
  );
  return getById(db, result.lastInsertRowid);
}

function updateStatus(db, id, status) {
  db.prepare(`
    UPDATE rides SET status = ?, updatedAt = datetime('now') WHERE id = ?
  `).run(status, id);
  return getById(db, id);
}

function assignDriver(db, rideId, driverId) {
  db.prepare(`
    UPDATE rides SET status = 'assigned', driverId = ?, updatedAt = datetime('now') WHERE id = ?
  `).run(driverId, rideId);
  return getById(db, rideId);
}

module.exports = { getAll, getById, create, updateStatus, assignDriver };
