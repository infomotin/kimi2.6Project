import { useState, useEffect } from 'react'
import api from '../../services/api'
import { Calendar } from 'lucide-react'

export default function AdminBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/bookings')
      .then((res) => setBookings(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500" />
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold mb-6">All Bookings</h1>

      {bookings.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <Calendar className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p className="text-lg">No bookings yet</p>
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-800/50 text-gray-400">
                  <th className="text-left py-3 px-4">Guest</th>
                  <th className="text-left py-3 px-4">Hotel</th>
                  <th className="text-left py-3 px-4">Room</th>
                  <th className="text-left py-3 px-4">Check In</th>
                  <th className="text-left py-3 px-4">Check Out</th>
                  <th className="text-left py-3 px-4">Amount</th>
                  <th className="text-left py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id} className="border-t border-gray-800/50 hover:bg-gray-800/30">
                    <td className="py-3 px-4">{b.user?.name}</td>
                    <td className="py-3 px-4">{b.room?.room_type?.hotel?.name}</td>
                    <td className="py-3 px-4">{b.room?.room_type?.name} #{b.room?.room_number}</td>
                    <td className="py-3 px-4 text-gray-400">{b.check_in}</td>
                    <td className="py-3 px-4 text-gray-400">{b.check_out}</td>
                    <td className="py-3 px-4">${Number(b.total_price).toFixed(2)}</td>
                    <td className="py-3 px-4">
                      <span className={`text-xs px-2 py-0.5 rounded-full capitalize
                        ${b.status === 'confirmed' ? 'bg-green-500/10 text-green-400' : ''}
                        ${b.status === 'pending' ? 'bg-yellow-500/10 text-yellow-400' : ''}
                        ${b.status === 'cancelled' ? 'bg-red-500/10 text-red-400' : ''}
                        ${b.status === 'completed' ? 'bg-blue-500/10 text-blue-400' : ''}`}>
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
