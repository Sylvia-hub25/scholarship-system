import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import apiService from '../services/api'

const Register = ({ onLogin }) => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    username: '',
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    confirm_password: '',
    phone: '',
    date_of_birth: '',
    address: '',
    city: '',
    state: '',
    country: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    
    // Frontend validation
    if (!formData.username || !formData.username.trim()) {
      setError('Username is required')
      return
    }
    
    if (!formData.first_name || !formData.first_name.trim()) {
      setError('First name is required')
      return
    }
    
    if (!formData.last_name || !formData.last_name.trim()) {
      setError('Last name is required')
      return
    }
    
    if (!formData.email || !formData.email.trim()) {
      setError('Email is required')
      return
    }
    
    if (!formData.password) {
      setError('Password is required')
      return
    }
    
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long')
      return
    }
    
    if (formData.password !== formData.confirm_password) {
      setError('Passwords do not match')
      return
    }
    
    if (!formData.date_of_birth) {
      setError('Date of birth is required')
      return
    }
    
    if (!formData.address || !formData.address.trim()) {
      setError('Address is required')
      return
    }
    
    if (!formData.city || !formData.city.trim()) {
      setError('City is required')
      return
    }
    
    if (!formData.state || !formData.state.trim()) {
      setError('State is required')
      return
    }
    
    if (!formData.country || !formData.country.trim()) {
      setError('Country is required')
      return
    }
    
    setLoading(true)

    try {
      // Add user_type and keep confirm_password for backend validation
      const registrationData = {
        ...formData,
        user_type: 'applicant' // Set default user type
      }
      
      console.log('Sending registration data:', registrationData) // Debug log
      const response = await apiService.register(registrationData)
      
              if (response.user) {
          console.log('Registration successful, logging in user:', response.user)
          onLogin(response.user)
          navigate('/dashboard')
        } else {
          setError('Registration failed. Please try again.')
        }
    } catch (error) {
      console.error('Registration error:', error) // Debug log
      
      // Try to extract specific error message from response
      if (error.message && error.message.includes('HTTP error')) {
        try {
          const errorText = error.message.split('message: ')[1]
          console.log('Error text:', errorText)
          
          // Try to parse as JSON
          let errorData
          try {
            errorData = JSON.parse(errorText)
          } catch (parseError) {
            // If not JSON, treat as plain text
            setError(`Registration failed: ${errorText}`)
            return
          }
          
          // Handle different error types
          if (errorData.username) {
            setError(`Username error: ${Array.isArray(errorData.username) ? errorData.username[0] : errorData.username}`)
          } else if (errorData.email) {
            setError(`Email error: ${Array.isArray(errorData.email) ? errorData.email[0] : errorData.email}`)
          } else if (errorData.password) {
            setError(`Password error: ${Array.isArray(errorData.password) ? errorData.password[0] : errorData.password}`)
          } else if (errorData.date_of_birth) {
            setError(`Date of birth error: ${Array.isArray(errorData.date_of_birth) ? errorData.date_of_birth[0] : errorData.date_of_birth}`)
          } else if (errorData.non_field_errors) {
            setError(Array.isArray(errorData.non_field_errors) ? errorData.non_field_errors[0] : errorData.non_field_errors)
          } else if (errorData.error) {
            setError(errorData.error)
          } else {
            setError('Registration failed. Please check your information.')
          }
        } catch (parseError) {
          console.error('Error parsing error message:', parseError)
          setError('Registration failed. Please try again.')
        }
      } else {
        setError('Registration failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card" style={{ maxWidth: '500px' }}>
        <h2>Create Your Account</h2>
        
        {error && <div className="error">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
              placeholder="Enter your username"
            />
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="first_name">First Name</label>
              <input
                type="text"
                id="first_name"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                required
                placeholder="Enter your first name"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="last_name">Last Name</label>
              <input
                type="text"
                id="last_name"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                required
                placeholder="Enter your last name"
              />
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="Enter your email"
            />
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                placeholder="Enter your password"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="confirm_password">Confirm Password</label>
              <input
                type="password"
                id="confirm_password"
                name="confirm_password"
                value={formData.confirm_password}
                onChange={handleChange}
                required
                placeholder="Confirm your password"
              />
            </div>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter your phone number"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="date_of_birth">Date of Birth</label>
              <input
                type="date"
                id="date_of_birth"
                name="date_of_birth"
                value={formData.date_of_birth}
                onChange={handleChange}
                required
              />
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="address">Address</label>
            <textarea
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              required
              placeholder="Enter your full address"
              rows="3"
            />
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="city">City</label>
              <input
                type="text"
                id="city"
                name="city"
                value={formData.city}
                onChange={handleChange}
                required
                placeholder="Enter your city"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="state">State/Province</label>
              <input
                type="text"
                id="state"
                name="state"
                value={formData.state}
                onChange={handleChange}
                required
                placeholder="Enter your state"
              />
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="country">Country</label>
            <input
              type="text"
              id="country"
              name="country"
              value={formData.country}
              onChange={handleChange}
              required
              placeholder="Enter your country"
            />
          </div>
          
          <button 
            type="submit" 
            className="btn" 
            style={{ width: '100%' }}
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>
        
        <div className="text-center mt-3">
          <p>Already have an account? <Link to="/login">Login here</Link></p>
        </div>
      </div>
    </div>
  )
}

export default Register 