import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import type { Database, BloodType } from '../../lib/database.types';
import { AlertCircle, Plus, CheckCircle } from 'lucide-react';

type EmergencyAlert = Database['public']['Tables']['emergency_alerts']['Row'];

interface EmergencyAlertManagerProps {
  onUpdate: () => void;
}

export function EmergencyAlertManager({ onUpdate }: EmergencyAlertManagerProps) {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<EmergencyAlert[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    bloodType: 'O+' as BloodType,
    unitsNeeded: 1,
    location: '',
    city: '',
    radiusKm: 50,
    message: '',
  });

  useEffect(() => {
    loadAlerts();
  }, []);

  const loadAlerts = async () => {
    const { data } = await supabase
      .from('emergency_alerts')
      .select('*')
      .order('created_at', { ascending: false });

    if (data) setAlerts(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    await supabase.from('emergency_alerts').insert({
      blood_type: formData.bloodType,
      units_needed: formData.unitsNeeded,
      location: formData.location,
      city: formData.city || null,
      radius_km: formData.radiusKm,
      message: formData.message,
      created_by: user.id,
    });

    setShowForm(false);
    setFormData({
      bloodType: 'O+',
      unitsNeeded: 1,
      location: '',
      city: '',
      radiusKm: 50,
      message: '',
    });
    loadAlerts();
    onUpdate();
  };

  const handleResolve = async (alertId: string) => {
    await supabase
      .from('emergency_alerts')
      .update({
        is_active: false,
        resolved_at: new Date().toISOString(),
      })
      .eq('id', alertId);

    loadAlerts();
    onUpdate();
  };

  const bloodTypes: BloodType[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Emergency Alert Management</h2>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-colors"
        >
          <Plus className="w-5 h-5" />
          Create Alert
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Create Emergency Alert</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Blood Type Needed
              </label>
              <select
                value={formData.bloodType}
                onChange={(e) => setFormData({ ...formData, bloodType: e.target.value as BloodType })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
              >
                {bloodTypes.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Units Needed
              </label>
              <input
                type="number"
                min="1"
                value={formData.unitsNeeded}
                onChange={(e) => setFormData({ ...formData, unitsNeeded: parseInt(e.target.value) })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Location
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                required
                placeholder="Hospital or location name"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                City
              </label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                placeholder="City name"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Notification Radius (km)
              </label>
              <input
                type="number"
                min="1"
                value={formData.radiusKm}
                onChange={(e) => setFormData({ ...formData, radiusKm: parseInt(e.target.value) })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Alert Message
              </label>
              <textarea
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                required
                placeholder="Describe the emergency situation..."
              />
            </div>

            <div className="md:col-span-2 flex gap-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg"
              >
                Create Alert
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {alerts.length > 0 ? (
          alerts.map((alert) => (
            <div
              key={alert.id}
              className={`rounded-xl p-6 shadow-lg border-2 ${
                alert.is_active
                  ? 'bg-red-50 border-red-300'
                  : 'bg-gray-50 border-gray-300'
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <AlertCircle className={`w-8 h-8 ${alert.is_active ? 'text-red-600' : 'text-gray-400'}`} />
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-2xl font-bold text-gray-900">{alert.blood_type}</span>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        alert.is_active
                          ? 'bg-red-600 text-white'
                          : 'bg-gray-400 text-white'
                      }`}>
                        {alert.is_active ? 'ACTIVE' : 'RESOLVED'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      {alert.units_needed} units needed • {alert.location}
                      {alert.city && `, ${alert.city}`}
                    </p>
                  </div>
                </div>
                {alert.is_active && (
                  <button
                    onClick={() => handleResolve(alert.id)}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Resolve
                  </button>
                )}
              </div>

              <div className="p-3 bg-white rounded-lg mb-3">
                <p className="text-sm text-gray-700">{alert.message}</p>
              </div>

              <div className="flex items-center justify-between text-xs text-gray-600">
                <span>Radius: {alert.radius_km} km</span>
                <span>Created: {new Date(alert.created_at).toLocaleString()}</span>
                {alert.resolved_at && (
                  <span>Resolved: {new Date(alert.resolved_at).toLocaleString()}</span>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
            <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No emergency alerts created yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
