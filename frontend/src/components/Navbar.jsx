import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Menu, X, Building2, LayoutDashboard, LogOut, Hotel, Calendar, CreditCard, User } from 'lucide-react'
import { useState } from 'react'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const navLinks = []
  if (user?.role === 'super_admin') {
    navLinks.push(
      { to: '/super-admin', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/super-admin/tenants', label: 'Tenants', icon: Building2 },
    )
  } else if (user?.role === 'admin') {
    navLinks.push(
      { to: '/admin', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/admin/hotels', label: 'Hotels', icon: Hotel },
      { to: '/admin/bookings', label: 'Bookings', icon: Calendar },
    )
  } else {
    navLinks.push(
      { to: '/', label: 'Home', icon: Hotel },
      { to: '/hotels', label: 'Hotels', icon: Building2 },
      { to: '/my-bookings', label: 'My Bookings', icon: Calendar },
    )
  }

  return (
    <nav className="bg-gray-900 border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 text-xl font-bold text-indigo-400">
            <Hotel className="h-6 w-6" />
            <span>HotelBooking</span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="flex items-center gap-1.5 text-gray-300 hover:text-indigo-400 transition text-sm font-medium"
              >
                <link.icon className="h-4 w-4" />
                {link.label}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <>
                <Link to="/profile" className="flex items-center gap-2 text-sm text-gray-300 hover:text-indigo-400">
                  <User className="h-4 w-4" />
                  {user.name}
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-red-400 transition"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm text-gray-300 hover:text-indigo-400 transition">Login</Link>
                <Link to="/register" className="text-sm bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg transition">Register</Link>
              </>
            )}
          </div>

          <button className="md:hidden text-gray-300" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-gray-900 border-t border-gray-800 px-4 py-4 space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 text-gray-300 hover:text-indigo-400 text-sm"
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </Link>
          ))}
          {user ? (
            <button onClick={handleLogout} className="flex items-center gap-2 text-red-400 text-sm w-full">
              <LogOut className="h-4 w-4" /> Logout
            </button>
          ) : (
            <div className="flex gap-3 pt-2">
              <Link to="/login" onClick={() => setMobileOpen(false)} className="text-sm text-gray-300">Login</Link>
              <Link to="/register" onClick={() => setMobileOpen(false)} className="text-sm text-indigo-400">Register</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  )
}
