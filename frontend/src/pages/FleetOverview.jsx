import { useState, useEffect, useCallback } from 'react';
import { Phone, Car, MapPin, RefreshCw, Users } from 'lucide-react';
import { api } from '../lib/api';
import { PageLoader } from '../components/ui/Loading';
import EmptyState from '../components/ui/EmptyState';
import { DriverStatusBadge } from '../components/ui/Badge';
import { useToast } from '../components/ui/Toast';

const STATUS_OPTIONS = ['available', 'on_trip', 'offline'];

function DriverCard({ driver, onStatusChange, updating }) {
  const statusColors = {
    available: 'border-l-emerald-400',
    on_trip:   'border-l-blue-400',
    offline:   'border-l-gray-300',
  };

  return (
    <div className={`card border-l-4 ${statusColors[driver.status] || 'border-l-gray-200'} transition-shadow hover:shadow-md`}>
      <div className="card-body p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-sm shrink-0">
              {driver.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-gray-900 truncate">{driver.name}</p>
              <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                <Phone className="w-3 h-3" />
                {driver.phone}
              </div>
            </div>
          </div>
          <DriverStatusBadge status={driver.status} />
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="bg-gray-50 rounded-lg px-3 py-2">
            <p className="text-xs text-gray-500 mb-0.5">Vehicle</p>
            <div className="flex items-center gap-1.5 font-medium text-gray-900">
              <Car className="w-3.5 h-3.5 text-gray-400" />
              {driver.vehiclePlate}
            </div>
          </div>
          <div className="bg-gray-50 rounded-lg px-3 py-2">
            <p className="text-xs text-gray-500 mb-0.5">Location</p>
            <div className="flex items-center gap-1.5 font-medium text-gray-900 text-xs truncate">
              <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              {driver.latitude.toFixed(4)}, {driver.longitude.toFixed(4)}
            </div>
          </div>
        </div>

        {driver.currentRideId && (
          <div className="bg-blue-50 rounded-lg px-3 py-2 text-xs">
            <p className="font-medium text-blue-800">Current ride #{driver.currentRideId}</p>
            <p className="text-blue-600 truncate mt-0.5">{driver.customerName} · {driver.pickupAddress}</p>
          </div>
        )}

        <div>
          <label className="text-xs font-medium text-gray-600 mb-1.5 block">Change Status</label>
          <div className="flex gap-1.5">
            {STATUS_OPTIONS.map(s => (
              <button
                key={s}
                disabled={driver.status === s || updating === driver.id}
                onClick={() => onStatusChange(driver.id, s)}
                className={`flex-1 text-xs py-1.5 rounded-lg font-medium border transition-colors
                  ${driver.status === s
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  } disabled:opacity-50`}
              >
                {s.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function FleetOverview() {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(null);
  const [filter, setFilter] = useState('all');
  const toast = useToast();

  const fetchDrivers = useCallback(async () => {
    try {
      const res = await api.get('/drivers');
      setDrivers(res.data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDrivers();
    const interval = setInterval(fetchDrivers, 15000);
    return () => clearInterval(interval);
  }, [fetchDrivers]);

  const handleStatusChange = async (id, status) => {
    setUpdating(id);
    try {
      await api.patch(`/drivers/${id}/status`, { status });
      toast('Driver status updated', 'success');
      await fetchDrivers();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setUpdating(null);
    }
  };

  if (loading) return <PageLoader />;
  if (error) return (
    <div className="card card-body text-center text-red-600">
      <p className="mb-4">Failed to load fleet: {error}</p>
      <button onClick={fetchDrivers} className="btn-secondary mx-auto gap-2"><RefreshCw className="w-4 h-4" />Retry</button>
    </div>
  );

  const counts = {
    available: drivers.filter(d => d.status === 'available').length,
    on_trip: drivers.filter(d => d.status === 'on_trip').length,
    offline: drivers.filter(d => d.status === 'offline').length,
  };

  const filtered = filter === 'all' ? drivers : drivers.filter(d => d.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Fleet Overview</h1>
          <p className="text-sm text-gray-500 mt-0.5">{drivers.length} drivers total</p>
        </div>
        <button onClick={fetchDrivers} className="btn-secondary gap-2 text-sm">
          <RefreshCw className="w-4 h-4" />Refresh
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { key: 'available', label: 'Available', color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200' },
          { key: 'on_trip',   label: 'On Trip',   color: 'text-blue-700',    bg: 'bg-blue-50',    border: 'border-blue-200' },
          { key: 'offline',   label: 'Offline',   color: 'text-gray-600',    bg: 'bg-gray-50',    border: 'border-gray-200' },
        ].map(s => (
          <button
            key={s.key}
            onClick={() => setFilter(filter === s.key ? 'all' : s.key)}
            className={`card border p-4 text-center transition-shadow hover:shadow-md ${filter === s.key ? s.border + ' ring-2 ring-offset-1' : ''}`}
          >
            <p className={`text-2xl font-bold ${s.color}`}>{counts[s.key]}</p>
            <p className="text-sm text-gray-600 mt-0.5">{s.label}</p>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Users} title="No drivers found" description="No drivers match the selected filter." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(driver => (
            <DriverCard key={driver.id} driver={driver} onStatusChange={handleStatusChange} updating={updating} />
          ))}
        </div>
      )}
    </div>
  );
}
