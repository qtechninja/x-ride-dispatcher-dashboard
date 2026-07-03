import { useState, useEffect, useCallback } from 'react';
import { Clock, Search, DollarSign, MapPin, User, AlertCircle, RefreshCw, Car } from 'lucide-react';
import { api } from '../lib/api';
import { PageLoader } from '../components/ui/Loading';
import EmptyState from '../components/ui/EmptyState';
import { RideStatusBadge } from '../components/ui/Badge';
import { useToast } from '../components/ui/Toast';

function timeAgo(dateStr) {
  const diff = Math.floor((Date.now() - new Date(dateStr + 'Z')) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return new Date(dateStr + 'Z').toLocaleDateString();
}

function formatDate(dateStr) {
  return new Date(dateStr + 'Z').toLocaleString('en-US', {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true,
  });
}

export default function RideHistory() {
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [cancelling, setCancelling] = useState(null);
  const toast = useToast();

  const fetchRides = useCallback(async () => {
    try {
      const res = await api.get('/rides');
      setRides(res.data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchRides(); }, [fetchRides]);

  const handleCancel = async (id) => {
    if (!confirm('Cancel this ride?')) return;
    setCancelling(id);
    try {
      await api.patch(`/rides/${id}/status`, { status: 'cancelled' });
      toast('Ride cancelled', 'success');
      await fetchRides();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setCancelling(null);
    }
  };

  if (loading) return <PageLoader />;
  if (error) return (
    <div className="card card-body text-center text-red-600">
      <p className="mb-4">Failed to load history: {error}</p>
      <button onClick={fetchRides} className="btn-secondary mx-auto gap-2"><RefreshCw className="w-4 h-4" />Retry</button>
    </div>
  );

  const filtered = rides.filter(r => {
    const matchSearch = !search || [r.customerName, r.pickupAddress, r.dropoffAddress, r.driverName].some(
      v => v && v.toLowerCase().includes(search.toLowerCase())
    );
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const statuses = ['all', 'requested', 'assigned', 'en_route', 'completed', 'cancelled'];

  const stats = {
    total: rides.length,
    completed: rides.filter(r => r.status === 'completed').length,
    revenue: rides.filter(r => r.status === 'completed').reduce((s, r) => s + r.fareEstimate, 0),
    priority: rides.filter(r => r.priority).length,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Ride History</h1>
          <p className="text-sm text-gray-500 mt-0.5">All rides across the platform</p>
        </div>
        <button onClick={fetchRides} className="btn-secondary gap-2 text-sm">
          <RefreshCw className="w-4 h-4" />Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Rides',   value: stats.total,                color: 'text-gray-900' },
          { label: 'Completed',     value: stats.completed,            color: 'text-emerald-700' },
          { label: 'Revenue',       value: `$${stats.revenue.toFixed(2)}`, color: 'text-primary-700' },
          { label: 'Priority Rides',value: stats.priority,             color: 'text-amber-700' },
        ].map(s => (
          <div key={s.label} className="card card-body py-4">
            <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-body pb-4 border-b border-gray-100">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by customer, address, or driver…"
                className="input-field pl-9"
              />
            </div>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="input-field sm:w-44"
            >
              {statuses.map(s => (
                <option key={s} value={s}>{s === 'all' ? 'All Statuses' : s.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>
              ))}
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon={Clock} title="No rides found" description="Try adjusting your search or filter." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  {['ID', 'Customer', 'Route', 'Driver', 'Fare', 'Status', 'Time', ''].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(ride => (
                  <tr key={ride.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">#{ride.id}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        {ride.priority ? <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0" /> : <User className="w-3.5 h-3.5 text-gray-400 shrink-0" />}
                        <span className="font-medium text-gray-900 whitespace-nowrap">{ride.customerName}</span>
                      </div>
                      {ride.customerPhone && <p className="text-xs text-gray-400 mt-0.5 pl-5">{ride.customerPhone}</p>}
                    </td>
                    <td className="px-4 py-3 max-w-[180px]">
                      <div className="flex items-start gap-1">
                        <MapPin className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-gray-900 truncate">{ride.pickupAddress}</p>
                          <p className="text-gray-500 text-xs truncate">→ {ride.dropoffAddress}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {ride.driverName ? (
                        <div className="flex items-center gap-1.5">
                          <Car className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          <span className="text-gray-900 whitespace-nowrap">{ride.driverName}</span>
                        </div>
                      ) : (
                        <span className="text-gray-400 text-xs">Unassigned</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 font-semibold text-gray-900">
                        <DollarSign className="w-3.5 h-3.5 text-gray-400" />
                        {ride.fareEstimate.toFixed(2)}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <RideStatusBadge status={ride.status} />
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap" title={formatDate(ride.createdAt)}>
                      {timeAgo(ride.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      {(ride.status === 'requested' || ride.status === 'assigned') && (
                        <button
                          onClick={() => handleCancel(ride.id)}
                          disabled={cancelling === ride.id}
                          className="text-xs text-red-600 hover:text-red-800 font-medium transition-colors disabled:opacity-50"
                        >
                          {cancelling === ride.id ? 'Cancelling…' : 'Cancel'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
