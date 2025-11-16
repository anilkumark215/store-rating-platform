import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { FiStar, FiUsers, FiTrendingUp, FiMessageSquare } from 'react-icons/fi'
import * as storeService from '../services/storeService'
import * as ratingService from '../services/ratingService'
import StarRating from '../components/common/StarRating'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { toast } from 'react-toastify'

function StoreOwnerDashboard() {
  const { user } = useAuth()
  const [storeStats, setStoreStats] = useState(null)
  const [ratings, setRatings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user?.store) {
      fetchStoreData()
    }
  }, [user])

  const fetchStoreData = async () => {
    setLoading(true)
    try {
      // Fetch store statistics
      const statsResponse = await storeService.getStoreStats(user.store.id)
      setStoreStats(statsResponse.data)

      // Fetch store ratings
      const ratingsResponse = await ratingService.getStoreRatings(user.store.id)
      setRatings(ratingsResponse.data.ratings)
    } catch (error) {
      toast.error('Failed to fetch store data')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <LoadingSpinner />
  }

  if (!user?.store) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Store Dashboard</h1>
        <div className="text-center py-12">
          <p className="text-gray-500">No store is associated with your account.</p>
          <p className="text-sm text-gray-400 mt-2">Please contact an administrator to set up your store.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Store Info Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Store Dashboard</h1>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">{user.store.name}</h2>
            <p className="text-gray-600">{user.store.address}</p>
          </div>
          <div className="text-right">
            <div className="flex items-center justify-end mb-1">
              <StarRating rating={storeStats?.averageRating || 0} readonly />
              <span className="ml-2 text-lg font-medium text-gray-900">
                {storeStats?.averageRating?.toFixed(1) || '0.0'}
              </span>
            </div>
            <p className="text-sm text-gray-600">
              {storeStats?.totalRatings || 0} total ratings
            </p>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-yellow-100">
              <FiStar className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Average Rating</p>
              <p className="text-2xl font-bold text-gray-900">
                {storeStats?.averageRating?.toFixed(1) || '0.0'}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100">
              <FiUsers className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Ratings</p>
              <p className="text-2xl font-bold text-gray-900">
                {storeStats?.totalRatings || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-100">
              <FiMessageSquare className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Comments</p>
              <p className="text-2xl font-bold text-gray-900">
                {ratings.filter(r => r.comment).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Rating Distribution */}
      {storeStats?.ratingDistribution && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Rating Distribution</h3>
          <div className="space-y-3">
            {[5, 4, 3, 2, 1].map((star) => (
              <div key={star} className="flex items-center">
                <span className="text-sm font-medium text-gray-700 w-12">{star} star</span>
                <div className="flex-1 mx-3">
                  <div className="bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-yellow-400 rounded-full h-2" 
                      style={{ 
                        width: `${storeStats.totalRatings > 0 ? 
                          (storeStats.ratingDistribution[star] / storeStats.totalRatings) * 100 : 0}%` 
                      }}
                    ></div>
                  </div>
                </div>
                <span className="text-sm text-gray-600 w-12 text-right">
                  {storeStats.ratingDistribution[star] || 0}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Ratings */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Customer Ratings</h3>
        
        {ratings.length > 0 ? (
          <div className="space-y-4">
            {ratings.slice(0, 10).map((rating) => (
              <div key={rating.id} className="border-l-4 border-blue-400 pl-4 py-3 bg-gray-50 rounded-r">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center">
                    <span className="font-medium text-gray-900">{rating.user_name}</span>
                    <div className="ml-3 flex items-center">
                      <StarRating rating={rating.rating} readonly size={16} />
                      <span className="ml-1 text-sm text-gray-600">({rating.rating})</span>
                    </div>
                  </div>
                  <span className="text-sm text-gray-500">
                    {new Date(rating.created_at).toLocaleDateString()}
                  </span>
                </div>
                {rating.comment && (
                  <p className="text-gray-700 text-sm italic">"{rating.comment}"</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <FiStar className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No ratings yet</h3>
            <p className="mt-1 text-sm text-gray-500">
              Your store hasn't received any ratings yet.
            </p>
          </div>
        )}
      </div>

      {/* Performance Insights */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-700 mb-2">Recent Performance</h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">This Month:</span>
                <span className="text-sm font-medium">
                  {ratings.filter(r => 
                    new Date(r.created_at).getMonth() === new Date().getMonth()
                  ).length} new ratings
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Average this month:</span>
                <span className="text-sm font-medium">
                  {(() => {
                    const thisMonthRatings = ratings.filter(r => 
                      new Date(r.created_at).getMonth() === new Date().getMonth()
                    )
                    const avg = thisMonthRatings.length > 0 ? 
                      thisMonthRatings.reduce((sum, r) => sum + r.rating, 0) / thisMonthRatings.length : 0
                    return avg.toFixed(1)
                  })()}
                </span>
              </div>
            </div>
          </div>
          
          <div>
            <h4 className="font-medium text-gray-700 mb-2">Recommendations</h4>
            <div className="space-y-1 text-sm text-gray-600">
              {storeStats?.averageRating >= 4.5 && (
                <p className="text-green-600">🌟 Excellent rating! Keep up the great work!</p>
              )}
              {storeStats?.averageRating >= 4.0 && storeStats?.averageRating < 4.5 && (
                <p className="text-blue-600">👍 Good performance! Consider engaging more with customers.</p>
              )}
              {storeStats?.averageRating < 4.0 && storeStats?.totalRatings > 0 && (
                <p className="text-orange-600">💡 Focus on customer service improvements.</p>
              )}
              {storeStats?.totalRatings === 0 && (
                <p className="text-gray-600">📢 Encourage customers to leave reviews!</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default StoreOwnerDashboard
