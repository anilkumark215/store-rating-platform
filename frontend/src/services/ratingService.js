import api from './api'

// export const getStoreRatings = (storeId) => api.get(`/ratings/store/${storeId}`)
export const createRating = (ratingData) => api.post('/ratings', ratingData)
// export const updateRating = (ratingId, ratingData) => api.put(`/ratings/${ratingId}`, ratingData)


export const getAllRatings = async (params = {}) => {
  const response = await api.get('/ratings', { params })
  return response.data
}

export const getStoreRatings = async (storeId, params = {}) => {
  const response = await api.get(`/ratings/store/${storeId}`, { params })
  return response.data
}

export const submitRating = async (ratingData) => {
  const response = await api.post('/ratings', ratingData)
  return response.data
}

export const updateRating = async (id, ratingData) => {
  const response = await api.put(`/ratings/${id}`, ratingData)
  return response.data
}

export const deleteRating = async (id) => {
  const response = await api.delete(`/ratings/${id}`)
  return response.data
}
