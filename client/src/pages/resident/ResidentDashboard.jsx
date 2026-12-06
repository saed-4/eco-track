
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Trash2,
  Truck,
  Leaf,
  Award,
  PlusCircle,
  RefreshCw,
} from 'lucide-react'
import api from '../../api/axios'
import Navbar from '../../components/common/Navbar'
import { useAuth } from '../../context/AuthContext'

function ResidentDashboard() {
  const { user } = useAuth()

  const [reports, setReports] = useState([])
  const [collections, setCollections] = useState([])
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = async () => {
    setLoading(true)
    setError('')

    try {
      const [reportResponse, collectionResponse, activityResponse] =
        await Promise.all([
          api.get('/waste-reports/my-reports'),
          api.get('/collection-requests/my-requests'),
          api.get('/green-impact/my-activities'),
        ])

      setReports(reportResponse.data)
      setCollections(collectionResponse.data)
      setActivities(activityResponse.data)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not load your dashboard.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const totalPoints = activities
    .filter((activity) => activity.status === 'APPROVED')
    .reduce((total, activity) => total + (activity.pointsAwarded || 0), 0)

  const cards = [
    { title: 'My Waste Reports', value: reports.length, icon: Trash2 },
    { title: 'My Collections', value: collections.length, icon: Truck },
    { title: 'Green Activities', value: activities.length, icon: Leaf },
    { title: 'Points Earned', value: totalPoints, icon: Award },
  ]

  const statusStyle = (status) => {
    if (
      status === 'APPROVED' ||
      status === 'RESOLVED' ||
      status === 'COMPLETED'
    ) {
      return 'bg-green-100 text-green-800'
    }

    if (status === 'REJECTED' || status === 'CANCELLED') {
      return 'bg-red-100 text-red-800'
    }

    return 'bg-yellow-100 text-yellow-800'
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-green-900">
              Resident Dashboard
            </h1>
            <p className="text-gray-600 mt-2">
              Welcome, {user?.name || 'Resident'}! Make Mombasa cleaner.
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

        {/* Dashboard statistics */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {cards.map(({ title, value, icon: Icon }) => (
            <div key={title} className="bg-white p-6 rounded-xl shadow-sm">
              <div className="flex justify-between items-center">
                <p className="text-gray-600">{title}</p>
                <Icon className="text-green-700" size={25} />
              </div>
              <p className="text-3xl font-bold mt-4">{value}</p>
            </div>
          ))}
        </div>

        {/* Quick actions */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
          <Link
            to="/resident/report-waste"
            className="bg-green-700 hover:bg-green-800 text-white p-6 rounded-xl flex items-center gap-4"
          >
            <PlusCircle size={32} />
            <div>
              <h2 className="font-bold text-lg">Report Waste</h2>
              <p className="text-green-100 text-sm">
                Report illegal dumping or waste problems
              </p>
            </div>
          </Link>

          <Link
            to="/resident/request-collection"
            className="bg-white hover:bg-green-50 border border-green-200 p-6 rounded-xl flex items-center gap-4"
          >
            <Truck size={32} className="text-green-700" />
            <div>
              <h2 className="font-bold text-lg text-green-900">
                Request Collection
              </h2>
              <p className="text-gray-600 text-sm">
                Schedule waste pickup
              </p>
            </div>
          </Link>

          <Link
            to="/resident/green-impact"
            className="bg-green-50 hover:bg-green-100 border border-green-200 p-6 rounded-xl flex items-center gap-4"
          >
            <Award size={32} className="text-green-700" />
            <div>
              <h2 className="font-bold text-lg text-green-900">
                Green Impact
              </h2>
              <p className="text-gray-600 text-sm">
                Submit activities, earn points and view achievements
              </p>
            </div>
          </Link>
        </div>

        {error && (
          <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-gray-600">Loading your activity...</p>
        ) : (
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Recent waste reports */}
            <section className="bg-white p-6 rounded-xl shadow-sm">
              <h2 className="text-xl font-bold mb-4">
                Recent Waste Reports
              </h2>

              {reports.length === 0 ? (
                <p className="text-gray-500">
                  No reports submitted yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {reports.slice(0, 5).map((report) => (
                    <div key={report.id} className="border-b pb-3">
                      <div className="flex justify-between gap-3">
                        <p className="font-medium">{report.title}</p>
                        <span
                          className={`text-xs px-2 py-1 rounded-full h-fit ${statusStyle(report.status)}`}
                        >
                          {report.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500">
                        {report.category}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Recent collection requests */}
            <section className="bg-white p-6 rounded-xl shadow-sm">
              <h2 className="text-xl font-bold mb-4">
                Recent Collection Requests
              </h2>

              {collections.length === 0 ? (
                <p className="text-gray-500">
                  No collection requests yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {collections.slice(0, 5).map((request) => (
                    <div key={request.id} className="border-b pb-3">
                      <div className="flex justify-between gap-3">
                        <p className="font-medium">
                          {request.wasteType}
                        </p>
                        <span
                          className={`text-xs px-2 py-1 rounded-full h-fit ${statusStyle(request.status)}`}
                        >
                          {request.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500">
                        {request.address}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  )
}

export default ResidentDashboard
