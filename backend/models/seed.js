function seedDatabase(db) {
  const driverCount = db.prepare('SELECT COUNT(*) as c FROM drivers').get().c;
  if (driverCount > 0) return;

  const now = new Date();
  const ago = (mins) => new Date(now - mins * 60 * 1000).toISOString().replace('T', ' ').slice(0, 19);

  const insertDriver = db.prepare(`
    INSERT INTO drivers (name, phone, status, latitude, longitude, vehiclePlate, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const drivers = [
    { name: 'Marcus Rivera',   phone: '(555) 201-4433', status: 'available', lat: 40.7580, lng: -73.9855, plate: 'XR-4821' },
    { name: 'Priya Nair',      phone: '(555) 302-8812', status: 'on_trip',   lat: 40.7282, lng: -73.7949, plate: 'XR-1190' },
    { name: 'Jordan Steele',   phone: '(555) 415-6677', status: 'available', lat: 40.6892, lng: -74.0445, plate: 'XR-7733' },
    { name: 'Aisha Thompson',  phone: '(555) 523-9910', status: 'offline',   lat: 40.7614, lng: -73.9776, plate: 'XR-5509' },
    { name: 'Carlos Mendez',   phone: '(555) 634-2201', status: 'on_trip',   lat: 40.7488, lng: -73.9680, plate: 'XR-3347' },
    { name: 'Elena Petrova',   phone: '(555) 741-5534', status: 'available', lat: 40.7831, lng: -73.9712, plate: 'XR-8823' },
    { name: 'Devon Clark',     phone: '(555) 852-6643', status: 'available', lat: 40.7057, lng: -74.0086, plate: 'XR-6612' },
    { name: 'Sana Hossain',    phone: '(555) 963-7754', status: 'offline',   lat: 40.7411, lng: -74.0012, plate: 'XR-2298' },
  ];

  const driverIds = drivers.map(d => {
    const result = insertDriver.run(d.name, d.phone, d.status, d.lat, d.lng, d.plate, ago(Math.floor(Math.random() * 30)));
    return result.lastInsertRowid;
  });

  const insertRide = db.prepare(`
    INSERT INTO rides (customerName, customerPhone, pickupAddress, dropoffAddress, status, driverId, fareEstimate, priority, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const rides = [
    { customer: 'Liam Foster',     phone: '(555) 101-2233', pickup: '350 5th Ave, New York, NY',         dropoff: '1 World Trade Center, NY',      status: 'requested', driverId: null,         fare: 18.50, priority: 1, createdMins: 3  },
    { customer: 'Nora Whitfield',  phone: '(555) 102-3344', pickup: '86-01 Queens Blvd, Elmhurst, NY',   dropoff: 'JFK International Airport, NY', status: 'assigned',  driverId: driverIds[1], fare: 42.00, priority: 0, createdMins: 12 },
    { customer: 'Omar Hassan',     phone: '(555) 103-4455', pickup: '200 Varick St, New York, NY',       dropoff: '30 Rockefeller Plaza, NY',      status: 'en_route',  driverId: driverIds[4], fare: 14.75, priority: 0, createdMins: 22 },
    { customer: 'Tess Gallagher',  phone: '(555) 104-5566', pickup: '4 Pennsylvania Plaza, New York, NY',dropoff: '45 W 34th St, New York, NY',    status: 'requested', driverId: null,         fare: 9.25,  priority: 0, createdMins: 5  },
    { customer: 'Ben Kowalski',    phone: '(555) 105-6677', pickup: '111 8th Ave, New York, NY',         dropoff: 'LaGuardia Airport, Queens, NY', status: 'completed', driverId: driverIds[0], fare: 38.00, priority: 0, createdMins: 90 },
    { customer: 'Diana Chen',      phone: '(555) 106-7788', pickup: '20 W 34th St, New York, NY',        dropoff: '405 Lexington Ave, NY',         status: 'completed', driverId: driverIds[2], fare: 12.50, priority: 0, createdMins: 75 },
    { customer: 'Rafael Santos',   phone: '(555) 107-8899', pickup: '1251 Ave of the Americas, NY',      dropoff: '75 Rockefeller Plaza, NY',      status: 'requested', driverId: null,         fare: 11.00, priority: 1, createdMins: 1  },
    { customer: 'Katie Nguyen',    phone: '(555) 108-9900', pickup: 'Brooklyn Bridge, New York, NY',      dropoff: '250 Broadway, New York, NY',    status: 'assigned',  driverId: driverIds[4], fare: 16.25, priority: 0, createdMins: 18 },
    { customer: 'Miles Johnson',   phone: '(555) 109-1122', pickup: 'Grand Central Terminal, NY',         dropoff: 'Times Square, New York, NY',    status: 'en_route',  driverId: driverIds[1], fare: 8.75,  priority: 0, createdMins: 30 },
    { customer: 'Priya Kapoor',    phone: '(555) 110-2233', pickup: '59 W 44th St, New York, NY',        dropoff: '34-33 Hillside Ave, Queens, NY',status: 'completed', driverId: driverIds[5], fare: 29.00, priority: 0, createdMins: 120},
    { customer: 'Sam Brewster',    phone: '(555) 111-3344', pickup: '100 Gold St, New York, NY',         dropoff: 'Fulton Center, New York, NY',   status: 'cancelled', driverId: null,         fare: 7.50,  priority: 0, createdMins: 60 },
    { customer: 'Yuki Tanaka',     phone: '(555) 112-4455', pickup: 'Central Park South, New York, NY',  dropoff: '423 W 55th St, New York, NY',   status: 'completed', driverId: driverIds[6], fare: 10.00, priority: 0, createdMins: 150},
  ];

  const rideIds = rides.map(r => {
    const result = insertRide.run(
      r.customer, r.phone, r.pickup, r.dropoff,
      r.status, r.driverId, r.fare, r.priority ? 1 : 0,
      ago(r.createdMins), ago(Math.max(0, r.createdMins - 5))
    );
    return result.lastInsertRowid;
  });

  const insertLog = db.prepare(`
    INSERT INTO activity_log (rideId, driverId, event, metadata, createdAt)
    VALUES (?, ?, ?, ?, ?)
  `);

  const events = [
    { rideIdx: 0,  driverIdx: null, event: 'ride_requested',  meta: { customer: 'Liam Foster', priority: true },           mins: 3   },
    { rideIdx: 1,  driverIdx: 1,    event: 'ride_assigned',   meta: { driver: 'Priya Nair', fare: 42.00 },                 mins: 11  },
    { rideIdx: 1,  driverIdx: 1,    event: 'ride_requested',  meta: { customer: 'Nora Whitfield' },                        mins: 12  },
    { rideIdx: 2,  driverIdx: 4,    event: 'ride_en_route',   meta: { driver: 'Carlos Mendez' },                           mins: 20  },
    { rideIdx: 2,  driverIdx: 4,    event: 'ride_assigned',   meta: { driver: 'Carlos Mendez', fare: 14.75 },              mins: 22  },
    { rideIdx: 3,  driverIdx: null, event: 'ride_requested',  meta: { customer: 'Tess Gallagher' },                        mins: 5   },
    { rideIdx: 4,  driverIdx: 0,    event: 'ride_completed',  meta: { driver: 'Marcus Rivera', fare: 38.00 },              mins: 45  },
    { rideIdx: 5,  driverIdx: 2,    event: 'ride_completed',  meta: { driver: 'Jordan Steele', fare: 12.50 },              mins: 50  },
    { rideIdx: 6,  driverIdx: null, event: 'ride_requested',  meta: { customer: 'Rafael Santos', priority: true },         mins: 1   },
    { rideIdx: 7,  driverIdx: 4,    event: 'ride_assigned',   meta: { driver: 'Carlos Mendez', fare: 16.25 },              mins: 17  },
    { rideIdx: 8,  driverIdx: 1,    event: 'ride_en_route',   meta: { driver: 'Priya Nair' },                              mins: 28  },
    { rideIdx: 9,  driverIdx: 5,    event: 'ride_completed',  meta: { driver: 'Elena Petrova', fare: 29.00 },              mins: 80  },
    { rideIdx: 10, driverIdx: null, event: 'ride_cancelled',  meta: { reason: 'Customer no-show' },                        mins: 55  },
    { rideIdx: 11, driverIdx: 6,    event: 'ride_completed',  meta: { driver: 'Devon Clark', fare: 10.00 },                mins: 100 },
  ];

  events.forEach(e => {
    insertLog.run(
      rideIds[e.rideIdx],
      e.driverIdx !== null ? driverIds[e.driverIdx] : null,
      e.event,
      JSON.stringify(e.meta),
      ago(e.mins)
    );
  });
}

module.exports = { seedDatabase };
