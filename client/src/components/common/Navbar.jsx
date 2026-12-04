import { Link } from 'react-router-dom'
import { Leaf } from 'lucide-react'

function Navbar() {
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
          <Link to="/login" className="text-gray-700 hover:text-green-700">
            Login
          </Link>
          <Link
            to="/register"
            className="bg-green-700 text-white px-5 py-2 rounded-lg hover:bg-green-800"
          >
            Get Started
          </Link>
        </div>
      </div>
    </nav>
  )
}

export default Navbar