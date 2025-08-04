import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import apiService, { formatUGX } from '../services/api'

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
    why_sponsorship: '',
    notes: ''
  })
  const [currentStep, setCurrentStep] = useState(1)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [currentApplicationCount, setCurrentApplicationCount] = useState(0)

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
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
      setError('')
    }
  }

  // Fetch current application count on component mount
  useEffect(() => {
    const fetchApplicationCount = async () => {
      try {
        const response = await apiService.getApplications()
        const applicationsArray = Array.isArray(response) 
          ? response 
          : (response?.results || response?.applications || [])
        setCurrentApplicationCount(applicationsArray.length)
      } catch (error) {
        console.error('Error fetching application count:', error)
      }
    }
    
    if (user) {
      fetchApplicationCount()
    }
  }, [user])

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

      // Submit complete application to backend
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
    <div>
      <h3>Academic Information</h3>
      <div className="form-row">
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
          <label htmlFor="gpa">GPA (Grade Point Average)</label>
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
    <div>
      <h3>Activities & Achievements</h3>
      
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
    <div>
      <h3>Financial Need & Career Goals</h3>
      
      <div className="form-group">
        <label htmlFor="amount_requested">Amount Requested (UGX) *</label>
        <input
          type="number"
          id="amount_requested"
          name="amount_requested"
          value={formData.amount_requested}
          onChange={handleChange}
          required
          min="1000"
          step="1000"
          placeholder="Enter amount in Ugandan Shillings"
        />
        <small style={{ color: '#666', fontSize: '0.9em', marginTop: '0.5rem', display: 'block' }}>
          💡 Typical amounts: 500,000 - 5,000,000 UGX for tuition fees, books, and living expenses
        </small>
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
      
      <div className="form-row">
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
          placeholder="Describe your career aspirations and how this sponsorship will help you achieve them"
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
          placeholder="Explain why you are a strong candidate for sponsorship"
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
      
      <div className="card" style={{ backgroundColor: '#f8f9fa', marginTop: '2rem' }}>
        <h4>Application Summary</h4>
        <p><strong>Institution:</strong> {formData.institution_name}</p>
        <p><strong>Program:</strong> {formData.degree_program}</p>
        <p><strong>Amount Requested:</strong> {formatUGX(formData.amount_requested)}</p>
        <p><strong>Expected Graduation:</strong> {formData.expected_graduation}</p>
      </div>
    </div>
  )

  return (
    <div className="container">
      <div className="form-container">
        <div className="text-center mb-3">
          <h2>Sponsorship Application</h2>
          <p>Complete your application to connect with potential sponsors</p>
        </div>

        {/* Progress Bar */}
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <span className={currentStep >= 1 ? 'active' : ''}>Academic Info</span>
            <span className={currentStep >= 2 ? 'active' : ''}>Activities & Achievements</span>
            <span className={currentStep >= 3 ? 'active' : ''}>Financial & Career</span>
          </div>
          <div style={{ 
            width: '100%', 
            height: '4px', 
            backgroundColor: '#e1e5e9',
            borderRadius: '2px'
          }}>
            <div style={{ 
              width: `${(currentStep / 3) * 100}%`, 
              height: '100%', 
              backgroundColor: '#667eea',
              borderRadius: '2px',
              transition: 'width 0.3s ease'
            }}></div>
          </div>
        </div>

                 {error && <div className="error">{error}</div>}
         {success && <div className="success">{success}</div>}
         
                   {/* Application Limit Warning */}
          <div style={{ 
            marginBottom: '1rem', 
            padding: '1rem', 
            backgroundColor: '#fff3cd', 
            border: '1px solid #ffeaa7',
            borderRadius: '4px',
            color: '#856404'
          }}>
            <strong>⚠️ Important Notice:</strong>
            <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.9em' }}>
              You currently have {currentApplicationCount} application{currentApplicationCount !== 1 ? 's' : ''}. 
              The system automatically keeps only your most recent application. 
              {currentApplicationCount >= 1 && (
                <span style={{ fontWeight: 'bold', color: '#d63031' }}>
                  {' '}When you submit this application, your old application will be automatically deleted.
                </span>
              )}
            </p>
          </div>

        <form onSubmit={handleSubmit}>
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem' }}>
            {currentStep > 1 && (
              <button type="button" onClick={prevStep} className="btn btn-secondary">
                Previous
              </button>
            )}
            
            {currentStep < 3 ? (
              <button type="button" onClick={nextStep} className="btn" style={{ marginLeft: 'auto' }}>
                Next
              </button>
            ) : (
              <button 
                type="submit" 
                className="btn" 
                style={{ marginLeft: 'auto' }}
                disabled={loading}
              >
                {loading ? 'Submitting...' : 'Submit Application'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}

export default ApplicationForm 