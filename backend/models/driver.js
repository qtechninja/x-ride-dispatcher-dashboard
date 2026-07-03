function getAll(db) {
  return db.prepare(`
    SELECT d.*, r.id as currentRideId, r.pickupAddress, r.dropoffAddress, r.customerName
    FROM drivers d
    LEFT JOIN rides r ON r.driverId = d.id AND r.status IN ('assigned', 'en_route')
    ORDER BY d.name ASC
  `).all();
}

function getById(db, id) {
  return db.prepare('SELECT * FROM drivers WHERE id = ?').get(id);
}

function create(db, data) {
  const result = db.prepare(`
    INSERT INTO drivers (name, phone, status, latitude, longitude, vehiclePlate, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
  `).run(
    data.name, data.phone,
    data.status || 'available',
    data.latitude || 40.7128, data.longitude || -74.0060,
    data.vehiclePlate
  );
  return getById(db, result.lastInsertRowid);
}

function update(db, id, data) {
  const fields = [];
  const values = [];
  if (data.name !== undefined)         { fields.push('name = ?');         values.push(data.name); }
  if (data.phone !== undefined)        { fields.push('phone = ?');        values.push(data.phone); }
  if (data.status !== undefined)       { fields.push('status = ?');       values.push(data.status); }
  if (data.latitude !== undefined)     { fields.push('latitude = ?');     values.push(data.latitude); }
  if (data.longitude !== undefined)    { fields.push('longitude = ?');    values.push(data.longitude); }
  if (data.vehiclePlate !== undefined) { fields.push('vehiclePlate = ?'); values.push(data.vehiclePlate); }
  if (!fields.length) return getById(db, id);
  fields.push("updatedAt = datetime('now')");
  values.push(id);
  db.prepare(`UPDATE drivers SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  return getById(db, id);
}

function findNearestAvailable(db, lat, lng) {
  const drivers = db.prepare("SELECT * FROM drivers WHERE status = 'available'").all();
  if (!drivers.length) return null;
  return drivers.reduce((nearest, d) => {
    const dist = Math.pow(d.latitude - lat, 2) + Math.pow(d.longitude - lng, 2);
    const nearestDist = Math.pow(nearest.latitude - lat, 2) + Math.pow(nearest.longitude - lng, 2);
    return dist < nearestDist ? d : nearest;
  });
}

module.exports = { getAll, getById, create, update, findNearestAvailable };
