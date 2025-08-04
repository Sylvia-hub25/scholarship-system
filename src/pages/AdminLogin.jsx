import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import apiService from '../services/api'

const AdminLogin = ({ onLogin }) => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
    // Clear error when user starts typing
    if (error) setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      console.log('Admin login attempt:', formData)
      const response = await apiService.adminLogin(formData)
      console.log('Admin login response:', response)
      
      if (response.user && response.is_admin) {
        // Create admin object with required fields
        const admin = {
          id: response.user.id,
          email: response.user.email,
          name: `${response.user.first_name || ''} ${response.user.last_name || ''}`.trim() || response.user.username,
          user_type: response.user.user_type
        }
        
        onLogin(admin)
        navigate('/admin/dashboard')
      } else {
        setError('Access denied. Admin privileges required.')
      }
    } catch (error) {
      console.error('Admin login error:', error)
      
      // Handle different types of errors
      if (error.message.includes('403')) {
        setError('Access denied. Admin privileges required.')
      } else if (error.message.includes('400')) {
        setError('Invalid credentials. Please check your email and password.')
      } else if (error.message.includes('NetworkError') || error.message.includes('fetch')) {
        setError('Connection error. Please check your internet connection and try again.')
      } else {
        setError('Login failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Admin Login</h2>
        
        {error && <div className="error">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="Enter admin email"
              disabled={loading}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Enter admin password"
              disabled={loading}
            />
          </div>
          
          <button 
            type="submit" 
            className="btn" 
            style={{ width: '100%' }}
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login as Admin'}
          </button>
        </form>
        
        <div className="text-center mt-3">
          <p><strong>Admin Access Required</strong></p>
          <p>You need admin privileges to access this area.</p>
          <p>Contact the system administrator if you need access.</p>
          
          <div style={{ marginTop: '1rem', fontSize: '0.9em', color: '#666' }}>
            <p><strong>Default Admin Credentials:</strong></p>
            <p>Email: admin@sponsorship.com</p>
            <p>Password: admin123</p>
          </div>
          
          <div style={{ marginBottom: 16, color: '#0c5460', background: '#d1ecf1', padding: 8, borderRadius: 4 }}>
            Any admin can log in using their credentials.
          </div>

          <button 
            type="button" 
            className="btn btn-secondary" 
            style={{ marginTop: '1rem' }}
            onClick={async () => {
              try {
                const response = await apiService.test()
                console.log('Test API response:', response)
                alert(`API Test: ${JSON.stringify(response, null, 2)}`)
              } catch (error) {
                console.error('Test API error:', error)
                alert(`Test API Error: ${error.message}`)
              }
            }}
          >
            Test API Connection
          </button>
        </div>
      </div>
    </div>
  )
}

export default AdminLogin 