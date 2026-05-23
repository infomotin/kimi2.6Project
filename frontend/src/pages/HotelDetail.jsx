import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import { MapPin, Users, Bed, ArrowLeft, Calendar } from 'lucide-react'

export default function HotelDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [hotel, setHotel] = useState(null)
  const [loading, setLoading] = useState(true)
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [availability, setAvailability] = useState(null)
  const [selectedRoomType, setSelectedRoomType] = useState(null)
  const [bookingLoading, setBookingLoading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    api.get(`/hotels/${id}`)
      .then((res) => setHotel(res.data))
      .catch(() => navigate('/hotels'))
      .finally(() => setLoading(false))
  }, [id, navigate])

  const checkAvailability = async (roomTypeId) => {
    if (!checkIn || !checkOut) return
    setSelectedRoomType(roomTypeId)
    try {
      const res = await api.post('/check-availability', {
        room_type_id: roomTypeId,
        check_in: checkIn,
        check_out: checkOut,
      })
      setAvailability(res.data)
    } catch {
      setAvailability(null)
    }
  }

  const handleBooking = async () => {
    if (!availability?.available) return
    setBookingLoading(true)
    setMessage('')
    try {
      const roomType = hotel.room_types.find((rt) => rt.id === selectedRoomType)
      const availableRoom = roomType?.rooms?.find((r) => r.status === 'available')
      if (!availableRoom) {
        setMessage('No available rooms')
        return
      }
      const res = await api.post('/bookings', {
        room_id: availableRoom.id,
        check_in: checkIn,
        check_out: checkOut,
      })
      navigate('/my-bookings')
    } catch (err) {
      setMessage(err.response?.data?.message || 'Booking failed')
    } finally {
      setBookingLoading(false)
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500" />
    </div>
  )

  if (!hotel) return null

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-gray-400 hover:text-indigo-400 mb-6 transition">
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="h-64 md:h-80 bg-gradient-to-br from-indigo-800 to-purple-900 rounded-2xl flex items-center justify-center mb-6">
            <Bed className="h-16 w-16 text-white/20" />
          </div>
          <h1 className="text-3xl font-bold mb-2">{hotel.name}</h1>
          <p className="text-gray-400 flex items-center gap-1 mb-4">
            <MapPin className="h-4 w-4" /> {hotel.city || 'Location not specified'}, {hotel.country || ''}
          </p>
          <p className="text-gray-300 leading-relaxed">{hotel.description}</p>

          <h2 className="text-xl font-bold mt-8 mb-4">Room Types</h2>
          <div className="space-y-4">
            {hotel.room_types?.map((rt) => (
              <div key={rt.id} className={`bg-gray-900 border rounded-xl p-5 transition cursor-pointer ${selectedRoomType === rt.id ? 'border-indigo-500' : 'border-gray-800 hover:border-gray-700'}`}
                onClick={() => checkAvailability(rt.id)}>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-lg">{rt.name}</h3>
                    <p className="text-sm text-gray-400 mt-1">{rt.description}</p>
                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                      <span className="flex items-center gap-1"><Users className="h-3 w-3" /> Up to {rt.capacity} guests</span>
                      <span className="flex items-center gap-1"><Bed className="h-3 w-3" /> {rt.rooms?.length || 0} rooms</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-indigo-400">${Number(rt.price_per_night).toFixed(2)}</p>
                    <p className="text-xs text-gray-500">per night</p>
                  </div>
                </div>

                {selectedRoomType === rt.id && availability && (
                  <div className="mt-4 pt-4 border-t border-gray-800">
                    {availability.available ? (
                      <div className="text-green-400 text-sm">
                        {availability.available_rooms} rooms available · ${Number(availability.total_price).toFixed(2)} total for {availability.nights} nights
                      </div>
                    ) : (
                      <div className="text-red-400 text-sm">No rooms available for selected dates</div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 sticky top-24">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Calendar className="h-4 w-4 text-indigo-400" />
              Book a Room
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Check In</label>
                <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Check Out</label>
                <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" />
              </div>

              {message && (
                <div className={`text-sm ${message.includes('failed') || message.includes('No') ? 'text-red-400' : 'text-green-400'}`}>
                  {message}
                </div>
              )}

              {user ? (
                <button onClick={handleBooking} disabled={!availability?.available || bookingLoading}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-3 rounded-xl transition">
                  {bookingLoading ? 'Booking...' : 'Book Now'}
                </button>
              ) : (
                <button onClick={() => navigate('/login')}
                  className="w-full bg-gray-800 hover:bg-gray-700 text-white font-medium py-3 rounded-xl transition border border-gray-700">
                  Login to Book
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
