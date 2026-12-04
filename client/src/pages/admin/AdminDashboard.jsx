
import { useEffect, useState } from 'react'
import { Users, Trash2, Truck, Recycle, Leaf, RefreshCw } from 'lucide-react'
import api from '../../api/axios'
import Navbar from '../../components/common/Navbar'

function AdminDashboard() {
  const [stats, setStats] = useState({
    users: 0,
    reports: 0,
    collections: 0,
    centres: 0,
    activities: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = async () => {
    setLoading(true)
    setError('')

    try {
      const [users, reports, collections, centres, activities] =
        await Promise.all([
          api.get('/users'),
          api.get('/waste-reports'),
          api.get('/collection-requests'),
          api.get('/recycling-centres'),
          api.get('/green-impact/activities'),
        ])

      setStats({
        users: users.data.length,
        reports: reports.data.length,
        collections: collections.data.length,
        centres: centres.data.length,
        activities: activities.data.length,
      })
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not load dashboard statistics.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const cards = [
    { title: 'Total Users', value: stats.users, icon: Users },
    { title: 'Waste Reports', value: stats.reports, icon: Trash2 },
    { title: 'Collection Requests', value: stats.collections, icon: Truck },
    { title: 'Recycling Centres', value: stats.centres, icon: Recycle },
    { title: 'Green Activities', value: stats.activities, icon: Leaf },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-green-900">
              Admin Dashboard
            </h1>
            <p className="text-gray-600 mt-2">
              Monitor EcoTrack community activities in Mombasa.
            </p>
          </div>

          <button
            onClick={loadDashboard}
            className="flex items-center gap-2 bg-green-700 text-white px-4 py-2 rounded-lg hover:bg-green-800"
          >
            <RefreshCw size={18} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-gray-600">Loading dashboard...</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {cards.map(({ title, value, icon: Icon }) => (
              <div
                key={title}
                className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"
              >
                <div className="flex justify-between items-center">
                  <p className="text-gray-600">{title}</p>
                  <Icon className="text-green-700" size={25} />
                </div>
                <p className="text-3xl font-bold text-gray-900 mt-4">
                  {value}
                </p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

export default AdminDashboard
