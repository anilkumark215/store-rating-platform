import React, { useState, useEffect } from 'react'
import { FiSearch, FiMapPin, FiStar, FiEdit3 } from 'react-icons/fi'
import { toast } from 'react-toastify'
import * as storeService from '../services/storeService'
import * as ratingService from '../services/ratingService'
import { useAuth } from '../context/AuthContext'
import StarRating from '../components/common/StarRating'
import Modal from '../components/common/Modal'
import LoadingSpinner from '../components/common/LoadingSpinner'

function StoresPage() {
  const { user, isUser, isAdmin } = useAuth()
  const [stores, setStores] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showRatingModal, setShowRatingModal] = useState(false)
  const [selectedStore, setSelectedStore] = useState(null)
  const [newRating, setNewRating] = useState(0)
  const [comment, setComment] = useState('')
  const [editingRating, setEditingRating] = useState(false)

  useEffect(() => {
    fetchStores()
  }, [])

  const fetchStores = async () => {
    setLoading(true)
    try {
      const response = await storeService.getAllStores()
      setStores(response.data.stores)
    } catch (error) {
      toast.error('Failed to fetch stores')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitRating = async (e) => {
    e.preventDefault()
    if (newRating === 0) {
      toast.error('Please select a rating')
      return
    }

    try {
      if (editingRating) {
        await ratingService.updateRating(selectedStore.user_rating_id, {
          rating: newRating,
          comment
        })
        toast.success('Rating updated successfully')
      } else {
        await ratingService.createRating({
          store_id: selectedStore.id,
          rating: newRating,
          comment
        })
        toast.success('Rating submitted successfully')
      }
      
      setShowRatingModal(false)
      resetRatingForm()
      fetchStores() // Refresh to get updated ratings
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit rating')
    }
  }

  const openRatingModal = (store, isEdit = false) => {
    setSelectedStore(store)
    setEditingRating(isEdit)
    
    if (isEdit && store.user_rating) {
      setNewRating(store.user_rating)
      setComment(store.user_comment || '')
    } else {
      setNewRating(0)
      setComment('')
    }
    
    setShowRatingModal(true)
  }

  const resetRatingForm = () => {
    setSelectedStore(null)
    setNewRating(0)
    setComment('')
    setEditingRating(false)
  }

  const filteredStores = stores.filter(store => {
    const searchLower = searchTerm.toLowerCase()
    return (
      store.name.toLowerCase().includes(searchLower) ||
      store.address.toLowerCase().includes(searchLower)
    )
  })

  if (loading) {
    return <LoadingSpinner />
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Browse Stores</h1>
        <p className="text-gray-600 mb-4">
          Discover and rate amazing stores in your area.
        </p>

        {/* Search */}
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search stores by name or address..."
            className="pl-10 input-field"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Stores Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStores.map((store) => (
          <div key={store.id} className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
            <div className="p-6">
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-lg font-semibold text-gray-900 truncate">{store.name}</h3>
                <div className="flex items-center">
                  <StarRating rating={store.average_rating || 0} readonly size={16} />
                  <span className="ml-1 text-sm text-gray-600">
                    ({store.average_rating?.toFixed(1) || '0.0'})
                  </span>
                </div>
              </div>

              <div className="flex items-start text-sm text-gray-600 mb-3">
                <FiMapPin className="flex-shrink-0 mt-0.5 mr-2" />
                <span className="line-clamp-2">{store.address}</span>
              </div>

              {store.description && (
                <p className="text-sm text-gray-600 mb-4 line-clamp-3">{store.description}</p>
              )}

              <div className="space-y-2">
                <div className="text-sm text-gray-500">
                  Total ratings: {store.total_ratings || 0}
                </div>

                {(isUser || isAdmin) && (
                  <div className="space-y-2">
                    {store.user_rating ? (
                      <div className="bg-blue-50 rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-blue-700">Your Rating:</span>
                          <button
                            onClick={() => openRatingModal(store, true)}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            <FiEdit3 size={14} />
                          </button>
                        </div>
                        <div className="flex items-center mb-1">
                          <StarRating rating={store.user_rating} readonly size={14} />
                          <span className="ml-2 text-sm text-blue-700">({store.user_rating})</span>
                        </div>
                        {store.user_comment && (
                          <p className="text-sm text-blue-600 italic">"{store.user_comment}"</p>
                        )}
                      </div>
                    ) : (
                      <button
                        onClick={() => openRatingModal(store)}
                        className="w-full btn-primary text-sm"
                      >
                        <FiStar className="inline mr-2" />
                        Rate this store
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredStores.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No stores found matching your search.</p>
        </div>
      )}

      {/* Rating Modal */}
      <Modal
        isOpen={showRatingModal}
        onClose={() => {
          setShowRatingModal(false)
          resetRatingForm()
        }}
        title={editingRating ? 'Edit Your Rating' : 'Rate Store'}
      >
        {selectedStore && (
          <form onSubmit={handleSubmitRating} className="space-y-4">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">{selectedStore.name}</h3>
              <p className="text-sm text-gray-600">{selectedStore.address}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Your Rating</label>
              <div className="flex items-center space-x-2">
                <StarRating
                  rating={newRating}
                  onRatingChange={setNewRating}
                  size={24}
                />
                <span className="text-sm text-gray-600">({newRating}/5)</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Comment (optional)
              </label>
              <textarea
                className="input-field"
                rows="3"
                placeholder="Share your experience..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <button
                type="button"
                onClick={() => {
                  setShowRatingModal(false)
                  resetRatingForm()
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                {editingRating ? 'Update Rating' : 'Submit Rating'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  )
}

export default StoresPage
