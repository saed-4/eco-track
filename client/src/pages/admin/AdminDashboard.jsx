
import { useEffect, useState } from 'react'
import {
  Users,
  Trash2,
  Truck,
  Recycle,
  Leaf,
  RefreshCw,
  UserCheck,
  Award,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  MapPin,
 Plus,
 Pencil,
 Save,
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
  const [activities, setActivities] = useState([])
  const [reports, setReports] = useState([])

  const [selectedCollectors, setSelectedCollectors] = useState({})
  const [activityPoints, setActivityPoints] = useState({})

  const [loading, setLoading] = useState(true)
  const [assigningId, setAssigningId] = useState(null)
  const [reviewingId, setReviewingId] = useState(null)
  const [updatingReportId, setUpdatingReportId] = useState(null)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
   const [centres, setCentres] = useState([])
const [editingCentreId, setEditingCentreId] = useState(null)

const [centreForm, setCentreForm] = useState({
  name: '',
  description: '',
  address: '',
  latitude: '',
  longitude: '',
  phone: '',
  acceptedWaste: '',
})
  const loadDashboard = async () => {
    setLoading(true)
    setError('')

    try {
      const [users, reportResponse, collectionResponse, centres, activityResponse] =
        await Promise.all([
          api.get('/users'),
          api.get('/waste-reports'),
          api.get('/collection-requests'),
          api.get('/recycling-centres'),
          api.get('/green-impact/activities'),
        ])

      const allUsers = users.data
      const allCollections = collectionResponse.data
      const allActivities = activityResponse.data
      const allReports = reportResponse.data

      setCollectors(allUsers.filter((user) => user.role === 'COLLECTOR'))
      setCentres(centres.data)
      setCollections(allCollections)
      setActivities(allActivities)
      setReports(allReports)

      setStats({
        users: allUsers.length,
        reports: allReports.length,
        collections: allCollections.length,
        centres: centres.data.length,
        activities: allActivities.length,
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

  const handleReviewActivity = async (activityId, status) => {
    const points =
      status === 'APPROVED'
        ? Number(activityPoints[activityId] ?? 20)
        : 0

    if (
      status === 'APPROVED' &&
      (!Number.isInteger(points) || points < 0)
    ) {
      setError('Please enter a valid non-negative whole number of points.')
      return
    }

    setReviewingId(activityId)
    setError('')
    setSuccess('')

    try {
      await api.patch(`/green-impact/activities/${activityId}/review`, {
        status,
        pointsAwarded: points,
      })

      setSuccess(
        status === 'APPROVED'
          ? `Activity #${activityId} approved. ${points} points awarded.`
          : `Activity #${activityId} rejected.`,
      )

      await loadDashboard()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not review this activity.',
      )
    } finally {
      setReviewingId(null)
    }
  }

  const handleReportStatus = async (reportId, status) => {
    setUpdatingReportId(reportId)
    setError('')
    setSuccess('')

    try {
      await api.patch(`/waste-reports/${reportId}`, { status })

      setSuccess(`Waste report #${reportId} updated to ${status}.`)
      await loadDashboard()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not update the waste report.',
      )
    } finally {
      setUpdatingReportId(null)
    }
  }
   const resetCentreForm = () => {
  setCentreForm({
    name: '',
    description: '',
    address: '',
    latitude: '',
    longitude: '',
    phone: '',
    acceptedWaste: '',
  })
  setEditingCentreId(null)
}

const handleCentreSubmit = async (e) => {
  e.preventDefault()
  setError('')
  setSuccess('')

  const latitude = Number(centreForm.latitude)
  const longitude = Number(centreForm.longitude)

  if (
    centreForm.latitude === '' ||
    centreForm.longitude === '' ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    setError('Enter valid latitude and longitude coordinates.')
    return
  }

  const payload = {
    ...centreForm,
    latitude,
    longitude,
    acceptedWaste: centreForm.acceptedWaste
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean),
  }

  try {
    if (editingCentreId) {
      await api.patch(
        `/recycling-centres/${editingCentreId}`,
        payload,
      )
      setSuccess('Recycling centre updated successfully.')
    } else {
      await api.post('/recycling-centres', payload)
      setSuccess('Recycling centre added successfully.')
    }

    resetCentreForm()
    await loadDashboard()
  } catch (err) {
    setError(
      err.response?.data?.message ||
      'Could not save the recycling centre.',
    )
  }
}

const handleEditCentre = (centre) => {
  setEditingCentreId(centre.id)

  setCentreForm({
    name: centre.name || '',
    description: centre.description || '',
    address: centre.address || '',
    latitude: String(centre.latitude),
    longitude: String(centre.longitude),
    phone: centre.phone || '',
    acceptedWaste: (centre.acceptedWaste || []).join(', '),
  })

  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleDeleteCentre = async (centreId) => {
  if (!window.confirm('Are you sure you want to delete this recycling centre?')) {
    return
  }

  setError('')
  setSuccess('')

  try {
    await api.delete(`/recycling-centres/${centreId}`)
    setSuccess('Recycling centre deleted successfully.')
    await loadDashboard()
  } catch (err) {
    setError(
      err.response?.data?.message ||
      'Could not delete the recycling centre.',
    )
  }
}
  const cards = [
    { title: 'Total Users', value: stats.users, icon: Users },
    { title: 'Waste Reports', value: stats.reports, icon: Trash2 },
    { title: 'Collection Requests', value: stats.collections, icon: Truck },
    { title: 'Recycling Centres', value: stats.centres, icon: Recycle },
    { title: 'Green Activities', value: stats.activities, icon: Leaf },
  ]

  const pendingActivities = activities.filter(
    (activity) => activity.status === 'PENDING',
  )

  const reviewedActivities = activities.filter(
    (activity) => activity.status !== 'PENDING',
  )

  const pendingReports = reports.filter(
    (report) => report.status === 'PENDING',
  )

  const getStatusStyle = (status) => {
    if (
      status === 'APPROVED' ||
      status === 'VERIFIED' ||
      status === 'RESOLVED' ||
      status === 'COMPLETED'
    ) {
      return 'bg-green-100 text-green-800'
    }

    if (status === 'REJECTED' || status === 'CANCELLED') {
      return 'bg-red-100 text-red-800'
    }

    if (status === 'ASSIGNED' || status === 'IN_PROGRESS') {
      return 'bg-blue-100 text-blue-800'
    }

    return 'bg-yellow-100 text-yellow-800'
  }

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
            {/* Dashboard statistics */}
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
            
            {/* Recycling centres management */}
<section className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-10">
  <div className="flex items-center gap-3 mb-6">
    <Recycle className="text-green-700" size={27} />
    <div>
      <h2 className="text-xl font-bold text-gray-900">
        Recycling Centres Management
      </h2>
      <p className="text-gray-500 text-sm">
        Add, update and manage recycling centres in Mombasa.
      </p>
    </div>
  </div>

  <form onSubmit={handleCentreSubmit} className="space-y-4 mb-8">
    <h3 className="font-semibold text-gray-800">
      {editingCentreId ? 'Edit Recycling Centre' : 'Add New Recycling Centre'}
    </h3>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <input
        required
        maxLength={150}
        placeholder="Centre name"
        value={centreForm.name}
        onChange={(e) =>
          setCentreForm({ ...centreForm, name: e.target.value })
        }
        className="border rounded-lg px-3 py-2"
      />

      <input
        placeholder="Phone number"
        value={centreForm.phone}
        onChange={(e) =>
          setCentreForm({ ...centreForm, phone: e.target.value })
        }
        className="border rounded-lg px-3 py-2"
      />

      <input
        required
        placeholder="Address"
        value={centreForm.address}
        onChange={(e) =>
          setCentreForm({ ...centreForm, address: e.target.value })
        }
        className="border rounded-lg px-3 py-2 md:col-span-2"
      />

      <textarea
        placeholder="Description"
        value={centreForm.description}
        onChange={(e) =>
          setCentreForm({ ...centreForm, description: e.target.value })
        }
        className="border rounded-lg px-3 py-2 md:col-span-2"
        rows={2}
      />

      <input
        required
        type="number"
        step="any"
        placeholder="Latitude"
        value={centreForm.latitude}
        onChange={(e) =>
          setCentreForm({ ...centreForm, latitude: e.target.value })
        }
        className="border rounded-lg px-3 py-2"
      />

      <input
        required
        type="number"
        step="any"
        placeholder="Longitude"
        value={centreForm.longitude}
        onChange={(e) =>
          setCentreForm({ ...centreForm, longitude: e.target.value })
        }
        className="border rounded-lg px-3 py-2"
      />

      <input
        required
        placeholder="Accepted waste (e.g. PLASTIC, PAPER, GLASS)"
        value={centreForm.acceptedWaste}
        onChange={(e) =>
          setCentreForm({ ...centreForm, acceptedWaste: e.target.value })
        }
        className="border rounded-lg px-3 py-2 md:col-span-2"
      />
    </div>

    <p className="text-xs text-gray-500">
      Separate accepted waste types with commas.
    </p>

    <div className="flex flex-wrap gap-3">
      <button
        type="submit"
        className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white px-5 py-2 rounded-lg"
      >
        {editingCentreId ? <Save size={18} /> : <Plus size={18} />}
        {editingCentreId ? 'Update Centre' : 'Add Centre'}
      </button>

      {editingCentreId && (
        <button
          type="button"
          onClick={resetCentreForm}
          className="border border-gray-300 px-5 py-2 rounded-lg"
        >
          Cancel Edit
        </button>
      )}
    </div>
  </form>

  <div className="border-t pt-6">
    <h3 className="font-semibold text-gray-800 mb-4">
      Registered Recycling Centres ({centres.length})
    </h3>

    {centres.length === 0 ? (
      <p className="text-gray-500 bg-gray-50 p-4 rounded-lg">
        No recycling centres registered yet.
      </p>
    ) : (
      <div className="space-y-4">
        {centres.map((centre) => (
          <div
            key={centre.id}
            className="border border-gray-200 rounded-lg p-4 flex flex-col md:flex-row md:justify-between gap-4"
          >
            <div className="flex-1">
              <h4 className="font-bold text-gray-900">
                {centre.name}
              </h4>

              <p className="text-sm text-gray-600 mt-1">
                {centre.address}
              </p>

              {centre.description && (
                <p className="text-sm text-gray-500 mt-2">
                  {centre.description}
                </p>
              )}

              <p className="text-sm text-gray-600 mt-2">
                Phone: {centre.phone || 'Not provided'}
              </p>

              <p className="text-sm text-gray-600 mt-1">
                Coordinates: {centre.latitude}, {centre.longitude}
              </p>

              <div className="flex flex-wrap gap-2 mt-3">
                {(centre.acceptedWaste || []).map((waste, index) => (
                  <span
                    key={`${centre.id}-${waste}-${index}`}
                    className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full"
                  >
                    {waste}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleEditCentre(centre)}
                className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 text-white px-3 py-2 rounded-lg h-fit"
              >
                <Pencil size={16} />
                Edit
              </button>

              <button
                type="button"
                onClick={() => handleDeleteCentre(centre.id)}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg h-fit"
              >
                <Trash2 size={16} />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
</section>
            {/* Waste reports management */}
            <section className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-10">
              <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
                <div className="flex items-center gap-3">
                  <Trash2 className="text-green-700" size={27} />
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      Waste Reports Management
                    </h2>
                    <p className="text-gray-500 text-sm">
                      Review reports submitted by residents.
                    </p>
                  </div>
                </div>

                <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-semibold">
                  {pendingReports.length} pending
                </span>
              </div>

              {reports.length === 0 ? (
                <p className="text-gray-500 bg-gray-50 p-4 rounded-lg">
                  No waste reports have been submitted.
                </p>
              ) : (
                <div className="space-y-4">
                  {reports.map((report) => (
                    <div
                      key={report.id}
                      className="border border-gray-200 rounded-lg p-5"
                    >
                      <div className="flex flex-col sm:flex-row sm:justify-between gap-3">
                        <div>
                          <h3 className="font-bold text-gray-900">
                            {report.title} — Report #{report.id}
                          </h3>

                          <p className="text-sm text-gray-500 mt-1">
                            Submitted by:{' '}
                            {report.resident?.name || 'Unknown resident'}
                          </p>

                          <p className="text-sm text-gray-500">
                            Category: {report.category}
                          </p>
                        </div>

                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold h-fit ${getStatusStyle(report.status)}`}
                        >
                          {report.status}
                        </span>
                      </div>

                      <p className="text-gray-700 mt-4 whitespace-pre-wrap">
                        {report.description}
                      </p>

                      <p className="text-sm text-gray-500 mt-3">
                        Location: {report.latitude}, {report.longitude}
                      </p>

                      {report.imageUrl && (
                        <a
                          href={report.imageUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 text-green-700 underline text-sm mt-3"
                        >
                          <Eye size={16} />
                          View report image
                        </a>
                      )}

                      <div className="flex flex-wrap gap-2 mt-5">
                        <button
                          onClick={() =>
                            handleReportStatus(report.id, 'VERIFIED')
                          }
                          disabled={
                            updatingReportId === report.id ||
                            report.status === 'VERIFIED' ||
                            report.status === 'RESOLVED' ||
                            report.status === 'REJECTED'
                          }
                          className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 disabled:bg-gray-300 text-white px-4 py-2 rounded-lg text-sm"
                        >
                          <CheckCircle size={16} />
                          Verify
                        </button>

                        <button
                          onClick={() =>
                            handleReportStatus(report.id, 'RESOLVED')
                          }
                          disabled={
                            updatingReportId === report.id ||
                            report.status === 'RESOLVED' ||
                            report.status === 'REJECTED'
                          }
                          className="flex items-center gap-2 bg-green-700 hover:bg-green-800 disabled:bg-gray-300 text-white px-4 py-2 rounded-lg text-sm"
                        >
                          <CheckCircle size={16} />
                          Mark Resolved
                        </button>

                        <button
                          onClick={() =>
                            handleReportStatus(report.id, 'REJECTED')
                          }
                          disabled={
                            updatingReportId === report.id ||
                            report.status === 'REJECTED' ||
                            report.status === 'RESOLVED'
                          }
                          className="flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-300 text-white px-4 py-2 rounded-lg text-sm"
                        >
                          <XCircle size={16} />
                          Reject
                        </button>

                        {updatingReportId === report.id && (
                          <span className="text-sm text-gray-500 self-center">
                            Updating...
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Collection assignments */}
            <section className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-10">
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

            {/* Green Impact activity verification */}
            <section className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-10">
              <div className="flex items-center gap-3 mb-6">
                <Award className="text-green-700" size={28} />
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Green Impact Verification
                  </h2>
                  <p className="text-gray-500 text-sm">
                    Review resident activities and award environmental points.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 mb-6">
                <div className="bg-yellow-50 rounded-lg p-4 flex-1 min-w-36">
                  <Clock className="text-yellow-700 mb-2" size={22} />
                  <p className="text-sm text-gray-600">Awaiting review</p>
                  <p className="text-2xl font-bold text-yellow-800">
                    {pendingActivities.length}
                  </p>
                </div>

                <div className="bg-green-50 rounded-lg p-4 flex-1 min-w-36">
                  <CheckCircle className="text-green-700 mb-2" size={22} />
                  <p className="text-sm text-gray-600">Reviewed</p>
                  <p className="text-2xl font-bold text-green-800">
                    {reviewedActivities.length}
                  </p>
                </div>
              </div>

              <h3 className="font-semibold text-gray-900 mb-4">
                Pending Activities
              </h3>

              {pendingActivities.length === 0 ? (
                <p className="text-gray-500 bg-gray-50 p-4 rounded-lg">
                  There are no activities waiting for verification.
                </p>
              ) : (
                <div className="space-y-4">
                  {pendingActivities.map((activity) => (
                    <div
                      key={activity.id}
                      className="border border-gray-200 rounded-lg p-5"
                    >
                      <div className="flex flex-col sm:flex-row sm:justify-between gap-3">
                        <div>
                          <h4 className="font-bold text-gray-900">
                            {activity.activityType.replaceAll('_', ' ')}
                          </h4>

                          <p className="text-sm text-gray-500 mt-1">
                            Submitted by:{' '}
                            {activity.user?.name || 'Unknown resident'}
                          </p>

                          <p className="text-sm text-gray-500">
                            {activity.user?.email || ''}
                          </p>
                        </div>

                        <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-semibold h-fit">
                          PENDING
                        </span>
                      </div>

                      <p className="text-gray-700 mt-4 whitespace-pre-wrap">
                        {activity.description}
                      </p>

                      {activity.proofImageUrl && (
                        <a
                          href={activity.proofImageUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-block text-green-700 underline text-sm mt-3"
                        >
                          View proof image
                        </a>
                      )}

                      <div className="mt-5 flex flex-col sm:flex-row sm:items-end gap-3">
                        <div className="flex-1">
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Points to award
                          </label>

                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={activityPoints[activity.id] ?? 20}
                            onChange={(e) =>
                              setActivityPoints((previous) => ({
                                ...previous,
                                [activity.id]: e.target.value,
                              }))
                            }
                            className="w-full border border-gray-300 rounded-lg px-3 py-2"
                          />
                        </div>

                        <button
                          onClick={() =>
                            handleReviewActivity(activity.id, 'APPROVED')
                          }
                          disabled={reviewingId === activity.id}
                          className="flex items-center justify-center gap-2 bg-green-700 hover:bg-green-800 disabled:bg-gray-400 text-white px-5 py-2 rounded-lg"
                        >
                          <CheckCircle size={18} />
                          {reviewingId === activity.id
                            ? 'Processing...'
                            : 'Approve'}
                        </button>

                        <button
                          onClick={() =>
                            handleReviewActivity(activity.id, 'REJECTED')
                          }
                          disabled={reviewingId === activity.id}
                          className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-5 py-2 rounded-lg"
                        >
                          <XCircle size={18} />
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Previously reviewed activities */}
            <section className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-5">
                Reviewed Activities
              </h2>

              {reviewedActivities.length === 0 ? (
                <p className="text-gray-500">
                  No activities have been reviewed yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {reviewedActivities.map((activity) => (
                    <div
                      key={activity.id}
                      className="border border-gray-200 rounded-lg p-4 flex flex-col sm:flex-row sm:justify-between gap-3"
                    >
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {activity.activityType.replaceAll('_', ' ')}
                        </h3>

                        <p className="text-sm text-gray-500">
                          {activity.user?.name || 'Unknown resident'}
                        </p>

                        <p className="text-sm text-gray-600 mt-1">
                          {activity.description}
                        </p>
                      </div>

                      <div className="flex flex-col items-start sm:items-end gap-2">
                        <span
                          className={`text-xs font-semibold px-3 py-1 rounded-full ${getStatusStyle(activity.status)}`}
                        >
                          {activity.status}
                        </span>

                        <span className="text-sm font-semibold text-green-700">
                          {activity.pointsAwarded || 0} points
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  )
}

export default AdminDashboard
