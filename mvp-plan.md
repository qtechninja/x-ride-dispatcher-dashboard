# MVP Plan: X-Ride Dispatcher Dashboard

## Description
A real-time ride-hailing dispatcher dashboard with live map view, driver status tracking, and ride assignment workflow.

## Tech Stack
- **frontend**: React + Vite + Tailwind CSS
- **backend**: Node.js + Express
- **database**: SQLite (better-sqlite3)
- **testing**: Playwright

## Features
1. Live dispatch board — active rides with status pipeline (Requested → Assigned → En Route → Completed)
2. Driver fleet view — driver cards showing availability, location, and current assignment
3. Ride booking form — customer name, pickup/dropoff, fare estimate, priority flag
4. Assignment engine — one-click assign nearest available driver to pending ride
5. Activity feed — timestamped log of all dispatch events in real time

## Pages
- Dispatch Board
- Fleet Overview
- Book a Ride
- Ride History

## API Endpoints
- GET /api/rides
- POST /api/rides
- PATCH /api/rides/:id/status
- GET /api/drivers
- PATCH /api/drivers/:id/status
- POST /api/rides/:id/assign
- GET /api/activity

## Data Models
### Driver
Fields: id, name, phone, status, latitude, longitude, vehiclePlate, updatedAt

### Ride
Fields: id, customerName, customerPhone, pickupAddress, dropoffAddress, status, driverId, fareEstimate, priority, createdAt, updatedAt

### ActivityLog
Fields: id, rideId, driverId, event, metadata, createdAt
