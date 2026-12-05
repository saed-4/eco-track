
import { Link, useNavigate } from 'react-router-dom'
import { Leaf, LogOut } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  const dashboardLinks = {
    ADMIN: '/admin/dashboard',
    COLLECTOR: '/collector/dashboard',
    RESIDENT: '/resident/dashboard',
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="bg-white shadow-sm border-b border-green-100">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <Leaf className="text-green-600" size={28} />
          <span className="text-2xl font-bold text-green-800">
            EcoTrack
          </span>
        </Link>

        <div className="flex items-center gap-6">
          <Link to="/" className="text-gray-700 hover:text-green-700">
            Home
          </Link>

          <Link
            to="/recycling-centres"
            className="text-gray-700 hover:text-green-700"
          >
            Recycling Centres
          </Link>

          {isAuthenticated ? (
            <>
              <Link
                to={dashboardLinks[user?.role] || '/'}
                className="text-gray-700 hover:text-green-700"
              >
                Dashboard
              </Link>

              <span className="text-sm text-gray-600 hidden md:inline">
                {user?.name}
              </span>

              <button
                onClick={handleLogout}
                className="flex items-center gap-2 bg-red-50 text-red-700 px-4 py-2 rounded-lg hover:bg-red-100"
              >
                <LogOut size={18} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-gray-700 hover:text-green-700">
                Login
              </Link>

              <Link
                to="/register"
                className="bg-green-700 text-white px-5 py-2 rounded-lg hover:bg-green-800"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
