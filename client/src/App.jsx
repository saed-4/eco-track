
import { Routes, Route } from 'react-router-dom'
import Navbar from './components/common/Navbar'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import ProtectedRoute from './components/common/ProtectedRoute'

import AdminDashboard from './pages/admin/AdminDashboard'
import ResidentDashboard from './pages/resident/ResidentDashboard'
import ReportWaste from './pages/resident/ReportWaste'
import RequestCollection from './pages/resident/RequestCollection'
import RecyclingCentres from './pages/resident/RecyclingCentres'
import CollectorDashboard from './pages/collector/CollectorDashboard'

function HomePage() {
  return (
    <main className="min-h-screen bg-green-50">
      <Navbar />

      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="max-w-2xl">
          <span className="bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-semibold">
            A cleaner Mombasa starts with us
          </span>

          <h1 className="mt-8 text-5xl font-bold text-gray-900 leading-tight">
            Together for a
            <span className="text-green-700">
              {' '}Cleaner, Greener Mombasa
            </span>
          </h1>

          <p className="mt-6 text-lg text-gray-600 leading-8">
            Report waste problems, request collections, discover recycling
            centres and make a measurable difference in your community.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <a
              href="/register"
              className="bg-green-700 text-white px-6 py-3 rounded-lg hover:bg-green-800"
            >
              Join EcoTrack
            </a>

            <a
              href="/login"
              className="border border-green-700 text-green-700 px-6 py-3 rounded-lg hover:bg-green-100"
            >
              Sign In
            </a>

            <a
              href="/recycling-centres"
              className="border border-green-700 text-green-700 px-6 py-3 rounded-lg hover:bg-green-100"
            >
              Find Recycling Centres
            </a>
          </div>
        </div>
      </section>
    </main>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Public recycling centre directory */}
      <Route
        path="/recycling-centres"
        element={<RecyclingCentres />}
      />

      {/* Resident routes */}
      <Route element={<ProtectedRoute allowedRoles={['RESIDENT']} />}>
        <Route path="/resident/dashboard" element={<ResidentDashboard />} />
        <Route path="/resident/report-waste" element={<ReportWaste />} />
        <Route
          path="/resident/request-collection"
          element={<RequestCollection />}
        />
      </Route>

      {/* Collector routes */}
      <Route element={<ProtectedRoute allowedRoles={['COLLECTOR']} />}>
        <Route path="/collector/dashboard" element={<CollectorDashboard />} />
      </Route>

      {/* Admin routes */}
      <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
      </Route>
    </Routes>
  )
}

export default App
