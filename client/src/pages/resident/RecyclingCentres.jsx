
import { useEffect, useState } from 'react'
import {
  MapPin,
  Phone,
  Recycle,
  RefreshCw,
  Search,
  Leaf,
} from 'lucide-react'
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
} from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

import api from '../../api/axios'
import Navbar from '../../components/common/Navbar'

function RecyclingCentres() {
  const [centres, setCentres] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadCentres = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/recycling-centres')
      setCentres(response.data)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not load recycling centres.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCentres()
  }, [])

  const filteredCentres = centres.filter((centre) => {
    const searchText = search.toLowerCase()

    return (
      centre.name?.toLowerCase().includes(searchText) ||
      centre.address?.toLowerCase().includes(searchText) ||
      centre.acceptedWaste?.some((waste) =>
        waste.toLowerCase().includes(searchText),
      )
    )
  })

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-10">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <Recycle className="text-green-700" size={32} />

            <span className="text-green-700 font-semibold">
              RECYCLE RESPONSIBLY
            </span>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-green-900">
            Recycling Centres in Mombasa
          </h1>

          <p className="text-gray-600 mt-3 max-w-2xl">
            Find nearby recycling centres, explore their locations and
            discover which types of waste they accept.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search
              className="absolute left-3 top-3 text-gray-400"
              size={20}
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by centre, address or waste type..."
              className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-green-600"
            />
          </div>

          <button
            onClick={loadCentres}
            disabled={loading}
            className="flex items-center justify-center gap-2 bg-green-700 text-white px-5 py-3 rounded-lg hover:bg-green-800 disabled:opacity-50"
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
          <div className="bg-white p-10 rounded-xl text-center">
            Loading recycling centres...
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <section className="lg:col-span-2 bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="p-5 border-b">
                  <h2 className="font-bold text-xl text-gray-900">
                    Recycling Centre Map
                  </h2>

                  <p className="text-sm text-gray-500 mt-1">
                    Select a marker to view centre details.
                  </p>
                </div>

                <div className="h-[450px] w-full">
                  <MapContainer
                    center={[-4.0435, 39.6682]}
                    zoom={12}
                    scrollWheelZoom={true}
                    className="h-full w-full"
                  >
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    {filteredCentres.map((centre) => (
                      <CircleMarker
                        key={centre.id}
                        center={[
                          Number(centre.latitude),
                          Number(centre.longitude),
                        ]}
                        radius={9}
                        pathOptions={{
                          color: '#15803d',
                          fillColor: '#22c55e',
                          fillOpacity: 0.9,
                        }}
                      >
                        <Popup>
                          <div className="min-w-40">
                            <strong>{centre.name}</strong>

                            <p>{centre.address}</p>

                            {centre.phone && (
                              <p>Phone: {centre.phone}</p>
                            )}

                            <p>
                              Accepts:{' '}
                              {centre.acceptedWaste?.join(', ') || 'Not specified'}
                            </p>
                          </div>
                        </Popup>
                      </CircleMarker>
                    ))}
                  </MapContainer>
                </div>
              </section>

              <section>
                <div className="bg-green-800 text-white rounded-xl p-5 mb-5">
                  <div className="flex items-center gap-3">
                    <Leaf size={28} />

                    <div>
                      <p className="text-green-100 text-sm">
                        Registered Centres
                      </p>

                      <p className="text-3xl font-bold">
                        {centres.length}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-5">
                  <h2 className="font-bold text-xl mb-2">
                    Find a Centre
                  </h2>

                  <p className="text-sm text-gray-500 mb-4">
                    {filteredCentres.length} centre(s) found
                  </p>

                  {filteredCentres.length === 0 ? (
                    <p className="text-gray-500 text-sm">
                      No recycling centres match your search.
                    </p>
                  ) : (
                    <div className="space-y-4 max-h-[480px] overflow-y-auto">
                      {filteredCentres.map((centre) => (
                        <div
                          key={centre.id}
                          className="border border-gray-200 rounded-lg p-4"
                        >
                          <h3 className="font-semibold text-gray-900">
                            {centre.name}
                          </h3>

                          <p className="flex items-start gap-2 text-gray-600 text-sm mt-3">
                            <MapPin
                              size={17}
                              className="text-green-700 shrink-0 mt-0.5"
                            />
                            {centre.address}
                          </p>

                          {centre.phone && (
                            <p className="flex items-center gap-2 text-gray-600 text-sm mt-2">
                              <Phone
                                size={16}
                                className="text-green-700"
                              />
                              {centre.phone}
                            </p>
                          )}

                          {centre.description && (
                            <p className="text-gray-500 text-sm mt-3">
                              {centre.description}
                            </p>
                          )}

                          <div className="mt-4">
                            <p className="text-xs font-semibold text-gray-500 mb-2">
                              ACCEPTED WASTE
                            </p>

                            <div className="flex flex-wrap gap-2">
                              {centre.acceptedWaste?.map((waste) => (
                                <span
                                  key={waste}
                                  className="bg-green-100 text-green-800 text-xs px-3 py-1 rounded-full"
                                >
                                  {waste}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            </div>
          </>
        )}
      </main>
    </div>
  )
}

export default RecyclingCentres
