const express = require('express');
const router = express.Router();
const Driver = require('../models/driver');
const Activity = require('../models/activity');

router.get('/', (req, res) => {
  try {
    const drivers = Driver.getAll(req.app.locals.db);
    res.json({ data: drivers });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch drivers' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const driver = Driver.getById(req.app.locals.db, req.params.id);
    if (!driver) return res.status(404).json({ error: 'Driver not found' });
    res.json({ data: driver });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch driver' });
  }
});

router.post('/', (req, res) => {
  try {
    const { name, phone, vehiclePlate, latitude, longitude, status } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ error: 'Driver name is required' });
    if (!phone || !phone.trim()) return res.status(400).json({ error: 'Phone number is required' });
    if (!vehiclePlate || !vehiclePlate.trim()) return res.status(400).json({ error: 'Vehicle plate is required' });
    const driver = Driver.create(req.app.locals.db, { name: name.trim(), phone: phone.trim(), vehiclePlate: vehiclePlate.trim(), latitude, longitude, status });
    Activity.log(req.app.locals.db, null, driver.id, 'driver_added', { driver: driver.name });
    res.status(201).json({ data: driver });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create driver' });
  }
});

router.patch('/:id/status', (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['available', 'on_trip', 'offline'];
    if (!status || !allowed.includes(status)) {
      return res.status(400).json({ error: `Status must be one of: ${allowed.join(', ')}` });
    }
    const driver = Driver.getById(req.app.locals.db, req.params.id);
    if (!driver) return res.status(404).json({ error: 'Driver not found' });
    const updated = Driver.update(req.app.locals.db, req.params.id, { status });
    Activity.log(req.app.locals.db, null, driver.id, 'driver_status_changed', { from: driver.status, to: status, driver: driver.name });
    res.json({ data: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update driver status' });
  }
});

module.exports = router;
