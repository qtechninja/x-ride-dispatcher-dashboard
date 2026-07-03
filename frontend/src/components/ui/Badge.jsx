const rideStatusMap = {
  requested:  { label: 'Requested',  cls: 'badge-warning' },
  assigned:   { label: 'Assigned',   cls: 'badge-primary' },
  en_route:   { label: 'En Route',   cls: 'bg-violet-50 text-violet-700 badge' },
  completed:  { label: 'Completed',  cls: 'badge-success' },
  cancelled:  { label: 'Cancelled',  cls: 'badge-danger' },
};

const driverStatusMap = {
  available: { label: 'Available', cls: 'badge-success' },
  on_trip:   { label: 'On Trip',   cls: 'badge-primary' },
  offline:   { label: 'Offline',   cls: 'bg-gray-100 text-gray-600 badge' },
};

export function RideStatusBadge({ status }) {
  const { label, cls } = rideStatusMap[status] || { label: status, cls: 'badge bg-gray-100 text-gray-600' };
  return <span className={cls}>{label}</span>;
}

export function DriverStatusBadge({ status }) {
  const { label, cls } = driverStatusMap[status] || { label: status, cls: 'badge bg-gray-100 text-gray-600' };
  return <span className={cls}>{label}</span>;
}
