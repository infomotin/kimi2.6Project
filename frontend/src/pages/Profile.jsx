import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import { User, Save } from 'lucide-react'

export default function Profile() {
  const { user, setUser } = useAuth()
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '' })
  const [password, setPassword] = useState({ password: '', password_confirmation: '' })
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMessage('')
    try {
      const payload = { ...form }
      if (password.password) {
        payload.password = password.password
        payload.password_confirmation = password.password_confirmation
      }
      const res = await api.put('/profile', payload)
      setUser(res.data.user)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      setMessage('Profile updated successfully')
      setPassword({ password: '', password_confirmation: '' })
    } catch (err) {
      setMessage(Object.values(err.response?.data?.errors || {}).flat().join(', ') || 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-indigo-500/10 rounded-xl">
          <User className="h-6 w-6 text-indigo-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Profile</h1>
          <p className="text-sm text-gray-400">Manage your account settings</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-5">
        {message && (
          <div className={`text-sm ${message.includes('success') ? 'text-green-400' : 'text-red-400'}`}>{message}</div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">Name</label>
          <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">Email</label>
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
        </div>

        <hr className="border-gray-800" />
        <p className="text-sm text-gray-400">Change password (leave blank to keep current)</p>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">New Password</label>
          <input type="password" value={password.password} onChange={(e) => setPassword({ ...password, password: e.target.value })}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">Confirm Password</label>
          <input type="password" value={password.password_confirmation} onChange={(e) => setPassword({ ...password, password_confirmation: e.target.value })}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
        </div>

        <button type="submit" disabled={saving}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-medium px-6 py-2.5 rounded-lg transition">
          <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>

      <div className="mt-6 bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <h3 className="font-semibold mb-2">Account Details</h3>
        <div className="space-y-2 text-sm text-gray-400">
          <p>Role: <span className="text-gray-200 capitalize">{user?.role}</span></p>
          <p>Member since: <span className="text-gray-200">{user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}</span></p>
          {user?.tenant && <p>Tenant: <span className="text-gray-200">{user.tenant.name}</span></p>}
        </div>
      </div>
    </div>
  )
}
