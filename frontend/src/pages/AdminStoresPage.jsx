import React, { useState, useEffect } from 'react'
import { FiPlus, FiEdit2, FiSearch, FiTrash2, FiEye, FiStar } from 'react-icons/fi'
import { toast } from 'react-toastify'
import * as storeService from '../services/storeService'
import * as userService from '../services/userService'
import Modal from '../components/common/Modal'
import LoadingSpinner from '../components/common/LoadingSpinner'
import StarRating from '../components/common/StarRating'

function AdminStoresPage() {
  const [stores, setStores] = useState([])
  const [storeOwners, setStoreOwners] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [selectedStore, setSelectedStore] = useState(null)
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: '',
    phone: '',
    description: '',
    owner_id: ''
  })

  useEffect(() => {
    fetchStores()
    fetchStoreOwners()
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

  const fetchStoreOwners = async () => {
    try {
      const response = await userService.getStoreOwners()
      setStoreOwners(response.data.users)
    } catch (error) {
      console.error('Failed to fetch store owners:', error)
    }
  }

  const handleAddStore = async (e) => {
    e.preventDefault()
    try {
      await storeService.createStore(formData)
      toast.success('Store created successfully')
      setShowAddModal(false)
      resetForm()
      fetchStores()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create store')
    }
  }

  const handleUpdateStore = async (e) => {
    e.preventDefault()
    try {
      await storeService.updateStore(selectedStore.id, formData)
      toast.success('Store updated successfully')
      setShowEditModal(false)
      resetForm()
      fetchStores()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update store')
    }
  }

  const handleDeleteStore = async (storeId) => {
    if (window.confirm('Are you sure you want to delete this store?')) {
      try {
        await storeService.deleteStore(storeId)
        toast.success('Store deleted successfully')
        fetchStores()
      } catch (error) {
        toast.error('Failed to delete store')
      }
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      address: '',
      phone: '',
      description: '',
      owner_id: ''
    })
    setSelectedStore(null)
  }

  const openEditModal = (store) => {
    setSelectedStore(store)
    setFormData({
      name: store.name,
      email: store.email,
      address: store.address,
      phone: store.phone || '',
      description: store.description || '',
      owner_id: store.owner_id
    })
    setShowEditModal(true)
  }

  const openDetailModal = (store) => {
    setSelectedStore(store)
    setShowDetailModal(true)
  }

  const filteredStores = stores.filter(store => {
    const searchLower = searchTerm.toLowerCase()
    return (
      store.name.toLowerCase().includes(searchLower) ||
      store.email.toLowerCase().includes(searchLower) ||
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
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold text-gray-900">Manage Stores</h1>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <FiPlus />
            <span>Add Store</span>
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, email, or address..."
            className="pl-10 input-field"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Stores Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Address
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rating
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredStores.map((store) => (
                <tr key={store.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{store.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{store.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{store.address}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <StarRating rating={store.average_rating || 0} readonly size={16} />
                      <span className="ml-2 text-sm text-gray-600">
                        ({store.average_rating?.toFixed(1) || '0.0'})
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => openDetailModal(store)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        <FiEye />
                      </button>
                      <button
                        onClick={() => openEditModal(store)}
                        className="text-indigo-600 hover:text-indigo-900"
                      >
                        <FiEdit2 />
                      </button>
                      <button
                        onClick={() => handleDeleteStore(store.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Store Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false)
          resetForm()
        }}
        title="Add New Store"
        size="large"
      >
        <form onSubmit={handleAddStore} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Store Name</label>
            <input
              type="text"
              className="input-field"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              className="input-field"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Address</label>
            <input
              type="text"
              className="input-field"
              value={formData.address}
              onChange={(e) => setFormData({...formData, address: e.target.value})}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Phone</label>
            <input
              type="tel"
              className="input-field"
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea
              className="input-field"
              rows="3"
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Store Owner</label>
            <select
              className="input-field"
              value={formData.owner_id}
              onChange={(e) => setFormData({...formData, owner_id: e.target.value})}
              required
            >
              <option value="">Select Store Owner</option>
              {storeOwners.map(owner => (
                <option key={owner.id} value={owner.id}>
                  {owner.name} ({owner.email})
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end space-x-2 pt-4">
            <button
              type="button"
              onClick={() => {
                setShowAddModal(false)
                resetForm()
              }}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Add Store
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Store Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false)
          resetForm()
        }}
        title="Edit Store"
        size="large"
      >
        <form onSubmit={handleUpdateStore} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Store Name</label>
            <input
              type="text"
              className="input-field"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              className="input-field"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Address</label>
            <input
              type="text"
              className="input-field"
              value={formData.address}
              onChange={(e) => setFormData({...formData, address: e.target.value})}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Phone</label>
            <input
              type="tel"
              className="input-field"
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea
              className="input-field"
              rows="3"
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Store Owner</label>
            <select
              className="input-field"
              value={formData.owner_id}
              onChange={(e) => setFormData({...formData, owner_id: e.target.value})}
              required
            >
              <option value="">Select Store Owner</option>
              {storeOwners.map(owner => (
                <option key={owner.id} value={owner.id}>
                  {owner.name} ({owner.email})
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end space-x-2 pt-4">
            <button
              type="button"
              onClick={() => {
                setShowEditModal(false)
                resetForm()
              }}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Update Store
            </button>
          </div>
        </form>
      </Modal>

      {/* Store Detail Modal */}
      <Modal
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        title="Store Details"
        size="large"
      >
        {selectedStore && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Store Name</label>
              <p className="mt-1 text-sm text-gray-900">{selectedStore.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <p className="mt-1 text-sm text-gray-900">{selectedStore.email}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Address</label>
              <p className="mt-1 text-sm text-gray-900">{selectedStore.address}</p>
            </div>
            {selectedStore.phone && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Phone</label>
                <p className="mt-1 text-sm text-gray-900">{selectedStore.phone}</p>
              </div>
            )}
            {selectedStore.description && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <p className="mt-1 text-sm text-gray-900">{selectedStore.description}</p>
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700">Rating</label>
              <div className="flex items-center mt-1">
                <StarRating rating={selectedStore.average_rating || 0} readonly />
                <span className="ml-2 text-sm text-gray-600">
                  ({selectedStore.average_rating?.toFixed(1) || '0.0'}) - {selectedStore.total_ratings || 0} ratings
                </span>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Owner</label>
              <p className="mt-1 text-sm text-gray-900">
                {selectedStore.owner_name} ({selectedStore.owner_email})
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Created At</label>
              <p className="mt-1 text-sm text-gray-900">
                {new Date(selectedStore.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default AdminStoresPage
