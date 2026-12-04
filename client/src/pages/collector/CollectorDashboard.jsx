
import { useEffect, useState } from 'react'
import { Truck, RefreshCw, MapPin, Clock, CheckCircle } from 'lucide-react'
import api from '../../api/axios'
import Navbar from '../../components/common/Navbar'
import { useAuth } from '../../context/AuthContext'

function CollectorDashboard() {
  const { user } = useAuth()

  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  const loadRequests = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/collection-requests/assigned-to-me')
      setRequests(response.data)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not load your assigned collections.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRequests()
  }, [])

  const updateStatus = async (id, status) => {
    setUpdatingId(id)
    setError('')

    try {
      await api.patch(`/collection-requests/${id}`, { status })
      await loadRequests()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not update collection status.',
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const getStatusStyle = (status) => {
    const styles = {
      ASSIGNED: 'bg-blue-100 text-blue-800',
      IN_PROGRESS: 'bg-yellow-100 text-yellow-800',
      COMPLETED: 'bg-green-100 text-green-800',
      CANCELLED: 'bg-red-100 text-red-800',
      PENDING: 'bg-gray-100 text-gray-800',
    }

    return styles[status] || 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-green-900">
              Collector Dashboard
            </h1>

            <p className="text-gray-600 mt-2">
              Welcome, {user?.name || 'Collector'}! Manage your assigned collections.
            </p>
          </div>

          <button
            onClick={loadRequests}
            disabled={loading}
            className="flex items-center justify-center gap-2 bg-green-700 hover:bg-green-800 disabled:opacity-50 text-white px-4 py-2 rounded-lg"
          >
            <RefreshCw size={18} />
            Refresh
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-5 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <div className="flex items-center gap-3">
              <Truck className="text-green-700" size={28} />
              <div>
                <p className="text-gray-600">Total Assigned</p>
                <p className="text-3xl font-bold">{requests.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm">
            <div className="flex items-center gap-3">
              <Clock className="text-yellow-600" size={28} />
              <div>
                <p className="text-gray-600">In Progress</p>
                <p className="text-3xl font-bold">
                  {requests.filter((r) => r.status === 'IN_PROGRESS').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm">
            <div className="flex items-center gap-3">
              <CheckCircle className="text-green-700" size={28} />
              <div>
                <p className="text-gray-600">Completed</p>
                <p className="text-3xl font-bold">
                  {requests.filter((r) => r.status === 'COMPLETED').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        <div className="mb-5">
          <h2 className="text-xl font-bold text-gray-900">
            My Assigned Collections
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            View collection details and update their progress.
          </p>
        </div>

        {loading ? (
          <div className="bg-white p-8 rounded-xl text-center">
            Loading assigned collections...
          </div>
        ) : requests.length === 0 ? (
          <div className="bg-white p-8 rounded-xl text-center shadow-sm">
            <Truck className="mx-auto text-gray-400 mb-3" size={40} />

            <h2 className="text-xl font-semibold">
              No assigned collections
            </h2>

            <p className="text-gray-500 mt-2">
              New assignments will appear here.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-5">
            {requests.map((request) => (
              <div
                key={request.id}
                className="bg-white p-6 rounded-xl shadow-sm"
              >
                <div className="flex justify-between items-start gap-3">
                  <div>
                    <h3 className="font-bold text-lg text-gray-900">
                      {request.wasteType} Waste
                    </h3>

                    <p className="text-sm text-gray-500 mt-1">
                      Request #{request.id}
                    </p>
                  </div>

                  <span
                    className={`text-xs font-semibold px-3 py-1 rounded-full ${getStatusStyle(request.status)}`}
                  >
                    {request.status.replace('_', ' ')}
                  </span>
                </div>

                <div className="mt-5 space-y-3">
                  <p className="flex items-start gap-2 text-gray-600">
                    <MapPin size={18} className="mt-1 shrink-0" />
                    <span>{request.address}</span>
                  </p>

                  <p className="text-gray-500 text-sm">
                    {request.description || 'No additional description'}
                  </p>

                  {request.resident && (
                    <p className="text-sm text-gray-500">
                      Resident: {request.resident.name}
                    </p>
                  )}

                  {request.scheduledAt && (
                    <p className="text-sm text-gray-500">
                      Scheduled:{' '}
                      {new Date(request.scheduledAt).toLocaleString()}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 mt-6">
                  {request.status === 'ASSIGNED' && (
                    <button
                      onClick={() => updateStatus(request.id, 'IN_PROGRESS')}
                      disabled={updatingId === request.id}
                      className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg"
                    >
                      {updatingId === request.id
                        ? 'Updating...'
                        : 'Start Collection'}
                    </button>
                  )}

                  {request.status === 'IN_PROGRESS' && (
                    <button
                      onClick={() => updateStatus(request.id, 'COMPLETED')}
                      disabled={updatingId === request.id}
                      className="bg-green-700 hover:bg-green-800 disabled:opacity-50 text-white px-4 py-2 rounded-lg"
                    >
                      {updatingId === request.id
                        ? 'Updating...'
                        : 'Mark Completed'}
                    </button>
                  )}

                  {request.status === 'COMPLETED' && (
                    <span className="flex items-center gap-2 text-green-700 font-medium">
                      <CheckCircle size={18} />
                      Collection completed
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

export default CollectorDashboard
