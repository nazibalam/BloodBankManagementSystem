import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import type { Database, BloodType } from '../../lib/database.types';
import { BarChart3, Users, Building2, Droplet, AlertCircle, TrendingUp, Package } from 'lucide-react';
import { InventoryManager } from './InventoryManager';
import { RequestApproval } from './RequestApproval';
import { EmergencyAlertManager } from './EmergencyAlertManager';
import { AnalyticsDashboard } from './AnalyticsDashboard';

type BloodInventory = Database['public']['Tables']['blood_inventory']['Row'];

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'overview' | 'inventory' | 'requests' | 'alerts' | 'analytics'>('overview');
  const [stats, setStats] = useState({
    totalDonors: 0,
    totalHospitals: 0,
    pendingRequests: 0,
    activeAlerts: 0,
  });
  const [inventory, setInventory] = useState<BloodInventory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    const [donorsRes, hospitalsRes, requestsRes, alertsRes, inventoryRes] = await Promise.all([
      supabase.from('donors').select('id', { count: 'exact', head: true }),
      supabase.from('hospitals').select('id', { count: 'exact', head: true }),
      supabase.from('blood_requests').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase.from('emergency_alerts').select('id', { count: 'exact', head: true }).eq('is_active', true),
      supabase.from('blood_inventory').select('*').order('blood_type'),
    ]);

    setStats({
      totalDonors: donorsRes.count || 0,
      totalHospitals: hospitalsRes.count || 0,
      pendingRequests: requestsRes.count || 0,
      activeAlerts: alertsRes.count || 0,
    });

    if (inventoryRes.data) setInventory(inventoryRes.data);
    setLoading(false);
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'inventory', label: 'Inventory', icon: Package },
    { id: 'requests', label: 'Requests', icon: Building2 },
    { id: 'alerts', label: 'Alerts', icon: AlertCircle },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp },
  ];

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
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
        <p className="text-gray-600">Manage blood bank operations and monitor system health</p>
      </div>

      <div className="mb-8 border-b border-gray-200">
        <nav className="flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-1 py-4 border-b-2 font-semibold transition-colors ${
                  activeTab === tab.id
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Icon className="w-5 h-5" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {activeTab === 'overview' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg">
              <Users className="w-10 h-10 mb-3 opacity-90" />
              <div className="text-3xl font-bold mb-1">{stats.totalDonors}</div>
              <div className="text-blue-100 text-sm">Total Donors</div>
            </div>

            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white shadow-lg">
              <Building2 className="w-10 h-10 mb-3 opacity-90" />
              <div className="text-3xl font-bold mb-1">{stats.totalHospitals}</div>
              <div className="text-green-100 text-sm">Hospitals</div>
            </div>

            <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-6 text-white shadow-lg">
              <AlertCircle className="w-10 h-10 mb-3 opacity-90" />
              <div className="text-3xl font-bold mb-1">{stats.pendingRequests}</div>
              <div className="text-orange-100 text-sm">Pending Requests</div>
            </div>

            <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-2xl p-6 text-white shadow-lg">
              <Droplet className="w-10 h-10 mb-3 opacity-90" />
              <div className="text-3xl font-bold mb-1">{stats.activeAlerts}</div>
              <div className="text-red-100 text-sm">Active Alerts</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Blood Inventory Overview</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {inventory.map((item) => {
                const isCritical = item.units_available <= item.critical_level;
                return (
                  <div
                    key={item.id}
                    className={`p-4 rounded-xl border-2 ${
                      isCritical
                        ? 'bg-red-50 border-red-300'
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-2xl font-bold text-gray-900">{item.blood_type}</span>
                      {isCritical && <AlertCircle className="w-5 h-5 text-red-600" />}
                    </div>
                    <div className="text-3xl font-bold text-gray-900 mb-1">
                      {item.units_available}
                    </div>
                    <div className="text-xs text-gray-600">
                      units • {item.location}
                    </div>
                    {isCritical && (
                      <div className="mt-2 text-xs font-semibold text-red-600">
                        Critical Level
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {activeTab === 'inventory' && <InventoryManager onUpdate={loadStats} />}
      {activeTab === 'requests' && <RequestApproval onUpdate={loadStats} />}
      {activeTab === 'alerts' && <EmergencyAlertManager onUpdate={loadStats} />}
      {activeTab === 'analytics' && <AnalyticsDashboard />}
    </div>
  );
}
