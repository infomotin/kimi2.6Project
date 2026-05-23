import { useState, useEffect } from 'react'
import api from '../../services/api'
import { Building2, Hotel, Calendar, Users, DollarSign, TrendingUp } from 'lucide-react'

export default function SuperAdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard/super-admin')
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
    { label: 'Total Tenants', value: stats?.total_tenants || 0, icon: Building2, color: 'from-indigo-600 to-indigo-800' },
    { label: 'Active Tenants', value: stats?.active_tenants || 0, icon: Building2, color: 'from-green-600 to-green-800' },
    { label: 'Total Hotels', value: stats?.total_hotels || 0, icon: Hotel, color: 'from-purple-600 to-purple-800' },
    { label: 'Total Bookings', value: stats?.total_bookings || 0, icon: Calendar, color: 'from-blue-600 to-blue-800' },
    { label: 'Total Users', value: stats?.total_users || 0, icon: Users, color: 'from-cyan-600 to-cyan-800' },
    { label: 'Revenue (30d)', value: `$${Number(stats?.revenue_last_30_days || 0).toFixed(2)}`, icon: DollarSign, color: 'from-amber-600 to-amber-800' },
    { label: 'Total Revenue', value: `$${Number(stats?.total_revenue || 0).toFixed(2)}`, icon: TrendingUp, color: 'from-rose-600 to-rose-800' },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold mb-6">Super Admin Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {stats?.revenue_by_month?.length > 0 && (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
            <h2 className="font-semibold mb-4">Revenue by Month</h2>
            <div className="space-y-2">
              {stats.revenue_by_month.map((r) => (
                <div key={r.month} className="flex items-center justify-between py-2 border-b border-gray-800/50">
                  <span className="text-sm text-gray-400">{r.month}</span>
                  <span className="text-sm font-medium">${Number(r.total).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h2 className="font-semibold mb-4">Recent Bookings</h2>
          {stats?.recent_bookings?.length > 0 ? (
            <div className="space-y-3">
              {stats.recent_bookings.map((b) => (
                <div key={b.id} className="flex items-center justify-between py-2 border-b border-gray-800/50 text-sm">
                  <div>
                    <p className="text-gray-200">{b.user?.name}</p>
                    <p className="text-xs text-gray-500">{b.room?.room_type?.hotel?.name} - {b.check_in} to {b.check_out}</p>
                  </div>
                  <span className="text-xs">${Number(b.total_price).toFixed(2)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No recent bookings</p>
          )}
        </div>
      </div>
    </div>
  )
}
