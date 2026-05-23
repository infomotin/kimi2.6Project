import { useState, useEffect } from 'react'
import api from '../../services/api'
import { Building2, Plus, Edit2, Trash2, Check, X, CreditCard } from 'lucide-react'

export default function Tenants() {
  const [tenants, setTenants] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', email: '', subdomain: '', subscription_plan: 'free' })

  const fetchTenants = () => {
    api.get('/tenants')
      .then((res) => setTenants(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchTenants() }, [])

  const resetForm = () => {
    setForm({ name: '', email: '', subdomain: '', subscription_plan: 'free' })
    setEditing(null)
    setShowForm(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editing) {
        await api.put(`/tenants/${editing}`, form)
      } else {
        await api.post('/tenants', form)
      }
      resetForm()
      fetchTenants()
    } catch {}
  }

  const editTenant = (tenant) => {
    setForm({ name: tenant.name, email: tenant.email, subdomain: tenant.subdomain, subscription_plan: tenant.subscription_plan })
    setEditing(tenant.id)
    setShowForm(true)
  }

  const deleteTenant = async (id) => {
    if (!confirm('Delete this tenant?')) return
    try {
      await api.delete(`/tenants/${id}`)
      fetchTenants()
    } catch {}
  }

  const createSubscription = async (tenantId, plan) => {
    try {
      const res = await api.post('/create-subscription-checkout', { tenant_id: tenantId, plan })
      window.location.href = res.data.url
    } catch {}
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500" />
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Tenants</h1>
        <button onClick={() => { resetForm(); setShowForm(!showForm) }}
          className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition">
          <Plus className="h-4 w-4" /> {showForm ? 'Cancel' : 'Add Tenant'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Business Name</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" required />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Email</label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" required />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Subdomain</label>
              <input type="text" value={form.subdomain} onChange={(e) => setForm({ ...form, subdomain: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" placeholder="my-hotel" required />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Plan</label>
              <select value={form.subscription_plan} onChange={(e) => setForm({ ...form, subscription_plan: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
                <option value="free">Free</option>
                <option value="basic">Basic ($29.99/mo)</option>
                <option value="premium">Premium ($99.99/mo)</option>
              </select>
            </div>
          </div>
          <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-6 py-2 rounded-lg transition">
            {editing ? 'Update Tenant' : 'Create Tenant'}
          </button>
        </form>
      )}

      <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-800/50 text-gray-400">
                <th className="text-left py-3 px-4">Name</th>
                <th className="text-left py-3 px-4">Subdomain</th>
                <th className="text-left py-3 px-4">Plan</th>
                <th className="text-left py-3 px-4">Status</th>
                <th className="text-left py-3 px-4">Expires</th>
                <th className="text-right py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {tenants.map((tenant) => (
                <tr key={tenant.id} className="border-t border-gray-800/50 hover:bg-gray-800/30">
                  <td className="py-3 px-4 font-medium">{tenant.name}</td>
                  <td className="py-3 px-4 text-gray-400">{tenant.subdomain}</td>
                  <td className="py-3 px-4 capitalize">{tenant.subscription_plan}</td>
                  <td className="py-3 px-4">
                    {tenant.is_active ? (
                      <span className="flex items-center gap-1 text-xs text-green-400"><Check className="h-3 w-3" /> Active</span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs text-red-400"><X className="h-3 w-3" /> Inactive</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-gray-400 text-xs">
                    {tenant.subscription_expires_at ? new Date(tenant.subscription_expires_at).toLocaleDateString() : 'N/A'}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-2">
                      {!tenant.stripe_customer_id && (
                        <>
                          <button onClick={() => createSubscription(tenant.id, 'basic')}
                            className="flex items-center gap-1 text-xs bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg transition">
                            <CreditCard className="h-3 w-3" /> Subscribe Basic
                          </button>
                          <button onClick={() => createSubscription(tenant.id, 'premium')}
                            className="flex items-center gap-1 text-xs bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 rounded-lg transition">
                            <CreditCard className="h-3 w-3" /> Premium
                          </button>
                        </>
                      )}
                      <button onClick={() => editTenant(tenant)} className="p-1.5 text-gray-400 hover:text-indigo-400 transition"><Edit2 className="h-3.5 w-3.5" /></button>
                      <button onClick={() => deleteTenant(tenant.id)} className="p-1.5 text-gray-400 hover:text-red-400 transition"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
