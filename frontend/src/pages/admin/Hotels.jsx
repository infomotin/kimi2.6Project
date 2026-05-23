import { useState, useEffect } from 'react'
import api from '../../services/api'
import { Hotel, Plus, Edit2, Trash2 } from 'lucide-react'

export default function AdminHotels() {
  const [hotels, setHotels] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', description: '', address: '', city: '', country: '' })

  const fetchHotels = () => {
    api.get('/tenant/hotels')
      .then((res) => setHotels(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchHotels() }, [])

  const resetForm = () => {
    setForm({ name: '', description: '', address: '', city: '', country: '' })
    setEditing(null)
    setShowForm(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editing) {
        await api.put(`/hotels/${editing}`, form)
      } else {
        await api.post('/hotels', form)
      }
      resetForm()
      fetchHotels()
    } catch {}
  }

  const editHotel = (hotel) => {
    setForm({ name: hotel.name, description: hotel.description || '', address: hotel.address || '', city: hotel.city || '', country: hotel.country || '' })
    setEditing(hotel.id)
    setShowForm(true)
  }

  const deleteHotel = async (id) => {
    if (!confirm('Delete this hotel?')) return
    try {
      await api.delete(`/hotels/${id}`)
      fetchHotels()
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
        <h1 className="text-2xl font-bold">My Hotels</h1>
        <button onClick={() => { resetForm(); setShowForm(!showForm) }}
          className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition">
          <Plus className="h-4 w-4" /> {showForm ? 'Cancel' : 'Add Hotel'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Name</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" required />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">City</label>
              <input type="text" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Country</label>
              <input type="text" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Address</label>
              <input type="text" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" />
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" rows="3" />
          </div>
          <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-6 py-2 rounded-lg transition">
            {editing ? 'Update Hotel' : 'Create Hotel'}
          </button>
        </form>
      )}

      {hotels.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <Hotel className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p className="text-lg">No hotels yet</p>
          <p className="text-sm">Create your first hotel to get started</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {hotels.map((hotel) => (
            <div key={hotel.id} className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-lg">{hotel.name}</h3>
                  <p className="text-sm text-gray-400 mt-1">{hotel.city}{hotel.city && hotel.country ? ', ' : ''}{hotel.country}</p>
                  <p className="text-xs text-gray-500 mt-2 line-clamp-2">{hotel.description}</p>
                  <p className="text-xs text-gray-500 mt-1">{hotel.room_types?.length || 0} room types</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => editHotel(hotel)} className="p-2 text-gray-400 hover:text-indigo-400 transition"><Edit2 className="h-4 w-4" /></button>
                  <button onClick={() => deleteHotel(hotel.id)} className="p-2 text-gray-400 hover:text-red-400 transition"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
