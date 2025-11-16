import api from './api'

export const updateProfile = (profileData) => api.put('/auth/profile', profileData)
export const changePassword = (passwordData) => api.put('/auth/change-password', passwordData)


export const register = async (userData) => {
  const response = await api.post('/auth/register', userData)
  return response.data
}

export const login = async (email, password) => {
  const response = await api.post('/auth/login', { email, password })
  return response.data
}

export const logout = async () => {
  await api.post('/auth/logout')
}

export const getCurrentUser = async () => {
  const response = await api.get('/auth/me')
  return response.data
}
