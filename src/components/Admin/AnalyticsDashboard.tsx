import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { TrendingUp, Users, Droplet, Activity } from 'lucide-react';

export function AnalyticsDashboard() {
  const [stats, setStats] = useState({
    totalDonations: 0,
    totalUnitsCollected: 0,
    activeDonors: 0,
    requestFulfillmentRate: 0,
    donationsByBloodType: [] as { blood_type: string; count: number }[],
    recentDonations: [] as { date: string; count: number }[],
  });

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    const [donationsRes, activeDonorsRes, requestsRes, donationsByTypeRes] = await Promise.all([
      supabase.from('donation_history').select('*'),
      supabase.from('donors').select('id').eq('is_available', true),
      supabase.from('blood_requests').select('*'),
      supabase.from('donation_history').select('blood_type'),
    ]);

    const totalDonations = donationsRes.data?.length || 0;
    const totalUnits = donationsRes.data?.reduce((sum, d) => sum + d.units_donated, 0) || 0;
    const activeDonors = activeDonorsRes.count || 0;

    const requests = requestsRes.data || [];
    const fulfillmentRate = requests.length > 0
      ? (requests.filter(r => r.status === 'fulfilled').length / requests.length) * 100
      : 0;

    const bloodTypeMap = new Map<string, number>();
    donationsByTypeRes.data?.forEach(d => {
      bloodTypeMap.set(d.blood_type, (bloodTypeMap.get(d.blood_type) || 0) + 1);
    });

    const donationsByBloodType = Array.from(bloodTypeMap.entries())
      .map(([blood_type, count]) => ({ blood_type, count }))
      .sort((a, b) => b.count - a.count);

    const last30Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date.toISOString().split('T')[0];
    });

    const recentDonations = last30Days.map(date => {
      const count = donationsRes.data?.filter(d =>
        d.donation_date === date
      ).length || 0;
      return { date, count };
    });

    setStats({
      totalDonations,
      totalUnitsCollected: totalUnits,
      activeDonors,
      requestFulfillmentRate: Math.round(fulfillmentRate),
      donationsByBloodType,
      recentDonations,
    });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Analytics & Insights</h2>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg">
          <Droplet className="w-10 h-10 mb-3 opacity-90" />
          <div className="text-3xl font-bold mb-1">{stats.totalDonations}</div>
          <div className="text-blue-100 text-sm">Total Donations</div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white shadow-lg">
          <Activity className="w-10 h-10 mb-3 opacity-90" />
          <div className="text-3xl font-bold mb-1">{stats.totalUnitsCollected}</div>
          <div className="text-green-100 text-sm">Units Collected</div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-6 text-white shadow-lg">
          <Users className="w-10 h-10 mb-3 opacity-90" />
          <div className="text-3xl font-bold mb-1">{stats.activeDonors}</div>
          <div className="text-orange-100 text-sm">Active Donors</div>
        </div>

        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-2xl p-6 text-white shadow-lg">
          <TrendingUp className="w-10 h-10 mb-3 opacity-90" />
          <div className="text-3xl font-bold mb-1">{stats.requestFulfillmentRate}%</div>
          <div className="text-red-100 text-sm">Fulfillment Rate</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Donations by Blood Type</h3>
          <div className="space-y-3">
            {stats.donationsByBloodType.map(({ blood_type, count }) => {
              const maxCount = Math.max(...stats.donationsByBloodType.map(d => d.count), 1);
              const percentage = (count / maxCount) * 100;
              return (
                <div key={blood_type}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold text-gray-700">{blood_type}</span>
                    <span className="text-sm text-gray-600">{count} donations</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-red-600 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
            {stats.donationsByBloodType.length === 0 && (
              <p className="text-gray-500 text-center py-8">No donation data available</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Recent Donation Trend (7 Days)</h3>
          <div className="space-y-3">
            {stats.recentDonations.map(({ date, count }) => {
              const maxCount = Math.max(...stats.recentDonations.map(d => d.count), 1);
              const percentage = maxCount > 0 ? (count / maxCount) * 100 : 0;
              return (
                <div key={date}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold text-gray-700">
                      {new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                    <span className="text-sm text-gray-600">{count} donations</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Key Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h4 className="font-semibold text-blue-900 mb-2">Donor Engagement</h4>
            <p className="text-sm text-blue-800">
              {stats.activeDonors > 0
                ? `${stats.activeDonors} donors are currently available and ready to help save lives.`
                : 'Encourage more donors to mark themselves as available.'}
            </p>
          </div>
          <div className="p-4 bg-green-50 rounded-lg border border-green-200">
            <h4 className="font-semibold text-green-900 mb-2">Collection Efficiency</h4>
            <p className="text-sm text-green-800">
              {stats.totalDonations > 0
                ? `Average of ${(stats.totalUnitsCollected / stats.totalDonations).toFixed(1)} units per donation.`
                : 'Start collecting donations to see efficiency metrics.'}
            </p>
          </div>
          <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
            <h4 className="font-semibold text-orange-900 mb-2">Request Management</h4>
            <p className="text-sm text-orange-800">
              {stats.requestFulfillmentRate >= 80
                ? 'Excellent request fulfillment rate! Keep up the great work.'
                : 'Consider improving inventory management to fulfill more requests.'}
            </p>
          </div>
          <div className="p-4 bg-red-50 rounded-lg border border-red-200">
            <h4 className="font-semibold text-red-900 mb-2">Blood Type Distribution</h4>
            <p className="text-sm text-red-800">
              {stats.donationsByBloodType.length > 0
                ? `Most donated type: ${stats.donationsByBloodType[0]?.blood_type || 'N/A'}`
                : 'No donation data available yet.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
