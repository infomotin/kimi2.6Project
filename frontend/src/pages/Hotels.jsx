import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import { Hotel, MapPin, Search, Star } from 'lucide-react'

export default function Hotels() {
  const [hotels, setHotels] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    api.get('/hotels')
      .then((res) => setHotels(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const filtered = hotels.filter((h) =>
    h.name?.toLowerCase().includes(search.toLowerCase()) ||
    h.city?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Browse Hotels</h1>
        <p className="text-gray-400">Find the perfect hotel for your stay</p>
      </div>

      <div className="relative max-w-md mb-8">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
        <input
          type="text"
          placeholder="Search by name or city..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-gray-900 border border-gray-700 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:border-indigo-500 transition"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-gray-900 rounded-2xl h-72 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <Hotel className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p className="text-lg">No hotels found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((hotel) => (
            <Link key={hotel.id} to={`/hotels/${hotel.id}`} className="group bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden hover:border-indigo-500/30 transition">
              <div className="h-48 bg-gradient-to-br from-indigo-800 to-purple-900 flex items-center justify-center relative">
                <Hotel className="h-12 w-12 text-white/30" />
                {hotel.room_types?.length > 0 && (
                  <span className="absolute top-3 right-3 bg-indigo-600 text-xs px-2 py-1 rounded-full">
                    From ${Math.min(...hotel.room_types.map((r) => Number(r.price_per_night)))}/night
                  </span>
                )}
              </div>
              <div className="p-5">
                <h3 className="font-semibold text-lg group-hover:text-indigo-400 transition">{hotel.name}</h3>
                <p className="text-sm text-gray-400 flex items-center gap-1 mt-1">
                  <MapPin className="h-3 w-3" /> {hotel.city || 'Location not specified'}
                </p>
                <p className="text-xs text-gray-500 mt-2 line-clamp-2">{hotel.description}</p>
                <div className="flex items-center gap-1 mt-3 text-amber-400">
                  <Star className="h-3 w-3 fill-current" />
                  <Star className="h-3 w-3 fill-current" />
                  <Star className="h-3 w-3 fill-current" />
                  <Star className="h-3 w-3 fill-current" />
                  <Star className="h-3 w-3" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
