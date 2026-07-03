const express = require('express');
const router = express.Router();
const Activity = require('../models/activity');

router.get('/', (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 50, 200);
    const logs = Activity.getAll(req.app.locals.db, limit);
    res.json({ data: logs });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch activity' });
  }
});

module.exports = router;
