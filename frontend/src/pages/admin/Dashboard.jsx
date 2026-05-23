import { useState, useEffect } from 'react'
import api from '../../services/api'
import { Hotel, Bed, Calendar, DollarSign, TrendingUp, Activity } from 'lucide-react'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard/tenant')
      .then((res) => setStats(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500" />
    </div>
  )

  const cards = [
    { label: 'Total Hotels', value: stats?.total_hotels || 0, icon: Hotel, color: 'from-blue-600 to-blue-800' },
    { label: 'Total Rooms', value: stats?.total_rooms || 0, icon: Bed, color: 'from-purple-600 to-purple-800' },
    { label: 'Total Bookings', value: stats?.total_bookings || 0, icon: Calendar, color: 'from-green-600 to-green-800' },
    { label: 'Revenue', value: `$${Number(stats?.total_revenue || 0).toFixed(2)}`, icon: DollarSign, color: 'from-amber-600 to-amber-800' },
    { label: "Today's Bookings", value: stats?.today_bookings || 0, icon: Activity, color: 'from-rose-600 to-rose-800' },
    { label: 'Occupancy Rate', value: `${stats?.occupancy_rate || 0}%`, icon: TrendingUp, color: 'from-cyan-600 to-cyan-800' },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold mb-6">Tenant Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {cards.map((card) => (
          <div key={card.label} className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">{card.label}</p>
                <p className="text-2xl font-bold mt-1">{card.value}</p>
              </div>
              <div className={`p-3 rounded-xl bg-gradient-to-br ${card.color}`}>
                <card.icon className="h-5 w-5 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <h2 className="font-semibold mb-4">Recent Bookings</h2>
        {stats?.recent_bookings?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 border-b border-gray-800">
                  <th className="text-left py-3 px-2">Guest</th>
                  <th className="text-left py-3 px-2">Room</th>
                  <th className="text-left py-3 px-2">Dates</th>
                  <th className="text-left py-3 px-2">Amount</th>
                  <th className="text-left py-3 px-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {stats.recent_bookings.map((b) => (
                  <tr key={b.id} className="border-b border-gray-800/50">
                    <td className="py-3 px-2">{b.user?.name}</td>
                    <td className="py-3 px-2">{b.room?.room_type?.name} #{b.room?.room_number}</td>
                    <td className="py-3 px-2 text-gray-400">{b.check_in} → {b.check_out}</td>
                    <td className="py-3 px-2">${Number(b.total_price).toFixed(2)}</td>
                    <td className="py-3 px-2">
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
        ) : (
          <p className="text-gray-500 text-center py-8">No bookings yet</p>
        )}
      </div>
    </div>
  )
}
