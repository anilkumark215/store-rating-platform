import React, { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { getDashboardStats } from '../services/storeService'
import { FiUsers, FiShoppingBag, FiStar, FiTrendingUp } from 'react-icons/fi'
import LoadingSpinner from '../components/common/LoadingSpinner'

function DashboardPage() {
  const { user, isAdmin, isStoreOwner, isUser } = useAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isAdmin) {
      fetchStats()
    }
  }, [isAdmin])

  const fetchStats = async () => {
    setLoading(true)
    try {
      const response = await getDashboardStats()
      setStats(response.data)
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <LoadingSpinner className="py-12" />
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-gray-600">
          {isAdmin && 'Manage users, stores, and monitor platform activity.'}
          {isStoreOwner && 'View your store performance and customer feedback.'}
          {isUser && 'Browse stores and share your experiences with ratings.'}
        </p>
      </div>

      {/* Admin Dashboard */}
      {isAdmin && stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-blue-100">
                <FiUsers className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Users</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalUsers}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-green-100">
                <FiShoppingBag className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Stores</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalStores}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-yellow-100">
                <FiStar className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Ratings</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalRatings}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Store Owner Dashboard */}
      {isStoreOwner && user?.store && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Store</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-md font-medium text-gray-700">{user.store.name}</h3>
              <p className="text-sm text-gray-500 mt-1">Average Rating: {user.store.average_rating || 0}/5</p>
              <p className="text-sm text-gray-500">Total Ratings: {user.store.total_ratings || 0}</p>
            </div>
            <div className="flex items-center">
              <FiTrendingUp className="h-8 w-8 text-green-600" />
              <span className="ml-2 text-green-600 font-medium">Store Performance</span>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {isAdmin && (
            <>
              <button 
                onClick={() => window.location.href = '/admin/users'}
                className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-left"
              >
                <FiUsers className="h-5 w-5 text-primary-600 mb-2" />
                <h3 className="font-medium text-gray-900">Manage Users</h3>
                <p className="text-sm text-gray-500">Add, edit, and manage user accounts</p>
              </button>
              <button 
                onClick={() => window.location.href = '/admin/stores'}
                className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-left"
              >
                <FiShoppingBag className="h-5 w-5 text-primary-600 mb-2" />
                <h3 className="font-medium text-gray-900">Manage Stores</h3>
                <p className="text-sm text-gray-500">Add and manage store listings</p>
              </button>
            </>
          )}

          {(isUser || isAdmin) && (
            <button 
              onClick={() => window.location.href = '/stores'}
              className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-left"
            >
              <FiShoppingBag className="h-5 w-5 text-primary-600 mb-2" />
              <h3 className="font-medium text-gray-900">Browse Stores</h3>
              <p className="text-sm text-gray-500">Discover and rate stores</p>
            </button>
          )}

          {isStoreOwner && (
            <button 
              onClick={() => window.location.href = '/store-owner/dashboard'}
              className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-left"
            >
              <FiTrendingUp className="h-5 w-5 text-primary-600 mb-2" />
              <h3 className="font-medium text-gray-900">Store Analytics</h3>
              <p className="text-sm text-gray-500">View detailed store performance</p>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default DashboardPage
