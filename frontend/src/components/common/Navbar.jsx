import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { FiUser, FiLogOut, FiSettings, FiHome, FiStar, FiUsers, FiShoppingBag } from 'react-icons/fi'
import { toast } from 'react-toastify'

function Navbar() {
  const { user, logout, isAdmin, isStoreOwner, isUser } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await logout()
      toast.success('Logged out successfully')
      navigate('/login')
    } catch (error) {
      toast.error('Logout failed')
    }
  }

  if (!user) return null

  return (
    <nav className="bg-white shadow-lg border-b">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center space-x-2">
            <FiStar className="text-2xl text-primary-600" />
            <span className="text-xl font-bold text-gray-800">Store Rating</span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-6">
            <Link 
              to="/dashboard" 
              className="flex items-center space-x-1 text-gray-600 hover:text-primary-600 transition-colors"
            >
              <FiHome size={18} />
              <span>Dashboard</span>
            </Link>

            {(isUser || isAdmin) && (
              <Link 
                to="/stores" 
                className="flex items-center space-x-1 text-gray-600 hover:text-primary-600 transition-colors"
              >
                <FiShoppingBag size={18} />
                <span>Stores</span>
              </Link>
            )}

            {isAdmin && (
              <>
                <Link 
                  to="/admin/users" 
                  className="flex items-center space-x-1 text-gray-600 hover:text-primary-600 transition-colors"
                >
                  <FiUsers size={18} />
                  <span>Users</span>
                </Link>
                <Link 
                  to="/admin/stores" 
                  className="flex items-center space-x-1 text-gray-600 hover:text-primary-600 transition-colors"
                >
                  <FiShoppingBag size={18} />
                  <span>Manage Stores</span>
                </Link>
              </>
            )}

            {isStoreOwner && (
              <Link 
                to="/store-owner/dashboard" 
                className="flex items-center space-x-1 text-gray-600 hover:text-primary-600 transition-colors"
              >
                <FiSettings size={18} />
                <span>Store Dashboard</span>
              </Link>
            )}
          </div>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-sm">
              <span className="text-gray-600">Welcome,</span>
              <span className="font-medium text-gray-800">{user.name}</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                user.role === 'admin' ? 'bg-red-100 text-red-800' :
                user.role === 'store_owner' ? 'bg-blue-100 text-blue-800' :
                'bg-green-100 text-green-800'
              }`}>
                {user.role.replace('_', ' ')}
              </span>
            </div>

            <Link 
              to="/profile" 
              className="p-2 text-gray-600 hover:text-primary-600 transition-colors"
            >
              <FiUser size={20} />
            </Link>

            <button 
              onClick={handleLogout}
              className="p-2 text-gray-600 hover:text-red-600 transition-colors"
            >
              <FiLogOut size={20} />
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
