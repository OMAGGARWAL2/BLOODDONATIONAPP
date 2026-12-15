import axios from 'axios'

// In local browser setups the frontend can run on a different port from the
// Express server, so call the backend directly. Hosted builds use the /api
// rewrite unless VITE_API_URL points at a separately hosted API.
const isLocalHost = ['localhost', '127.0.0.1'].includes(window.location.hostname)
const API_URL = (
  import.meta.env.VITE_API_URL ||
  (isLocalHost ? 'http://localhost:5000/api/auth' : '/api/auth')
).replace(/\/+$/, '')

function saveSession(data) {
  if (!data?.token || !data?.user) {
    throw new Error('The server returned an incomplete sign-in response. Please try again.')
  }
  localStorage.setItem('authToken', data.token)
  localStorage.setItem('userName', data.user.name)
  localStorage.setItem('userEmail', data.user.email)
  return data
}

function getAuthError(error, action) {
  if (error.response?.data?.message) return error.response.data.message
  if (error.code === 'ERR_NETWORK') {
    return `Cannot reach the sign-in server at ${API_URL}. Start the backend on port 5000 and try again.`
  }
  return error.message || `${action} failed. Please try again.`
}

const authService = {
  async signup(name, email, password) {
    try {
      const response = await axios.post(`${API_URL}/signup`, {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password
      })
      return saveSession(response.data)
    } catch (error) {
      throw new Error(getAuthError(error, 'Signup'))
    }
  },

  async login(email, password) {
    try {
      const response = await axios.post(`${API_URL}/login`, { email: email.trim().toLowerCase(), password })
      return saveSession(response.data)
    } catch (error) {
      throw new Error(getAuthError(error, 'Login'))
    }
  },

  async verifyToken(token) {
    const response = await axios.get(`${API_URL}/verify`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    return response.data
  },

  logout() {
    localStorage.removeItem('authToken')
    localStorage.removeItem('userName')
    localStorage.removeItem('userEmail')
  }
}

export default authService
