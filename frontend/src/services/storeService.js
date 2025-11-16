import api from './api'


export const getAllStores = () => api.get('/stores')
export const createStore = (storeData) => api.post('/stores', storeData)
export const updateStore = (storeId, storeData) => api.put(`/stores/${storeId}`, storeData)
export const deleteStore = (storeId) => api.delete(`/stores/${storeId}`)
export const getStoreStats = (storeId) => api.get(`/stores/${storeId}/stats`)


// export const getAllStores = async (params = {}) => {
//    const response = await api.get('/stores', { params })
//    return response.data
//  }

// export const getStoreById = async (id) => {
//   const response = await api.get(`/stores/${id}`)
//   return response.data
// }

// export const createStore = async (storeData) => {
//   const response = await api.post('/stores', storeData)
//   return response.data
//  }

// export const updateStore = async (id, storeData) => {
//   const response = await api.put(`/stores/${id}`, storeData)
//   return response.data
// }

//  export const deleteStore = async (id) => {
//   const response = await api.delete(`/stores/${id}`)
//    return response.data
//  }

 export const getDashboardStats = async () => {
  const response = await api.get('/stores/admin/dashboard-stats')
   return response.data
 }
