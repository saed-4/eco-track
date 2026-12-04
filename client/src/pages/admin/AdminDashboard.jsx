
import { useEffect, useState } from 'react'
import {
  Users,
  Trash2,
  Truck,
  Recycle,
  Leaf,
  RefreshCw,
  UserCheck,
} from 'lucide-react'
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

  const [collections, setCollections] = useState([])
  const [collectors, setCollectors] = useState([])
  const [selectedCollectors, setSelectedCollectors] = useState({})
  const [loading, setLoading] = useState(true)
  const [assigningId, setAssigningId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadDashboard = async () => {
    setLoading(true)
    setError('')

    try {
      const [users, reports, collectionResponse, centres, activities] =
        await Promise.all([
          api.get('/users'),
          api.get('/waste-reports'),
          api.get('/collection-requests'),
          api.get('/recycling-centres'),
          api.get('/green-impact/activities'),
        ])

      const allUsers = users.data
      const allCollections = collectionResponse.data

      setCollectors(allUsers.filter((user) => user.role === 'COLLECTOR'))
      setCollections(allCollections)

      setStats({
        users: allUsers.length,
        reports: reports.data.length,
        collections: allCollections.length,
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

  const handleAssign = async (requestId) => {
    const collectorId = selectedCollectors[requestId]

    if (!collectorId) {
      setError('Please select a collector first.')
      return
    }

    setAssigningId(requestId)
    setError('')
    setSuccess('')

    try {
      await api.patch(`/collection-requests/${requestId}/assign`, {
        collectorId: Number(collectorId),
      })

      setSuccess(`Collection request #${requestId} assigned successfully.`)

      await loadDashboard()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not assign the collection.',
      )
    } finally {
      setAssigningId(null)
    }
  }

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
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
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
            disabled={loading}
            className="flex items-center gap-2 bg-green-700 text-white px-4 py-2 rounded-lg hover:bg-green-800 disabled:opacity-50"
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

        {success && (
          <div className="bg-green-100 text-green-800 p-4 rounded-lg mb-6">
            {success}
          </div>
        )}

        {loading ? (
          <p className="text-gray-600">Loading dashboard...</p>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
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

            <section className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center gap-3 mb-6">
                <UserCheck className="text-green-700" size={26} />
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Collection Assignments
                  </h2>
                  <p className="text-gray-500 text-sm">
                    Assign collection requests to registered waste collectors.
                  </p>
                </div>
              </div>

              {collections.length === 0 ? (
                <p className="text-gray-500">
                  No collection requests available.
                </p>
              ) : (
                <div className="space-y-4">
                  {collections.map((request) => (
                    <div
                      key={request.id}
                      className="border border-gray-200 rounded-lg p-4"
                    >
                      <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">
                            {request.wasteType} Waste — Request #{request.id}
                          </h3>

                          <p className="text-gray-600 text-sm mt-2">
                            Address: {request.address}
                          </p>

                          <p className="text-gray-500 text-sm mt-1">
                            Resident: {request.resident?.name || 'Unknown'}
                          </p>

                          <p className="text-sm mt-2">
                            Status:{' '}
                            <span className="font-semibold">
                              {request.status}
                            </span>
                          </p>

                          <p className="text-sm text-gray-600 mt-1">
                            Assigned collector:{' '}
                            {request.assignedCollector?.name || 'Not assigned'}
                          </p>
                        </div>

                        {request.status !== 'COMPLETED' &&
                          request.status !== 'CANCELLED' && (
                            <div className="flex flex-col sm:flex-row gap-2">
                              <select
                                value={selectedCollectors[request.id] || ''}
                                onChange={(e) =>
                                  setSelectedCollectors((previous) => ({
                                    ...previous,
                                    [request.id]: e.target.value,
                                  }))
                                }
                                className="border border-gray-300 rounded-lg px-3 py-2"
                              >
                                <option value="">Select collector</option>

                                {collectors.map((collector) => (
                                  <option
                                    key={collector.id}
                                    value={collector.id}
                                  >
                                    {collector.name}
                                  </option>
                                ))}
                              </select>

                              <button
                                onClick={() => handleAssign(request.id)}
                                disabled={
                                  !selectedCollectors[request.id] ||
                                  assigningId === request.id ||
                                  collectors.length === 0
                                }
                                className="bg-green-700 hover:bg-green-800 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg"
                              >
                                {assigningId === request.id
                                  ? 'Assigning...'
                                  : 'Assign'}
                              </button>
                            </div>
                          )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {collectors.length === 0 && (
                <p className="text-orange-700 bg-orange-50 p-3 rounded-lg mt-5">
                  No registered collectors found. Register a collector account
                  before assigning requests.
                </p>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  )
}

export default AdminDashboard
