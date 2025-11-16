import api from './api'

export const getAllUsers = () => api.get('/users')
export const createUser = (userData) => api.post('/users', userData)
export const updateUser = (userId, userData) => api.put(`/users/${userId}`, userData)
export const deleteUser = (userId) => api.delete(`/users/${userId}`)
export const getStoreOwners = () => api.get('/users/store-owners')


//  export const getAllUsers = async (params = {}) => {
//   const response = await api.get('/users', { params })
//   return response.data
//  }

//  export const getUserById = async (id) => {
//    const response = await api.get(`/users/${id}`)
//   return response.data
// }

//  export const createUser = async (userData) => {
//        const response = await api.post('/users', userData)
//   return response.data
//  }

// export const updateUser = async (id, userData) => {
//   const response = await api.put(`/users/${id}`, userData)
//   return response.data
//  }

// export const updatePassword = async (id, passwordData) => {
//    const response = await api.put(`/users/${id}/password`, passwordData)
//    return response.data
//  }

//  export const deleteUser = async (id) => {
//    const response = await api.delete(`/users/${id}`)
//    return response.data
//  }
