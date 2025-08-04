# Complete Frontend Integration Guide - Multi-Step Application Form

## Overview

This guide shows how to implement a complete multi-step application form that captures all credentials before submission and stores them in the database for admin review.

## Frontend Implementation

### 1. Create API Service

Create `src/services/api.js`:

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

  // Application endpoints
  async getApplications() {
    return this.request('/applications/');
  }

  async createApplication(applicationData) {
    return this.request('/applications/create/', {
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

### 2. Enhanced Application Form Component

Create `src/pages/ApplicationForm.jsx`:

```javascript
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import apiService from '../services/api'

const ApplicationForm = ({ user }) => {
  const navigate = useNavigate()
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState({
    // Academic Information
    institution_name: '',
    degree_program: '',
    current_year: '',
    gpa: '',
    expected_graduation: '',
    
    // Activities & Achievements
    academic_achievements: '',
    extracurricular_activities: '',
    
    // Financial Need & Career
    amount_requested: '',
    financial_need_description: '',
    sponsor_preference: '',
    career_goals: '',
    why_sponsorship: '',
    
    // Additional notes
    notes: ''
  })
  
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const validateStep = (step) => {
    switch (step) {
      case 1: // Academic Information
        return formData.institution_name && formData.degree_program && 
               formData.current_year && formData.expected_graduation
      case 2: // Activities & Achievements
        return formData.academic_achievements && formData.extracurricular_activities
      case 3: // Financial Need & Career
        return formData.amount_requested && formData.financial_need_description && 
               formData.career_goals && formData.why_sponsorship
      default:
        return true
    }
  }

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(currentStep + 1)
      setError('')
    } else {
      setError('Please fill in all required fields before proceeding.')
    }
  }

  const prevStep = () => {
    setCurrentStep(currentStep - 1)
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      // Validate all required fields
      if (!validateStep(1) || !validateStep(2) || !validateStep(3)) {
        setError('Please complete all required fields in all steps.')
        setLoading(false)
        return
      }

      // Submit complete application
      await apiService.createApplication(formData)
      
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

  const renderStep1 = () => (
    <div className="form-step">
      <h3>Step 1: Academic Information</h3>
      <div className="form-group">
        <label htmlFor="institution_name">Institution Name *</label>
        <input
          type="text"
          id="institution_name"
          name="institution_name"
          value={formData.institution_name}
          onChange={handleChange}
          required
          placeholder="Enter your institution name"
        />
      </div>

      <div className="form-group">
        <label htmlFor="degree_program">Degree Program *</label>
        <input
          type="text"
          id="degree_program"
          name="degree_program"
          value={formData.degree_program}
          onChange={handleChange}
          required
          placeholder="e.g., Computer Science, Engineering"
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="current_year">Current Year *</label>
          <select
            id="current_year"
            name="current_year"
            value={formData.current_year}
            onChange={handleChange}
            required
          >
            <option value="">Select Year</option>
            <option value="1st Year">1st Year</option>
            <option value="2nd Year">2nd Year</option>
            <option value="3rd Year">3rd Year</option>
            <option value="4th Year">4th Year</option>
            <option value="Graduate">Graduate</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="gpa">GPA</label>
          <input
            type="number"
            id="gpa"
            name="gpa"
            value={formData.gpa}
            onChange={handleChange}
            step="0.01"
            min="0"
            max="4"
            placeholder="e.g., 3.5"
          />
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="expected_graduation">Expected Graduation Date *</label>
        <input
          type="date"
          id="expected_graduation"
          name="expected_graduation"
          value={formData.expected_graduation}
          onChange={handleChange}
          required
        />
      </div>
    </div>
  )

  const renderStep2 = () => (
    <div className="form-step">
      <h3>Step 2: Activities & Achievements</h3>
      <div className="form-group">
        <label htmlFor="academic_achievements">Academic Achievements *</label>
        <textarea
          id="academic_achievements"
          name="academic_achievements"
          value={formData.academic_achievements}
          onChange={handleChange}
          required
          rows="4"
          placeholder="List your academic achievements, awards, honors, scholarships, etc."
        />
      </div>

      <div className="form-group">
        <label htmlFor="extracurricular_activities">Extracurricular Activities *</label>
        <textarea
          id="extracurricular_activities"
          name="extracurricular_activities"
          value={formData.extracurricular_activities}
          onChange={handleChange}
          required
          rows="4"
          placeholder="Describe your involvement in clubs, sports, community service, leadership roles, etc."
        />
      </div>
    </div>
  )

  const renderStep3 = () => (
    <div className="form-step">
      <h3>Step 3: Financial Need & Career Goals</h3>
      <div className="form-group">
        <label htmlFor="amount_requested">Amount Requested ($) *</label>
        <input
          type="number"
          id="amount_requested"
          name="amount_requested"
          value={formData.amount_requested}
          onChange={handleChange}
          required
          min="0"
          step="0.01"
          placeholder="e.g., 5000"
        />
      </div>

      <div className="form-group">
        <label htmlFor="financial_need_description">Financial Need Description *</label>
        <textarea
          id="financial_need_description"
          name="financial_need_description"
          value={formData.financial_need_description}
          onChange={handleChange}
          required
          rows="4"
          placeholder="Explain your financial situation and why you need this sponsorship"
        />
      </div>

      <div className="form-group">
        <label htmlFor="sponsor_preference">Sponsor Preference</label>
        <select
          id="sponsor_preference"
          name="sponsor_preference"
          value={formData.sponsor_preference}
          onChange={handleChange}
        >
          <option value="">No Preference</option>
          <option value="Technology">Technology</option>
          <option value="Healthcare">Healthcare</option>
          <option value="Education">Education</option>
          <option value="Finance">Finance</option>
          <option value="Non-Profit">Non-Profit</option>
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="career_goals">Career Goals *</label>
        <textarea
          id="career_goals"
          name="career_goals"
          value={formData.career_goals}
          onChange={handleChange}
          required
          rows="4"
          placeholder="Describe your career aspirations and how this sponsorship will help"
        />
      </div>

      <div className="form-group">
        <label htmlFor="why_sponsorship">Why You Deserve This Sponsorship *</label>
        <textarea
          id="why_sponsorship"
          name="why_sponsorship"
          value={formData.why_sponsorship}
          onChange={handleChange}
          required
          rows="4"
          placeholder="Explain why you should be selected for this sponsorship opportunity"
        />
      </div>

      <div className="form-group">
        <label htmlFor="notes">Additional Notes</label>
        <textarea
          id="notes"
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          rows="3"
          placeholder="Any additional information you'd like to share"
        />
      </div>
    </div>
  )

  return (
    <div className="application-form-container">
      <div className="form-header">
        <h2>Sponsorship Application Form</h2>
        <div className="step-indicator">
          <div className={`step ${currentStep >= 1 ? 'active' : ''}`}>1. Academic Info</div>
          <div className={`step ${currentStep >= 2 ? 'active' : ''}`}>2. Activities</div>
          <div className={`step ${currentStep >= 3 ? 'active' : ''}`}>3. Financial & Career</div>
        </div>
      </div>

      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}

      <form onSubmit={handleSubmit}>
        {currentStep === 1 && renderStep1()}
        {currentStep === 2 && renderStep2()}
        {currentStep === 3 && renderStep3()}

        <div className="form-actions">
          {currentStep > 1 && (
            <button type="button" onClick={prevStep} className="btn btn-secondary">
              Previous
            </button>
          )}
          
          {currentStep < 3 ? (
            <button type="button" onClick={nextStep} className="btn btn-primary">
              Next
            </button>
          ) : (
            <button type="submit" className="btn btn-success" disabled={loading}>
              {loading ? 'Submitting...' : 'Submit Application'}
            </button>
          )}
        </div>
      </form>
    </div>
  )
}

export default ApplicationForm
```

### 3. Add CSS Styles

Add to `src/index.css`:

```css
/* Application Form Styles */
.application-form-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
}

.form-header {
  text-align: center;
  margin-bottom: 2rem;
}

.step-indicator {
  display: flex;
  justify-content: center;
  margin: 2rem 0;
  gap: 1rem;
}

.step {
  padding: 0.5rem 1rem;
  border: 2px solid #ddd;
  border-radius: 20px;
  background: #f8f9fa;
  color: #666;
  font-weight: 500;
}

.step.active {
  background: #007bff;
  color: white;
  border-color: #007bff;
}

.form-step {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  margin-bottom: 2rem;
}

.form-step h3 {
  margin-bottom: 1.5rem;
  color: #333;
  border-bottom: 2px solid #007bff;
  padding-bottom: 0.5rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-actions {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 2rem;
}

.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;
}

.btn-primary {
  background: #007bff;
  color: white;
}

.btn-secondary {
  background: #6c757d;
  color: white;
}

.btn-success {
  background: #28a745;
  color: white;
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0,0,0,0.2);
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}
```

## Backend API Endpoints

The backend provides these endpoints:

### Application Submission
- `POST /api/applications/create/` - Submit complete application with all data

### Application Management
- `GET /api/applications/` - List user's applications
- `GET /api/applications/{id}/` - Get application details

### Admin Endpoints
- `GET /api/admin/applications/` - List all applications for admin
- `PUT /api/admin/applications/{id}/status/` - Update application status

## Database Storage

All application data is stored in the `users_application` table with these fields:

### Academic Information
- `institution_name`
- `degree_program`
- `current_year`
- `gpa`
- `expected_graduation`

### Activities & Achievements
- `academic_achievements`
- `extracurricular_activities`

### Financial & Career
- `amount_requested`
- `financial_need_description`
- `sponsor_preference`
- `career_goals`
- `why_sponsorship`

### Application Status
- `status` (pending/approved/rejected/under_review)
- `notes`
- `application_date`
- `review_date`
- `reviewed_by`

## Admin Panel Features

The Django admin panel shows:

1. **Application List View**: Shows applicant name, institution, program, amount, status
2. **Detailed Application View**: Organized in sections:
   - Applicant Information
   - Academic Information
   - Achievements & Activities
   - Financial & Career
   - Application Status

3. **Status Management**: Admins can update application status and add review notes
4. **Search & Filter**: Search by name, email, institution, program
5. **Export**: Export application data for review

## Testing the Complete System

1. **Start Django Backend**:
   ```bash
   cd backend
   python manage.py runserver
   ```

2. **Start React Frontend**:
   ```bash
   yarn dev
   ```

3. **Test the Flow**:
   - Register a new user
   - Login and navigate to "Apply Now"
   - Fill out all 3 steps of the application form
   - Submit the application
   - Check the admin panel at `http://localhost:8000/admin/`
   - View the submitted application with all details

This implementation provides a complete, real-world application system that captures all required credentials and stores them properly in the database for admin review. 