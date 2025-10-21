import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Interceptor para agregar token a las peticiones
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    console.log('Interceptor - URL:', config.url)
    console.log('Interceptor - Método:', config.method)
    console.log('Interceptor - Token disponible:', !!token)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
      console.log('Interceptor - Headers configurados:', config.headers)
    }
    if (config.method === 'post' && config.url === '/posts') {
      console.log('Interceptor - Creando post con datos:', config.data)
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Interceptor para manejar respuestas de error
api.interceptors.response.use(
  (response) => {
    if (response.config.method === 'post' && response.config.url === '/posts') {
      console.log('Interceptor - Respuesta de creación de post:', response.data)
    }
    return response
  },
  (error) => {
    if (error.config?.method === 'post' && error.config?.url === '/posts') {
      console.log('Interceptor - Error en creación de post:', error.response?.data)
    }
    if (error.response?.status === 401) {
      // Token expirado o inválido
      localStorage.removeItem('token')
      localStorage.removeItem('refreshToken')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Servicios específicos
export const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  logout: (refreshToken) => api.post('/auth/logout', { refreshToken }),
  me: () => api.get('/auth/me'),
  changePassword: (currentPassword, newPassword) => 
    api.post('/auth/change-password', { currentPassword, newPassword }),
}

export const postsService = {
  getAll: (params) => api.get('/posts', { params }),
  getById: (id) => api.get(`/posts/${id}`),
  registerView: (id) => api.post(`/posts/${id}/view`),
  create: (data) => api.post('/posts', data),
  update: (id, data) => api.put(`/posts/${id}`, data),
  delete: (id) => api.delete(`/posts/${id}`),
  publish: (id) => api.put(`/posts/${id}/publish`),
  unpublish: (id) => api.put(`/posts/${id}/unpublish`),
  pin: (id) => api.put(`/posts/${id}/pin`),
  search: (params) => api.get('/posts/search', { params }),
}

export const categoriesService = {
  getAll: (params) => api.get('/categories', { params }),
  getById: (id) => api.get(`/categories/${id}`),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
  toggleStatus: (id) => api.put(`/categories/${id}/toggle-status`),
  getPosts: (id, params) => api.get(`/categories/${id}/posts`, { params }),
}

export const usersService = {
  getAll: (params) => api.get('/users', { params }),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  toggleStatus: (id) => api.put(`/users/${id}/toggle-status`),
}

export const uploadService = {
  uploadImage: (file) => {
    const formData = new FormData()
    formData.append('image', file)
    return api.post('/upload/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
  uploadImages: (files) => {
    const formData = new FormData()
    files.forEach(file => formData.append('images', file))
    return api.post('/upload/images', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
  deleteFile: (filename) => api.delete(`/upload/${filename}`),
}