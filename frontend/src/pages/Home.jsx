import { Link } from 'react-router-dom'
import { Hotel, Shield, CreditCard, TrendingUp, ArrowRight, Star, MapPin } from 'lucide-react'
import { useState, useEffect } from 'react'
import api from '../services/api'

export default function Home() {
  const [hotels, setHotels] = useState([])

  useEffect(() => {
    api.get('/hotels').then((res) => setHotels(res.data.data || [])).catch(() => {})
  }, [])

  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/20 via-gray-950 to-purple-900/20" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 relative">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Find Your Perfect Stay
            </h1>
            <p className="text-lg md:text-xl text-gray-400 mb-8">
              Book hotels worldwide with ease. Secure payments, real-time availability, and the best rates guaranteed.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/hotels" className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl font-medium transition">
                Browse Hotels <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/register" className="inline-flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-700 text-gray-200 px-8 py-3 rounded-xl font-medium transition border border-gray-700">
                Get Started <Star className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: Shield, title: 'Secure Booking', desc: 'End-to-end encrypted payments via Stripe' },
            { icon: CreditCard, title: 'Easy Payment', desc: 'Multiple payment methods accepted' },
            { icon: TrendingUp, title: 'Best Rates', desc: 'Price match guarantee on all bookings' },
          ].map((item) => (
            <div key={item.title} className="bg-gray-900 border border-gray-800 rounded-2xl p-6 text-center hover:border-indigo-500/30 transition">
              <div className="inline-flex p-3 bg-indigo-500/10 rounded-xl mb-4">
                <item.icon className="h-6 w-6 text-indigo-400" />
              </div>
              <h3 className="font-semibold mb-2">{item.title}</h3>
              <p className="text-sm text-gray-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {hotels.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">Featured Hotels</h2>
            <Link to="/hotels" className="text-indigo-400 hover:text-indigo-300 text-sm font-medium flex items-center gap-1">
              View All <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {hotels.slice(0, 6).map((hotel) => (
              <Link key={hotel.id} to={`/hotels/${hotel.id}`} className="group bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden hover:border-indigo-500/30 transition">
                <div className="h-48 bg-gradient-to-br from-indigo-800 to-purple-900 flex items-center justify-center">
                  <Hotel className="h-12 w-12 text-white/30" />
                </div>
                <div className="p-5">
                  <h3 className="font-semibold group-hover:text-indigo-400 transition">{hotel.name}</h3>
                  <p className="text-sm text-gray-400 mt-1 flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> {hotel.city || 'Various locations'}
                  </p>
                  <p className="text-xs text-gray-500 mt-2 line-clamp-2">{hotel.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
