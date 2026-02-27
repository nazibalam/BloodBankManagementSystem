import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LoginForm } from './components/Auth/LoginForm';
import { RegisterForm } from './components/Auth/RegisterForm';
import { DonorDashboard } from './components/Donor/DonorDashboard';
import { HospitalDashboard } from './components/Hospital/HospitalDashboard';
import { AdminDashboard } from './components/Admin/AdminDashboard';
import { Droplet, LogOut } from 'lucide-react';

function AuthenticatedApp() {
  const { user, profile, signOut, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-red-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user || !profile) {
    return <AuthScreen />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-red-50">
      <nav className="bg-white shadow-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-600 rounded-lg">
                <Droplet className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">BloodBank</h1>
                <p className="text-xs text-gray-600">
                  {profile.role === 'donor' && 'Donor Portal'}
                  {profile.role === 'hospital' && 'Hospital Portal'}
                  {profile.role === 'admin' && 'Admin Portal'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-900">{profile.full_name}</p>
                <p className="text-xs text-gray-600">{profile.email}</p>
              </div>
              <button
                onClick={signOut}
                className="flex items-center gap-2 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main>
        {profile.role === 'donor' && <DonorDashboard />}
        {profile.role === 'hospital' && <HospitalDashboard />}
        {profile.role === 'admin' && <AdminDashboard />}
      </main>

      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="text-center text-gray-600 text-sm">
            <p className="mb-2">
              <span className="font-semibold text-red-600">BloodBank Management System</span> - Connecting donors with those in need
            </p>
            <p className="text-xs text-gray-500">
              Every donation saves up to 3 lives. Thank you for being a hero.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function AuthScreen() {
  const [showLogin, setShowLogin] = useState(true);

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-red-50 flex flex-col items-center justify-center p-4">
      <div className="mb-8 text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="p-3 bg-red-600 rounded-2xl shadow-lg">
            <Droplet className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-5xl font-bold text-gray-900">BloodBank</h1>
        </div>
        <p className="text-lg text-gray-600 max-w-md">
          Comprehensive blood bank management system connecting donors, hospitals, and administrators
        </p>
      </div>

      {showLogin ? (
        <LoginForm onToggleForm={() => setShowLogin(false)} />
      ) : (
        <RegisterForm onToggleForm={() => setShowLogin(true)} />
      )}

      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl">
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 text-center">
          <div className="p-3 bg-red-100 rounded-full w-fit mx-auto mb-3">
            <Droplet className="w-8 h-8 text-red-600" />
          </div>
          <h3 className="font-bold text-gray-900 mb-2">For Donors</h3>
          <p className="text-sm text-gray-600">
            Register, track donations, and respond to emergency alerts
          </p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 text-center">
          <div className="p-3 bg-blue-100 rounded-full w-fit mx-auto mb-3">
            <Droplet className="w-8 h-8 text-blue-600" />
          </div>
          <h3 className="font-bold text-gray-900 mb-2">For Hospitals</h3>
          <p className="text-sm text-gray-600">
            Request blood units and manage inventory needs
          </p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 text-center">
          <div className="p-3 bg-green-100 rounded-full w-fit mx-auto mb-3">
            <Droplet className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="font-bold text-gray-900 mb-2">For Admins</h3>
          <p className="text-sm text-gray-600">
            Manage operations, approve requests, and monitor analytics
          </p>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AuthenticatedApp />
    </AuthProvider>
  );
}

export default App;
