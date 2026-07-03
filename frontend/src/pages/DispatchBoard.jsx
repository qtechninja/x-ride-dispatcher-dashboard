import { useState, useEffect, useCallback } from 'react';
import { MapPin, User, DollarSign, AlertCircle, Zap, ChevronRight, RefreshCw, Activity } from 'lucide-react';
import { api } from '../lib/api';
import { PageLoader } from '../components/ui/Loading';
import EmptyState from '../components/ui/EmptyState';
import { RideStatusBadge } from '../components/ui/Badge';
import { useToast } from '../components/ui/Toast';

const COLUMNS = [
  { status: 'requested', label: 'Requested',  color: 'amber' },
  { status: 'assigned',  label: 'Assigned',   color: 'blue' },
  { status: 'en_route',  label: 'En Route',   color: 'violet' },
  { status: 'completed', label: 'Completed',  color: 'emerald' },
];

const colorMap = {
  amber:   { header: 'bg-amber-50 border-amber-200 text-amber-800',   dot: 'bg-amber-400',   count: 'bg-amber-100 text-amber-700' },
  blue:    { header: 'bg-blue-50 border-blue-200 text-blue-800',      dot: 'bg-blue-400',    count: 'bg-blue-100 text-blue-700' },
  violet:  { header: 'bg-violet-50 border-violet-200 text-violet-800',dot: 'bg-violet-400',  count: 'bg-violet-100 text-violet-700' },
  emerald: { header: 'bg-emerald-50 border-emerald-200 text-emerald-800', dot: 'bg-emerald-400', count: 'bg-emerald-100 text-emerald-700' },
};

function timeAgo(dateStr) {
  const diff = Math.floor((Date.now() - new Date(dateStr + 'Z')) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

function RideCard({ ride, onAssign, onStatusChange, assigning }) {
  return (
    <div className={`card transition-shadow duration-200 hover:shadow-md ${ride.priority ? 'ring-2 ring-amber-400' : ''}`}>
      <div className="card-body p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {ride.priority ? <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" /> : <User className="w-4 h-4 text-gray-400 shrink-0" />}
            <span className="font-semibold text-gray-900 text-sm truncate">{ride.customerName}</span>
          </div>
          <span className="text-xs text-gray-400 shrink-0">{timeAgo(ride.createdAt)}</span>
        </div>

        <div className="space-y-1.5 text-xs text-gray-600">
          <div className="flex items-start gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
            <span className="line-clamp-2">{ride.pickupAddress}</span>
          </div>
          <div className="flex items-start gap-1.5">
            <ChevronRight className="w-3.5 h-3.5 text-gray-400 mt-0.5 shrink-0" />
            <span className="line-clamp-2">{ride.dropoffAddress}</span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 text-sm font-semibold text-gray-900">
            <DollarSign className="w-3.5 h-3.5 text-gray-400" />
            {ride.fareEstimate.toFixed(2)}
          </div>
          {ride.driverName && (
            <span className="text-xs text-primary-700 bg-primary-50 px-2 py-0.5 rounded-full truncate max-w-[120px]">
              {ride.driverName}
            </span>
          )}
        </div>

        {ride.status === 'requested' && (
          <button
            onClick={() => onAssign(ride.id)}
            disabled={assigning === ride.id}
            className="btn-primary w-full text-xs py-2 gap-1.5"
          >
            <Zap className="w-3.5 h-3.5" />
            {assigning === ride.id ? 'Assigning…' : 'Auto-Assign Driver'}
          </button>
        )}

        {ride.status === 'assigned' && (
          <button
            onClick={() => onStatusChange(ride.id, 'en_route')}
            className="btn-secondary w-full text-xs py-2"
          >
            Mark En Route
          </button>
        )}

        {ride.status === 'en_route' && (
          <button
            onClick={() => onStatusChange(ride.id, 'completed')}
            className="w-full text-xs py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
          >
            Complete Ride
          </button>
        )}
      </div>
    </div>
  );
}

export default function DispatchBoard() {
  const [rides, setRides] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [assigning, setAssigning] = useState(null);
  const toast = useToast();

  const fetchData = useCallback(async () => {
    try {
      const [ridesRes, activityRes] = await Promise.all([
        api.get('/rides'),
        api.get('/activity?limit=10'),
      ]);
      setRides(ridesRes.data);
      setActivity(activityRes.data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleAssign = async (rideId) => {
    setAssigning(rideId);
    try {
      await api.post(`/rides/${rideId}/assign`, {});
      toast('Driver assigned successfully', 'success');
      await fetchData();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setAssigning(null);
    }
  };

  const handleStatusChange = async (rideId, status) => {
    try {
      await api.patch(`/rides/${rideId}/status`, { status });
      toast(`Ride updated to ${status.replace('_', ' ')}`, 'success');
      await fetchData();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const eventLabel = (e) => {
    const labels = {
      ride_requested: 'New ride requested',
      ride_assigned:  'Driver assigned',
      ride_en_route:  'Driver en route',
      ride_completed: 'Ride completed',
      ride_cancelled: 'Ride cancelled',
      driver_added:   'Driver added',
      driver_status_changed: 'Driver status changed',
    };
    return labels[e.event] || e.event.replace(/_/g, ' ');
  };

  if (loading) return <PageLoader />;
  if (error) return (
    <div className="card card-body text-center text-red-600">
      <p className="mb-4">Failed to load dispatch board: {error}</p>
      <button onClick={fetchData} className="btn-secondary mx-auto gap-2"><RefreshCw className="w-4 h-4" />Retry</button>
    </div>
  );

  const boardRides = rides.filter(r => r.status !== 'cancelled');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dispatch Board</h1>
          <p className="text-sm text-gray-500 mt-0.5">Live ride pipeline — updates every 15s</p>
        </div>
        <button onClick={fetchData} className="btn-secondary gap-2 text-sm">
          <RefreshCw className="w-4 h-4" />Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {COLUMNS.map(col => {
          const colRides = boardRides.filter(r => r.status === col.status);
          const c = colorMap[col.color];
          return (
            <div key={col.status} className="flex flex-col gap-3">
              <div className={`flex items-center justify-between px-3 py-2.5 rounded-lg border ${c.header}`}>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${c.dot}`} />
                  <span className="text-sm font-semibold">{col.label}</span>
                </div>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${c.count}`}>{colRides.length}</span>
              </div>
              {colRides.length === 0 ? (
                <div className="card card-body flex items-center justify-center py-8 text-gray-400 text-sm">
                  No rides
                </div>
              ) : (
                colRides.map(ride => (
                  <RideCard
                    key={ride.id}
                    ride={ride}
                    onAssign={handleAssign}
                    onStatusChange={handleStatusChange}
                    assigning={assigning}
                  />
                ))
              )}
            </div>
          );
        })}
      </div>

      <div className="card">
        <div className="card-body">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-5 h-5 text-primary-600" />
            <h2 className="text-lg font-semibold text-gray-900">Activity Feed</h2>
          </div>
          {activity.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-4">No activity yet</p>
          ) : (
            <div className="space-y-3">
              {activity.map(e => (
                <div key={e.id} className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-primary-400 mt-2 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-medium text-gray-900">{eventLabel(e)}</span>
                      <span className="text-xs text-gray-400 shrink-0">{timeAgo(e.createdAt)}</span>
                    </div>
                    {(e.customerName || e.driverName) && (
                      <p className="text-xs text-gray-500 mt-0.5">
                        {[e.customerName, e.driverName].filter(Boolean).join(' · ')}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
