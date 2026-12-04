
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../../api/axios'
import Navbar from '../../components/common/Navbar'

function ReportWaste() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'GENERAL',
    latitude: '-4.0435',
    longitude: '39.6682',
    imageUrl: '',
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
      await api.post('/waste-reports', {
        ...form,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        imageUrl: form.imageUrl || undefined,
      })

      alert('Waste report submitted successfully!')
      navigate('/resident/dashboard')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not submit your waste report.',
      )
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
            Report Waste Problem
          </h1>
          <p className="text-gray-600 mt-2 mb-8">
            Help make Mombasa cleaner by reporting waste problems in your area.
          </p>

          {error && (
            <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-5">
              {Array.isArray(error) ? error.join(', ') : error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block font-medium mb-2">Report Title</label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Illegal dumping near Nyali"
                maxLength={150}
                required
                className="w-full border rounded-lg p-3"
              />
            </div>

            <div>
              <label className="block font-medium mb-2">Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe the waste problem..."
                rows={4}
                required
                className="w-full border rounded-lg p-3"
              />
            </div>

            <div>
              <label className="block font-medium mb-2">Waste Category</label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full border rounded-lg p-3"
              >
                {[
                  'GENERAL',
                  'PLASTIC',
                  'PAPER',
                  'GLASS',
                  'METAL',
                  'ORGANIC',
                  'ELECTRONIC',
                  'HAZARDOUS',
                ].map((category) => (
                  <option key={category} value={category}>
                    {category.replace('_', ' ')}
                  </option>
                ))}
              </select>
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
                Image URL (optional)
              </label>
              <input
                type="url"
                name="imageUrl"
                value={form.imageUrl}
                onChange={handleChange}
                placeholder="https://example.com/waste-image.jpg"
                className="w-full border rounded-lg p-3"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-700 text-white py-3 rounded-lg hover:bg-green-800 disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Submit Waste Report'}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}

export default ReportWaste
