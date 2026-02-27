import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import type { Database, BloodType, UrgencyLevel } from '../../lib/database.types';
import { Building2, Plus, Clock, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

type Hospital = Database['public']['Tables']['hospitals']['Row'];
type BloodRequest = Database['public']['Tables']['blood_requests']['Row'];

export function HospitalDashboard() {
  const { user, profile } = useAuth();
  const [hospital, setHospital] = useState<Hospital | null>(null);
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    bloodType: 'O+' as BloodType,
    unitsRequested: 1,
    urgencyLevel: 'routine' as UrgencyLevel,
    reason: '',
  });

  useEffect(() => {
    loadHospitalData();
  }, [user]);

  const loadHospitalData = async () => {
    if (!user) return;

    const [hospitalRes, requestsRes] = await Promise.all([
      supabase.from('hospitals').select('*').eq('id', user.id).maybeSingle(),
      supabase.from('blood_requests').select('*').eq('hospital_id', user.id).order('created_at', { ascending: false }),
    ]);

    if (hospitalRes.data) setHospital(hospitalRes.data);
    if (requestsRes.data) setRequests(requestsRes.data);
    setLoading(false);
  };

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const { error } = await supabase.from('blood_requests').insert({
      hospital_id: user.id,
      blood_type: formData.bloodType,
      units_requested: formData.unitsRequested,
      urgency_level: formData.urgencyLevel,
      reason: formData.reason || null,
    });

    if (!error) {
      setShowRequestForm(false);
      setFormData({
        bloodType: 'O+',
        unitsRequested: 1,
        urgencyLevel: 'routine',
        reason: '',
      });
      loadHospitalData();
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-600" />;
      case 'approved':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'fulfilled':
        return <CheckCircle className="w-5 h-5 text-blue-600" />;
      case 'rejected':
        return <XCircle className="w-5 h-5 text-red-600" />;
      default:
        return null;
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'urgent':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      default:
        return 'bg-blue-100 text-blue-800 border-blue-300';
    }
  };

  const bloodTypes: BloodType[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">{hospital?.hospital_name}</h1>
          <p className="text-gray-600">Manage your blood requests and inventory needs</p>
          {!hospital?.is_verified && (
            <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 bg-yellow-50 border border-yellow-300 rounded-full">
              <AlertTriangle className="w-4 h-4 text-yellow-600" />
              <span className="text-sm text-yellow-800 font-semibold">Pending Verification</span>
            </div>
          )}
        </div>
        <button
          onClick={() => setShowRequestForm(true)}
          className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-colors shadow-lg"
        >
          <Plus className="w-5 h-5" />
          New Request
        </button>
      </div>

      {showRequestForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">New Blood Request</h2>
            <form onSubmit={handleSubmitRequest} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Blood Type
                </label>
                <select
                  value={formData.bloodType}
                  onChange={(e) => setFormData({ ...formData, bloodType: e.target.value as BloodType })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                >
                  {bloodTypes.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Units Requested
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.unitsRequested}
                  onChange={(e) => setFormData({ ...formData, unitsRequested: parseInt(e.target.value) })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Urgency Level
                </label>
                <select
                  value={formData.urgencyLevel}
                  onChange={(e) => setFormData({ ...formData, urgencyLevel: e.target.value as UrgencyLevel })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                >
                  <option value="routine">Routine</option>
                  <option value="urgent">Urgent</option>
                  <option value="critical">Critical</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Reason (Optional)
                </label>
                <textarea
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="Describe the need for this blood request..."
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowRequestForm(false)}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-colors"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        {['pending', 'approved', 'fulfilled', 'rejected'].map((status) => {
          const count = requests.filter((r) => r.status === status).length;
          return (
            <div key={status} className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
              <div className="flex items-center justify-between mb-2">
                {getStatusIcon(status)}
                <span className="text-3xl font-bold text-gray-900">{count}</span>
              </div>
              <h3 className="text-sm font-semibold text-gray-600 capitalize">{status}</h3>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Request History</h2>
        {requests.length > 0 ? (
          <div className="space-y-4">
            {requests.map((request) => (
              <div
                key={request.id}
                className="p-5 border border-gray-200 rounded-xl hover:border-red-300 transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-red-50 rounded-lg">
                      <Building2 className="w-6 h-6 text-red-600" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xl font-bold text-gray-900">{request.blood_type}</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${getUrgencyColor(request.urgency_level)}`}>
                          {request.urgency_level}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{request.units_requested} units requested</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(request.status)}
                    <span className="text-sm font-semibold text-gray-900 capitalize">{request.status}</span>
                  </div>
                </div>
                {request.reason && (
                  <p className="text-sm text-gray-700 mb-3 ml-14">{request.reason}</p>
                )}
                <div className="flex items-center gap-4 text-xs text-gray-500 ml-14">
                  <span>Requested: {new Date(request.created_at).toLocaleDateString()}</span>
                  {request.approved_at && (
                    <span>Approved: {new Date(request.approved_at).toLocaleDateString()}</span>
                  )}
                  {request.fulfilled_at && (
                    <span>Fulfilled: {new Date(request.fulfilled_at).toLocaleDateString()}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No requests yet. Create your first blood request to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
}
