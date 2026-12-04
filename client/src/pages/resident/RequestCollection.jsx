
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../../api/axios'
import Navbar from '../../components/common/Navbar'

function RequestCollection() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    wasteType: 'GENERAL',
    description: '',
    address: '',
    latitude: '-4.0435',
    longitude: '39.6682',
    scheduledAt: '',
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      await api.post('/collection-requests', {
        ...form,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        scheduledAt: form.scheduledAt
          ? new Date(form.scheduledAt).toISOString()
          : undefined,
      })

      alert('Collection request submitted successfully!')
      navigate('/resident/dashboard')
    } catch (err) {
      const message = err.response?.data?.message ||
        'Could not submit your collection request.'

      setError(Array.isArray(message) ? message.join(', ') : message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-3xl mx-auto px-6 py-10">
        <Link
          to="/resident/dashboard"
          className="text-green-700 hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <div className="bg-white rounded-xl shadow-sm p-8 mt-5">
          <h1 className="text-3xl font-bold text-green-900">
            Request Waste Collection
          </h1>

          <p className="text-gray-600 mt-2 mb-8">
            Schedule a waste pickup at your location in Mombasa.
          </p>

          {error && (
            <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-5">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block font-medium mb-2">Waste Type</label>
              <select
                name="wasteType"
                value={form.wasteType}
                onChange={handleChange}
                className="w-full border rounded-lg p-3"
              >
                {[
                  'GENERAL', 'PLASTIC', 'PAPER', 'GLASS',
                  'METAL', 'ORGANIC', 'ELECTRONIC', 'HAZARDOUS',
                ].map((type) => (
                  <option key={type} value={type}>
                    {type.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-medium mb-2">
                Description
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe the waste to be collected..."
                rows={4}
                className="w-full border rounded-lg p-3"
              />
            </div>

            <div>
              <label className="block font-medium mb-2">
                Collection Address
              </label>
              <input
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="e.g. Nyali, Mombasa"
                required
                className="w-full border rounded-lg p-3"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-medium mb-2">Latitude</label>
                <input
                  type="number"
                  step="any"
                  name="latitude"
                  value={form.latitude}
                  onChange={handleChange}
                  required
                  className="w-full border rounded-lg p-3"
                />
              </div>

              <div>
                <label className="block font-medium mb-2">Longitude</label>
                <input
                  type="number"
                  step="any"
                  name="longitude"
                  value={form.longitude}
                  onChange={handleChange}
                  required
                  className="w-full border rounded-lg p-3"
                />
              </div>
            </div>

            <div>
              <label className="block font-medium mb-2">
                Preferred Collection Date (optional)
              </label>
              <input
                type="datetime-local"
                name="scheduledAt"
                value={form.scheduledAt}
                onChange={handleChange}
                min={new Date().toISOString().slice(0, 16)}
                className="w-full border rounded-lg p-3"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-700 text-white py-3 rounded-lg hover:bg-green-800 disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Submit Collection Request'}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}

export default RequestCollection
