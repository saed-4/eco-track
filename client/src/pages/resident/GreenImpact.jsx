
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Trophy, Leaf, Award, Send, RefreshCw } from 'lucide-react'
import api from '../../api/axios'
import Navbar from '../../components/common/Navbar'

const activityTypes = [
  { value: 'RECYCLING', label: 'Recycling' },
  { value: 'COMMUNITY_CLEANUP', label: 'Community Cleanup' },
  { value: 'TREE_PLANTING', label: 'Tree Planting' },
  { value: 'WASTE_SORTING', label: 'Waste Sorting' },
]

function GreenImpact() {
  const [activities, setActivities] = useState([])
  const [leaderboard, setLeaderboard] = useState([])
  const [achievements, setAchievements] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [form, setForm] = useState({
    activityType: 'RECYCLING',
    description: '',
    proofImageUrl: '',
  })

  const loadData = async () => {
    try {
      setLoading(true)
      setError('')

      const [activitiesRes, leaderboardRes, achievementsRes] =
        await Promise.all([
          api.get('/green-impact/my-activities'),
          api.get('/green-impact/leaderboard'),
          api.get('/green-impact/achievements'),
        ])

      setActivities(activitiesRes.data)
      setLeaderboard(leaderboardRes.data)
      setAchievements(achievementsRes.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load Green Impact data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    setMessage('')

    try {
      await api.post('/green-impact/activities', {
        activityType: form.activityType,
        description: form.description.trim(),
        ...(form.proofImageUrl.trim()
          ? { proofImageUrl: form.proofImageUrl.trim() }
          : {}),
      })

      setForm({
        activityType: 'RECYCLING',
        description: '',
        proofImageUrl: '',
      })

      setMessage('Activity submitted successfully. Waiting for admin verification.')
      await loadData()
    } catch (err) {
      setError(err.response?.data?.message || 'Activity submission failed.')
    } finally {
      setSubmitting(false)
    }
  }

  const totalPoints = activities.reduce(
    (sum, activity) => sum + (activity.pointsAwarded || 0),
    0,
  )

  const statusStyle = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    APPROVED: 'bg-green-100 text-green-800',
    REJECTED: 'bg-red-100 text-red-800',
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-green-900">
              Green Impact
            </h1>
            <p className="text-gray-600 mt-2">
              Make a difference in your community and earn environmental rewards.
            </p>
          </div>

          <button
            onClick={loadData}
            className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-gray-100"
          >
            <RefreshCw size={17} /> Refresh
          </button>
        </div>

        {error && (
          <p className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
            {Array.isArray(error) ? error.join(', ') : error}
          </p>
        )}

        {message && (
          <p className="mb-4 p-3 bg-green-100 text-green-800 rounded-lg">
            {message}
          </p>
        )}

        {loading ? (
          <p className="text-gray-600">Loading Green Impact...</p>
        ) : (
          <>
            <div className="grid md:grid-cols-3 gap-5 mb-8">
              <div className="bg-white p-6 rounded-xl shadow-sm">
                <Leaf className="text-green-600 mb-3" size={30} />
                <p className="text-gray-500">Activities submitted</p>
                <h2 className="text-3xl font-bold">{activities.length}</h2>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm">
                <Trophy className="text-yellow-500 mb-3" size={30} />
                <p className="text-gray-500">Points earned</p>
                <h2 className="text-3xl font-bold">{totalPoints}</h2>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm">
                <Award className="text-purple-600 mb-3" size={30} />
                <p className="text-gray-500">Approved activities</p>
                <h2 className="text-3xl font-bold">
                  {activities.filter((a) => a.status === 'APPROVED').length}
                </h2>
              </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-8 mb-8">
              <section className="bg-white p-6 rounded-xl shadow-sm">
                <h2 className="text-xl font-bold mb-5">Submit an Activity</h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block mb-2 font-medium">Activity type</label>
                    <select
                      value={form.activityType}
                      onChange={(e) =>
                        setForm({ ...form, activityType: e.target.value })
                      }
                      className="w-full border rounded-lg p-3"
                    >
                      {activityTypes.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block mb-2 font-medium">Description</label>
                    <textarea
                      required
                      maxLength={1000}
                      rows={4}
                      value={form.description}
                      onChange={(e) =>
                        setForm({ ...form, description: e.target.value })
                      }
                      placeholder="Describe the environmental activity you completed..."
                      className="w-full border rounded-lg p-3"
                    />
                    <p className="text-sm text-gray-500 text-right">
                      {form.description.length}/1000
                    </p>
                  </div>

                  <div>
                    <label className="block mb-2 font-medium">
                      Proof image URL (optional)
                    </label>
                    <input
                      type="url"
                      value={form.proofImageUrl}
                      onChange={(e) =>
                        setForm({ ...form, proofImageUrl: e.target.value })
                      }
                      placeholder="https://example.com/proof.jpg"
                      className="w-full border rounded-lg p-3"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex items-center justify-center gap-2 w-full bg-green-700 text-white p-3 rounded-lg hover:bg-green-800 disabled:opacity-50"
                  >
                    <Send size={18} />
                    {submitting ? 'Submitting...' : 'Submit Activity'}
                  </button>
                </form>
              </section>

              <section className="bg-white p-6 rounded-xl shadow-sm">
                <h2 className="text-xl font-bold mb-5">Community Leaderboard</h2>

                {leaderboard.length === 0 ? (
                  <p className="text-gray-500">No points earned yet.</p>
                ) : (
                  <div className="space-y-4">
                    {leaderboard.map((person, index) => (
                      <div
                        key={person.id}
                        className="flex items-center justify-between border-b pb-3"
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-green-700">
                            #{index + 1}
                          </span>
                          <span className="font-medium">{person.name}</span>
                        </div>
                        <span className="font-bold text-green-700">
                          {person.points} pts
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            <section className="bg-white p-6 rounded-xl shadow-sm mb-8">
              <h2 className="text-xl font-bold mb-5">My Activity History</h2>

              {activities.length === 0 ? (
                <p className="text-gray-500">You have not submitted any activities yet.</p>
              ) : (
                <div className="space-y-4">
                  {activities.map((activity) => (
                    <div
                      key={activity.id}
                      className="border rounded-lg p-4 flex flex-wrap justify-between gap-3"
                    >
                      <div>
                        <h3 className="font-semibold">
                          {activityTypes.find(
                            (type) => type.value === activity.activityType,
                          )?.label || activity.activityType}
                        </h3>
                        <p className="text-gray-600 mt-1">{activity.description}</p>
                        <p className="text-sm text-gray-500 mt-2">
                          {new Date(activity.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      <div className="text-right">
                        <span
                          className={`px-3 py-1 rounded-full text-sm ${
                            statusStyle[activity.status] || 'bg-gray-100'
                          }`}
                        >
                          {activity.status}
                        </span>
                        <p className="font-semibold mt-3">
                          {activity.pointsAwarded} points
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="bg-white p-6 rounded-xl shadow-sm">
              <h2 className="text-xl font-bold mb-5">Achievements</h2>

              {achievements.length === 0 ? (
                <p className="text-gray-500">
                  No achievements have been configured yet.
                </p>
              ) : (
                <div className="grid md:grid-cols-3 gap-4">
                  {achievements.map((achievement) => (
                    <div
                      key={achievement.id}
                      className="border rounded-lg p-4"
                    >
                      <Award className="text-yellow-500 mb-2" size={26} />
                      <h3 className="font-semibold">{achievement.name}</h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {achievement.description}
                      </p>
                      <p className="text-sm font-semibold text-green-700 mt-3">
                        {achievement.pointsRequired} points required
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        <Link
          to="/resident/dashboard"
          className="inline-block mt-6 text-green-700 hover:underline"
        >
          Back to Dashboard
        </Link>
      </main>
    </div>
  )
}

export default GreenImpact
