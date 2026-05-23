import { useState, useEffect } from 'react'
import api from '../../services/api'
import { Bed, Plus, Trash2 } from 'lucide-react'

export default function AdminRooms() {
  const [hotels, setHotels] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedHotel, setSelectedHotel] = useState(null)
  const [roomTypes, setRoomTypes] = useState([])
  const [form, setForm] = useState({ room_type_id: '', room_number: '' })

  const fetchHotels = () => {
    api.get('/tenant/hotels')
      .then((res) => {
        setHotels(res.data || [])
        if (res.data?.length > 0) setSelectedHotel(res.data[0].id)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchHotels() }, [])

  useEffect(() => {
    if (selectedHotel) {
      api.get(`/hotels/${selectedHotel}/room-types`)
        .then((res) => setRoomTypes(res.data || []))
        .catch(() => {})
    }
  }, [selectedHotel])

  const addRoom = async () => {
    if (!form.room_type_id || !form.room_number) return
    try {
      await api.post('/rooms', form)
      setForm({ ...form, room_number: '' })
      // refresh room types
      const res = await api.get(`/hotels/${selectedHotel}/room-types`)
      setRoomTypes(res.data || [])
    } catch {}
  }

  const deleteRoom = async (id) => {
    if (!confirm('Delete this room?')) return
    try {
      await api.delete(`/rooms/${id}`)
      const res = await api.get(`/hotels/${selectedHotel}/room-types`)
      setRoomTypes(res.data || [])
    } catch {}
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500" />
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold mb-6">Manage Rooms</h1>

      <div className="mb-6">
        <label className="block text-sm text-gray-400 mb-1">Select Hotel</label>
        <select value={selectedHotel || ''} onChange={(e) => setSelectedHotel(Number(e.target.value))}
          className="bg-gray-900 border border-gray-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500">
          {hotels.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
        </select>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-6">
        <h2 className="font-semibold mb-4">Add Room</h2>
        <div className="flex gap-3 items-end">
          <div className="flex-1">
            <label className="block text-xs text-gray-400 mb-1">Room Type</label>
            <select value={form.room_type_id} onChange={(e) => setForm({ ...form, room_type_id: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
              <option value="">Select type</option>
              {roomTypes.map((rt) => <option key={rt.id} value={rt.id}>{rt.name} (${Number(rt.price_per_night).toFixed(2)})</option>)}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-xs text-gray-400 mb-1">Room Number</label>
            <input type="text" value={form.room_number} onChange={(e) => setForm({ ...form, room_number: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" placeholder="101" />
          </div>
          <button onClick={addRoom} className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm px-4 py-2.5 rounded-lg transition">
            <Plus className="h-4 w-4" /> Add
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {roomTypes.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            <Bed className="h-12 w-12 mx-auto mb-4 opacity-30" />
            <p className="text-lg">No room types found</p>
          </div>
        ) : (
          roomTypes.map((rt) => (
            <div key={rt.id} className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-semibold">{rt.name}</h3>
                  <p className="text-sm text-gray-400">${Number(rt.price_per_night).toFixed(2)} / night · {rt.rooms?.length || 0} rooms</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {rt.rooms?.map((room) => (
                  <div key={room.id} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs border ${room.status === 'available' ? 'bg-green-500/5 border-green-500/20 text-green-400' : room.status === 'occupied' ? 'bg-red-500/5 border-red-500/20 text-red-400' : 'bg-yellow-500/5 border-yellow-500/20 text-yellow-400'}`}>
                    <Bed className="h-3 w-3" /> #{room.room_number}
                    <button onClick={() => deleteRoom(room.id)} className="text-gray-500 hover:text-red-400 ml-1">
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
