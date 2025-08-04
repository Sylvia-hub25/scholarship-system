# Frontend-Backend Integration Guide

## Overview

This guide shows how to connect your React frontend with the Django REST Framework backend.

## API Configuration

### 1. Create API Service

Create `src/services/api.js` in your React project:

```javascript
const API_BASE_URL = 'http://localhost:8000/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  // Get auth token from localStorage
  getAuthToken() {
    return localStorage.getItem('authToken');
  }

  // Set auth token
  setAuthToken(token) {
    localStorage.setItem('authToken', token);
  }

  // Remove auth token
  removeAuthToken() {
    localStorage.removeItem('authToken');
  }

  // Make API request with authentication
  async request(endpoint, options = {}) {
    const token = this.getAuthToken();
    
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, config);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Authentication endpoints
  async register(userData) {
    return this.request('/register/', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async login(credentials) {
    const response = await this.request('/login/', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    
    if (response.tokens) {
      this.setAuthToken(response.tokens.access);
    }
    
    return response;
  }

  async logout() {
    this.removeAuthToken();
  }

  // User endpoints
  async getProfile() {
    return this.request('/profile/');
  }

  async updateProfile(profileData) {
    return this.request('/profile/update/', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  // Applicant profile endpoints
  async getApplicantProfile() {
    return this.request('/applicant-profile/');
  }

  async createApplicantProfile(profileData) {
    return this.request('/applicant-profile/', {
      method: 'POST',
      body: JSON.stringify(profileData),
    });
  }

  async updateApplicantProfile(profileData) {
    return this.request('/applicant-profile/', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  // Application endpoints
  async getApplications() {
    return this.request('/applications/');
  }

  async createApplication(applicationData) {
    return this.request('/applications/', {
      method: 'POST',
      body: JSON.stringify(applicationData),
    });
  }

  async getApplication(id) {
    return this.request(`/applications/${id}/`);
  }

  // Admin endpoints
  async getAdminDashboard() {
    return this.request('/admin/dashboard/');
  }

  async getAllApplications() {
    return this.request('/admin/applications/');
  }

  async updateApplicationStatus(id, statusData) {
    return this.request(`/admin/applications/${id}/status/`, {
      method: 'PUT',
      body: JSON.stringify(statusData),
    });
  }
}

export default new ApiService();
```

### 2. Update Login Component

Replace the mock login in `src/pages/Login.jsx`:

```javascript
import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import apiService from '../services/api'

const Login = ({ onLogin }) => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    username: '',
    password: ''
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
    setLoading(true)

    try {
      const response = await apiService.login(formData)
      
      onLogin(response.user)
      navigate('/dashboard')
    } catch (error) {
      setError('Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  // ... rest of component remains the same
}
```

### 3. Update Register Component

Replace the mock registration in `src/pages/Register.jsx`:

```javascript
import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import apiService from '../services/api'

const Register = ({ onLogin }) => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirm_password: '',
    first_name: '',
    last_name: '',
    phone: '',
    date_of_birth: '',
    address: '',
    city: '',
    state: '',
    country: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    
    if (formData.password !== formData.confirm_password) {
      setError('Passwords do not match')
      return
    }
    
    setLoading(true)

    try {
      const response = await apiService.register(formData)
      
      onLogin(response.user)
      navigate('/dashboard')
    } catch (error) {
      setError('Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // ... rest of component remains the same
}
```

### 4. Update Application Form

Replace the mock submission in `src/pages/ApplicationForm.jsx`:

```javascript
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import apiService from '../services/api'

const ApplicationForm = ({ user }) => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    institution_name: '',
    degree_program: '',
    current_year: '',
    gpa: '',
    expected_graduation: '',
    academic_achievements: '',
    extracurricular_activities: '',
    financial_need_description: '',
    amount_requested: '',
    sponsor_preference: '',
    career_goals: '',
    why_sponsorship: ''
  })
  const [currentStep, setCurrentStep] = useState(1)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      // First create applicant profile
      await apiService.createApplicantProfile(formData)
      
      // Then create application
      await apiService.createApplication({
        amount_requested: formData.amount_requested,
        notes: formData.financial_need_description
      })
      
      setSuccess('Application submitted successfully! You will be notified once it is reviewed.')
      setTimeout(() => {
        navigate('/dashboard')
      }, 2000)
    } catch (error) {
      setError('Failed to submit application. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // ... rest of component remains the same
}
```

### 5. Update Dashboard

Replace the mock data in `src/pages/Dashboard.jsx`:

```javascript
import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import apiService from '../services/api'

const Dashboard = ({ user }) => {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const data = await apiService.getApplications()
        setApplications(data.results || data)
      } catch (error) {
        console.error('Failed to fetch applications:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchApplications()
  }, [])

  // ... rest of component remains the same
}
```

### 6. Update Admin Dashboard

Replace the mock data in `src/pages/AdminDashboard.jsx`:

```javascript
import React, { useState, useEffect } from 'react'
import apiService from '../services/api'

const AdminDashboard = ({ admin }) => {
  const [applicants, setApplicants] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedApplicant, setSelectedApplicant] = useState(null)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    const fetchApplicants = async () => {
      try {
        const data = await apiService.getAllApplications()
        setApplicants(data.results || data)
      } catch (error) {
        console.error('Failed to fetch applicants:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchApplicants()
  }, [])

  const handleStatusChange = async (applicantId, newStatus) => {
    try {
      await apiService.updateApplicationStatus(applicantId, { status: newStatus })
      
      // Update local state
      setApplicants(applicants.map(app => 
        app.id === applicantId ? { ...app, status: newStatus } : app
      ))
    } catch (error) {
      console.error('Failed to update status:', error)
    }
  }

  // ... rest of component remains the same
}
```

## Environment Configuration

### 1. Create Environment File

Create `.env` file in your React project root:

```env
REACT_APP_API_BASE_URL=http://localhost:8000/api
REACT_APP_BACKEND_URL=http://localhost:8000
```

### 2. Update API Service

Update the API base URL in `src/services/api.js`:

```javascript
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000/api';
```

## CORS Configuration

Make sure your Django backend has CORS properly configured in `settings.py`:

```python
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

CORS_ALLOW_CREDENTIALS = True
```

## Testing the Integration

1. **Start Django Backend:**
   ```bash
   cd backend
   python manage.py runserver
   ```

2. **Start React Frontend:**
   ```bash
   cd ..  # back to project root
   yarn dev
   ```

3. **Test the Integration:**
   - Register a new user
   - Login with credentials
   - Submit an application
   - Check admin panel

## Error Handling

Add proper error handling in your API service:

```javascript
async request(endpoint, options = {}) {
  try {
    const response = await fetch(`${this.baseURL}${endpoint}`, config);
    
    if (response.status === 401) {
      // Token expired or invalid
      this.removeAuthToken();
      window.location.href = '/login';
      return;
    }
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('API request failed:', error);
    throw error;
  }
}
```

## Production Deployment

For production, update the API base URL to point to your production backend:

```javascript
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'https://your-backend-domain.com/api';
```

This integration guide provides a complete solution for connecting your React frontend with the Django backend! 