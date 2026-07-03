const express = require('express');
const router = express.Router();
const Ride = require('../models/ride');
const Driver = require('../models/driver');
const Activity = require('../models/activity');

router.get('/', (req, res) => {
  try {
    const rides = Ride.getAll(req.app.locals.db, { status: req.query.status });
    res.json({ data: rides });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch rides' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const ride = Ride.getById(req.app.locals.db, req.params.id);
    if (!ride) return res.status(404).json({ error: 'Ride not found' });
    res.json({ data: ride });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch ride' });
  }
});

router.post('/', (req, res) => {
  try {
    const { customerName, customerPhone, pickupAddress, dropoffAddress, fareEstimate, priority } = req.body;
    if (!customerName || !customerName.trim()) return res.status(400).json({ error: 'Customer name is required' });
    if (!pickupAddress || !pickupAddress.trim()) return res.status(400).json({ error: 'Pickup address is required' });
    if (!dropoffAddress || !dropoffAddress.trim()) return res.status(400).json({ error: 'Dropoff address is required' });
    const ride = Ride.create(req.app.locals.db, {
      customerName: customerName.trim(),
      customerPhone: (customerPhone || '').trim(),
      pickupAddress: pickupAddress.trim(),
      dropoffAddress: dropoffAddress.trim(),
      fareEstimate: parseFloat(fareEstimate) || 0,
      priority: !!priority,
    });
    Activity.log(req.app.locals.db, ride.id, null, 'ride_requested', { customer: ride.customerName, priority: !!priority });
    res.status(201).json({ data: ride });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create ride' });
  }
});

router.patch('/:id/status', (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['requested', 'assigned', 'en_route', 'completed', 'cancelled'];
    if (!status || !allowed.includes(status)) {
      return res.status(400).json({ error: `Status must be one of: ${allowed.join(', ')}` });
    }
    const ride = Ride.getById(req.app.locals.db, req.params.id);
    if (!ride) return res.status(404).json({ error: 'Ride not found' });
    const updated = Ride.updateStatus(req.app.locals.db, req.params.id, status);
    if (status === 'completed' && ride.driverId) {
      Driver.update(req.app.locals.db, ride.driverId, { status: 'available' });
    }
    if (status === 'cancelled' && ride.driverId) {
      Driver.update(req.app.locals.db, ride.driverId, { status: 'available' });
    }
    Activity.log(req.app.locals.db, ride.id, ride.driverId, `ride_${status}`, { customer: ride.customerName, driver: ride.driverName || null });
    res.json({ data: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update ride status' });
  }
});

router.post('/:id/assign', (req, res) => {
  try {
    const db = req.app.locals.db;
    const ride = Ride.getById(db, req.params.id);
    if (!ride) return res.status(404).json({ error: 'Ride not found' });
    if (ride.status !== 'requested') return res.status(400).json({ error: 'Only rides with status "requested" can be assigned' });

    let driver;
    if (req.body.driverId) {
      driver = Driver.getById(db, req.body.driverId);
      if (!driver) return res.status(404).json({ error: 'Driver not found' });
      if (driver.status !== 'available') return res.status(400).json({ error: 'Driver is not available' });
    } else {
      driver = Driver.findNearestAvailable(db, 40.7128, -74.0060);
      if (!driver) return res.status(400).json({ error: 'No available drivers found' });
    }

    const updated = Ride.assignDriver(db, ride.id, driver.id);
    Driver.update(db, driver.id, { status: 'on_trip' });
    Activity.log(db, ride.id, driver.id, 'ride_assigned', { customer: ride.customerName, driver: driver.name, fare: ride.fareEstimate });
    res.json({ data: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to assign driver' });
  }
});

module.exports = router;
