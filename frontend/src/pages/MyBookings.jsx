import { useState, useEffect } from 'react'
import api from '../services/api'
import { Calendar, Hotel, MapPin, XCircle } from 'lucide-react'

export default function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchBookings = () => {
    api.get('/bookings')
      .then((res) => setBookings(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchBookings() }, [])

  const cancelBooking = async (id) => {
    if (!confirm('Cancel this booking?')) return
    try {
      await api.post(`/bookings/${id}/cancel`)
      fetchBookings()
    } catch {}
  }

  const statusColors = {
    pending: 'bg-yellow-500/10 text-yellow-400',
    confirmed: 'bg-green-500/10 text-green-400',
    cancelled: 'bg-red-500/10 text-red-400',
    completed: 'bg-blue-500/10 text-blue-400',
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500" />
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">
        <Calendar className="h-6 w-6 text-indigo-400" />
        <div>
          <h1 className="text-2xl font-bold">My Bookings</h1>
          <p className="text-sm text-gray-400">View and manage your reservations</p>
        </div>
      </div>

      {bookings.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <Calendar className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p className="text-lg">No bookings yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div key={booking.id} className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold">{booking.room?.room_type?.hotel?.name || 'Hotel'}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[booking.status] || 'bg-gray-500/10 text-gray-400'}`}>
                      {booking.status}
                    </span>
                  </div>
                  <div className="text-sm text-gray-400 space-y-1">
                    <p className="flex items-center gap-1">
                      <Hotel className="h-3 w-3" /> {booking.room?.room_type?.name || 'Room'} - Room {booking.room?.room_number}
                    </p>
                    <p className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" /> {booking.check_in} → {booking.check_out}
                    </p>
                    <p>Total: <span className="text-gray-200 font-medium">${Number(booking.total_price).toFixed(2)}</span></p>
                  </div>
                </div>
                {booking.status === 'pending' && (
                  <button onClick={() => cancelBooking(booking.id)}
                    className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300 bg-red-500/10 px-3 py-1.5 rounded-lg transition">
                    <XCircle className="h-3 w-3" /> Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
