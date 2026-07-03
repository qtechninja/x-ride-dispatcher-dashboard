import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, User, Phone, DollarSign, AlertCircle, CheckCircle } from 'lucide-react';
import { api } from '../lib/api';
import { useToast } from '../components/ui/Toast';

const FARE_PRESETS = [
  { label: 'Short (<5 mi)',  value: 9.50 },
  { label: 'Medium (5-15)', value: 18.00 },
  { label: 'Long (15+ mi)', value: 35.00 },
  { label: 'Airport',        value: 42.00 },
];

const initialForm = {
  customerName: '',
  customerPhone: '',
  pickupAddress: '',
  dropoffAddress: '',
  fareEstimate: '',
  priority: false,
};

function validate(form) {
  const errors = {};
  if (!form.customerName.trim()) errors.customerName = 'Customer name is required';
  if (!form.pickupAddress.trim()) errors.pickupAddress = 'Pickup address is required';
  if (!form.dropoffAddress.trim()) errors.dropoffAddress = 'Dropoff address is required';
  if (form.fareEstimate && isNaN(parseFloat(form.fareEstimate))) errors.fareEstimate = 'Enter a valid fare amount';
  if (form.fareEstimate && parseFloat(form.fareEstimate) < 0) errors.fareEstimate = 'Fare cannot be negative';
  return errors;
}

function FieldError({ msg }) {
  if (!msg) return null;
  return <p className="text-xs text-red-600 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{msg}</p>;
}

export default function BookRide() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);
  const toast = useToast();
  const navigate = useNavigate();

  const set = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => { const n = { ...prev }; delete n[field]; return n; });
  };

  const setFarePreset = (val) => {
    setForm(prev => ({ ...prev, fareEstimate: String(val) }));
    if (errors.fareEstimate) setErrors(prev => { const n = { ...prev }; delete n.fareEstimate; return n; });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSubmitting(true);
    try {
      const res = await api.post('/rides', {
        ...form,
        fareEstimate: parseFloat(form.fareEstimate) || 0,
      });
      setSuccess(res.data);
      toast('Ride booked successfully!', 'success');
      setForm(initialForm);
      setErrors({});
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Book a Ride</h1>
        <p className="text-sm text-gray-500 mt-0.5">Submit a new ride request to the dispatch queue</p>
      </div>

      {success && (
        <div className="card border-emerald-200 bg-emerald-50">
          <div className="card-body py-4 flex items-center gap-4">
            <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center shrink-0">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-emerald-900">Ride #{success.id} booked for {success.customerName}</p>
              <p className="text-sm text-emerald-700 mt-0.5">{success.pickupAddress} → {success.dropoffAddress}</p>
            </div>
            <button onClick={() => navigate('/')} className="btn-secondary text-xs py-1.5 px-3">View Board</button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card">
        <div className="card-body space-y-6">
          <div>
            <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <User className="w-4 h-4 text-primary-600" />Customer Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.customerName}
                  onChange={set('customerName')}
                  placeholder="e.g. Alex Johnson"
                  className={`input-field ${errors.customerName ? 'border-red-400 focus:ring-red-400 focus:border-red-400' : ''}`}
                />
                <FieldError msg={errors.customerName} />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Phone Number</label>
                <input
                  type="tel"
                  value={form.customerPhone}
                  onChange={set('customerPhone')}
                  placeholder="(555) 000-0000"
                  className="input-field"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-6">
            <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary-600" />Trip Details
            </h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">
                  Pickup Address <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500 pointer-events-none" />
                  <input
                    type="text"
                    value={form.pickupAddress}
                    onChange={set('pickupAddress')}
                    placeholder="123 Main St, New York, NY"
                    className={`input-field pl-9 ${errors.pickupAddress ? 'border-red-400 focus:ring-red-400 focus:border-red-400' : ''}`}
                  />
                </div>
                <FieldError msg={errors.pickupAddress} />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">
                  Dropoff Address <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-red-500 pointer-events-none" />
                  <input
                    type="text"
                    value={form.dropoffAddress}
                    onChange={set('dropoffAddress')}
                    placeholder="456 Park Ave, New York, NY"
                    className={`input-field pl-9 ${errors.dropoffAddress ? 'border-red-400 focus:ring-red-400 focus:border-red-400' : ''}`}
                  />
                </div>
                <FieldError msg={errors.dropoffAddress} />
              </div>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-6">
            <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-primary-600" />Fare & Priority
            </h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Fare Estimate (USD)</label>
                <div className="flex gap-2 flex-wrap mb-2">
                  {FARE_PRESETS.map(p => (
                    <button
                      key={p.value}
                      type="button"
                      onClick={() => setFarePreset(p.value)}
                      className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                        form.fareEstimate === String(p.value)
                          ? 'bg-primary-50 border-primary-400 text-primary-700'
                          : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      {p.label} — ${p.value.toFixed(2)}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.fareEstimate}
                    onChange={set('fareEstimate')}
                    placeholder="0.00"
                    className={`input-field pl-9 ${errors.fareEstimate ? 'border-red-400 focus:ring-red-400 focus:border-red-400' : ''}`}
                  />
                </div>
                <FieldError msg={errors.fareEstimate} />
              </div>

              <label className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-colors
                ${form.priority ? 'border-amber-400 bg-amber-50' : 'border-gray-200 bg-white hover:border-gray-300'}`}>
                <input
                  type="checkbox"
                  checked={form.priority}
                  onChange={set('priority')}
                  className="w-4 h-4 rounded border-gray-300 text-amber-500 focus:ring-amber-400"
                />
                <div>
                  <div className="flex items-center gap-1.5 font-medium text-gray-900 text-sm">
                    <AlertCircle className="w-4 h-4 text-amber-500" />
                    Mark as Priority Ride
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">Priority rides appear highlighted on the dispatch board</p>
                </div>
              </label>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-6 flex gap-3 justify-end">
            <button type="button" onClick={() => { setForm(initialForm); setErrors({}); setSuccess(null); }} className="btn-secondary">
              Clear
            </button>
            <button type="submit" disabled={submitting} className="btn-primary gap-2">
              {submitting ? 'Booking…' : 'Book Ride'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
