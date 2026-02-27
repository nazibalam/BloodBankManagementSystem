import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import type { Database } from '../../lib/database.types';
import { Droplet, MapPin, Calendar, Award, Bell, TrendingUp, AlertCircle } from 'lucide-react';

type Donor = Database['public']['Tables']['donors']['Row'];
type DonationHistory = Database['public']['Tables']['donation_history']['Row'];
type EmergencyAlert = Database['public']['Tables']['emergency_alerts']['Row'];

export function DonorDashboard() {
  const { user, profile } = useAuth();
  const [donor, setDonor] = useState<Donor | null>(null);
  const [donations, setDonations] = useState<DonationHistory[]>([]);
  const [alerts, setAlerts] = useState<EmergencyAlert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDonorData();
  }, [user]);

  const loadDonorData = async () => {
    if (!user) return;

    const [donorRes, donationsRes, alertsRes] = await Promise.all([
      supabase.from('donors').select('*').eq('id', user.id).maybeSingle(),
      supabase.from('donation_history').select('*').eq('donor_id', user.id).order('donation_date', { ascending: false }).limit(5),
      supabase.from('emergency_alerts').select('*').eq('is_active', true).order('created_at', { ascending: false }).limit(3),
    ]);

    if (donorRes.data) setDonor(donorRes.data);
    if (donationsRes.data) setDonations(donationsRes.data);
    if (alertsRes.data) setAlerts(alertsRes.data);
    setLoading(false);
  };

  const toggleAvailability = async () => {
    if (!donor) return;

    const { error } = await supabase
      .from('donors')
      .update({ is_available: !donor.is_available })
      .eq('id', donor.id);

    if (!error) {
      setDonor({ ...donor, is_available: !donor.is_available });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Welcome back, {profile?.full_name}!</h1>
        <p className="text-gray-600">Your contribution is saving lives every day</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <Droplet className="w-12 h-12 opacity-90" />
            <span className="text-3xl font-bold">{donor?.blood_type}</span>
          </div>
          <h3 className="text-lg font-semibold mb-1">Blood Type</h3>
          <p className="text-red-100 text-sm">Universal compatibility info</p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <TrendingUp className="w-12 h-12 text-green-600" />
            <span className="text-3xl font-bold text-gray-900">{donor?.total_donations || 0}</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">Total Donations</h3>
          <p className="text-gray-500 text-sm">Lives potentially saved: {(donor?.total_donations || 0) * 3}</p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <Calendar className="w-12 h-12 text-blue-600" />
            <span className="text-sm font-semibold text-gray-900">
              {donor?.last_donation_date
                ? new Date(donor.last_donation_date).toLocaleDateString()
                : 'Never'}
            </span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">Last Donation</h3>
          <p className="text-gray-500 text-sm">Next eligible in 56 days</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {alerts.length > 0 && (
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
              <div className="flex items-center gap-2 mb-4">
                <Bell className="w-5 h-5 text-red-600" />
                <h2 className="text-xl font-bold text-gray-900">Emergency Alerts</h2>
              </div>
              <div className="space-y-3">
                {alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="p-4 bg-red-50 border border-red-200 rounded-lg"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                        <span className="font-bold text-red-900">{alert.blood_type} Blood Needed</span>
                      </div>
                      <span className="text-xs text-red-600 font-semibold">URGENT</span>
                    </div>
                    <p className="text-sm text-gray-700 mb-2">{alert.message}</p>
                    <div className="flex items-center gap-4 text-xs text-gray-600">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {alert.location}
                      </span>
                      <span>{alert.units_needed} units needed</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Donation History</h2>
            {donations.length > 0 ? (
              <div className="space-y-3">
                {donations.map((donation) => (
                  <div
                    key={donation.id}
                    className="p-4 border border-gray-200 rounded-lg hover:border-red-300 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Droplet className="w-5 h-5 text-red-600" />
                        <span className="font-semibold text-gray-900">{donation.blood_type}</span>
                      </div>
                      <span className="text-sm text-gray-600">
                        {new Date(donation.donation_date).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span>{donation.units_donated} unit(s)</span>
                      {donation.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {donation.location}
                        </span>
                      )}
                    </div>
                    {donation.notes && (
                      <p className="mt-2 text-sm text-gray-500">{donation.notes}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No donation history yet. Start saving lives today!</p>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Availability Status</h2>
            <div className="mb-4">
              <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${
                donor?.is_available
                  ? 'bg-green-100 text-green-800'
                  : 'bg-gray-100 text-gray-800'
              }`}>
                <div className={`w-2 h-2 rounded-full ${
                  donor?.is_available ? 'bg-green-600' : 'bg-gray-600'
                }`}></div>
                <span className="font-semibold text-sm">
                  {donor?.is_available ? 'Available' : 'Unavailable'}
                </span>
              </div>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              {donor?.is_available
                ? 'You will be notified about emergency requests in your area.'
                : 'You won\'t receive notifications until you mark yourself as available.'}
            </p>
            <button
              onClick={toggleAvailability}
              className={`w-full py-3 px-4 font-semibold rounded-lg transition-colors duration-200 ${
                donor?.is_available
                  ? 'bg-gray-200 hover:bg-gray-300 text-gray-800'
                  : 'bg-red-600 hover:bg-red-700 text-white'
              }`}
            >
              {donor?.is_available ? 'Mark as Unavailable' : 'Mark as Available'}
            </button>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Your Achievements</h2>
            <div className="space-y-3">
              {donor?.badges && donor.badges.length > 0 ? (
                donor.badges.map((badge, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                    <Award className="w-6 h-6 text-yellow-600" />
                    <span className="font-semibold text-gray-900">{badge}</span>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-sm">Complete donations to earn badges!</p>
              )}
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg">
            <MapPin className="w-10 h-10 mb-3 opacity-90" />
            <h3 className="text-lg font-semibold mb-2">Your Location</h3>
            <p className="text-blue-100 text-sm mb-1">
              {donor?.city && donor?.state
                ? `${donor.city}, ${donor.state}`
                : 'Location not set'}
            </p>
            <p className="text-blue-200 text-xs">
              Update your location to receive relevant alerts
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
