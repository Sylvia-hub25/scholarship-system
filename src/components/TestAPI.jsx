import React, { useState } from 'react'
import apiService from '../services/api'

const TestAPI = () => {
  const [testResult, setTestResult] = useState('')
  const [loading, setLoading] = useState(false)

  const testAPI = async () => {
    setLoading(true)
    setTestResult('')
    
    try {
      const result = await apiService.test()
      setTestResult(JSON.stringify(result, null, 2))
    } catch (error) {
      setTestResult(`Error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const testApplicationCreation = async () => {
    setLoading(true)
    setTestResult('')
    
    try {
      const testData = {
        institution_name: 'Test University',
        degree_program: 'Computer Science',
        current_year: '2nd Year',
        gpa: '3.5',
        expected_graduation: '2025-05-15',
        academic_achievements: 'Dean\'s List, Academic Excellence Award',
        extracurricular_activities: 'Student Council, Coding Club',
        amount_requested: '5000.00',
        financial_need_description: 'Need financial support for tuition',
        sponsor_preference: 'Technology',
        career_goals: 'Become a software engineer',
        why_sponsorship: 'Dedicated student with strong academic record',
        notes: 'Test application'
      }
      
      const result = await apiService.createApplication(testData)
      setTestResult(JSON.stringify(result, null, 2))
    } catch (error) {
      setTestResult(`Error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const testRegistration = async () => {
    setLoading(true)
    setTestResult('')
    
    try {
      const testUserData = {
        username: `testuser_${Date.now()}`, // Unique username
        first_name: 'Test',
        last_name: 'User',
        email: `test${Date.now()}@example.com`, // Unique email
        password: 'testpass123',
        confirm_password: 'testpass123',
        phone: '+1234567890',
        date_of_birth: '1995-01-01',
        address: '123 Test Street',
        city: 'Test City',
        state: 'Test State',
        country: 'Test Country',
        user_type: 'applicant'
      }
      
      console.log('=== REGISTRATION TEST START ===')
      console.log('Testing registration with data:', testUserData)
      console.log('API Base URL:', apiService.baseURL)
      
      const result = await apiService.register(testUserData)
      console.log('Registration successful:', result)
      setTestResult(JSON.stringify(result, null, 2))
    } catch (error) {
      console.error('=== REGISTRATION TEST ERROR ===')
      console.error('Error type:', typeof error)
      console.error('Error message:', error.message)
      console.error('Error stack:', error.stack)
      console.error('Full error object:', error)
      setTestResult(`Registration Error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const testSimpleRegistration = async () => {
    setLoading(true)
    setTestResult('')
    
    try {
      console.log('=== SIMPLE REGISTRATION TEST ===')
      
      // Test with minimal data
      const simpleData = {
        username: `simple_${Date.now()}`,
        first_name: 'Simple',
        last_name: 'User',
        email: `simple${Date.now()}@test.com`,
        password: 'password123',
        confirm_password: 'password123',
        date_of_birth: '1990-01-01',
        address: 'Test Address',
        city: 'Test City',
        state: 'Test State',
        country: 'Test Country',
        user_type: 'applicant'
      }
      
      console.log('Simple registration data:', simpleData)
      
      const result = await apiService.register(simpleData)
      console.log('Simple registration successful:', result)
      setTestResult(JSON.stringify(result, null, 2))
    } catch (error) {
      console.error('Simple registration error:', error)
      setTestResult(`Simple Registration Error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const testApplicationWithUser = async () => {
    setLoading(true)
    setTestResult('')
    
    try {
      console.log('=== APPLICATION WITH USER TEST ===')
      
      // First register a user
      const userData = {
        username: `appuser_${Date.now()}`,
        first_name: 'Application',
        last_name: 'User',
        email: `appuser${Date.now()}@test.com`,
        password: 'password123',
        confirm_password: 'password123',
        date_of_birth: '1990-01-01',
        address: 'Test Address',
        city: 'Test City',
        state: 'Test State',
        country: 'Test Country',
        user_type: 'applicant'
      }
      
      console.log('Registering user:', userData)
      const userResult = await apiService.register(userData)
      console.log('User registered:', userResult)
      
      // Then create an application
      const appData = {
        institution_name: 'Application Test University',
        degree_program: 'Data Science',
        current_year: '3rd Year',
        gpa: '3.8',
        expected_graduation: '2026-06-15',
        academic_achievements: 'President\'s List, Research Assistant',
        extracurricular_activities: 'Data Science Club, Hackathon Winner',
        amount_requested: '7500.00',
        financial_need_description: 'Need support for advanced courses and research',
        sponsor_preference: 'Tech Companies',
        career_goals: 'Data Scientist at leading tech companies',
        why_sponsorship: 'Passionate about data science and AI',
        notes: 'Test application with registered user'
      }
      
      console.log('Creating application:', appData)
      const appResult = await apiService.createApplication(appData)
      console.log('Application created:', appResult)
      
      setTestResult(JSON.stringify({
        user: userResult,
        application: appResult
      }, null, 2))
      
    } catch (error) {
      console.error('Application with user test error:', error)
      setTestResult(`Application with User Test Error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const testCompleteFlow = async () => {
    setLoading(true)
    setTestResult('')
    
    try {
      console.log('=== COMPLETE FLOW TEST ===')
      
      // Step 1: Register a user
      const userData = {
        username: `flowuser_${Date.now()}`,
        first_name: 'Flow',
        last_name: 'Test',
        email: `flow${Date.now()}@test.com`,
        password: 'password123',
        confirm_password: 'password123',
        date_of_birth: '1990-01-01',
        address: 'Test Address',
        city: 'Test City',
        state: 'Test State',
        country: 'Test Country',
        user_type: 'applicant'
      }
      
      console.log('Step 1: Registering user')
      const userResult = await apiService.register(userData)
      console.log('User registered:', userResult)
      
      // Step 2: Create an application
      const appData = {
        institution_name: 'Flow Test University',
        degree_program: 'Computer Science',
        current_year: '2nd Year',
        gpa: '3.9',
        expected_graduation: '2025-05-15',
        academic_achievements: 'Dean\'s List, Academic Excellence',
        extracurricular_activities: 'Programming Club, Hackathon Winner',
        amount_requested: '6000.00',
        financial_need_description: 'Need support for advanced programming courses',
        sponsor_preference: 'Technology',
        career_goals: 'Software Engineer at top tech companies',
        why_sponsorship: 'Dedicated student with strong programming skills',
        notes: 'Complete flow test application'
      }
      
      console.log('Step 2: Creating application')
      const appResult = await apiService.createApplication(appData)
      console.log('Application created:', appResult)
      
      // Step 3: Fetch applications for the user
      console.log('Step 3: Fetching applications')
      const applicationsResult = await apiService.getApplications()
      console.log('Applications fetched:', applicationsResult)
      
      setTestResult(JSON.stringify({
        user: userResult,
        application: appResult,
        applications_fetched: applicationsResult
      }, null, 2))
      
    } catch (error) {
      console.error('Complete flow test error:', error)
      setTestResult(`Complete Flow Test Error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const testLoginFlow = async () => {
    setLoading(true)
    setTestResult('')
    
    try {
      console.log('=== LOGIN FLOW TEST ===')
      
      // Step 1: Register a user first
      const userData = {
        username: `loginuser_${Date.now()}`,
        first_name: 'Login',
        last_name: 'Test',
        email: `login${Date.now()}@test.com`,
        password: 'password123',
        confirm_password: 'password123',
        date_of_birth: '1990-01-01',
        address: 'Test Address',
        city: 'Test City',
        state: 'Test State',
        country: 'Test Country',
        user_type: 'applicant'
      }
      
      console.log('Step 1: Registering user for login test')
      const userResult = await apiService.register(userData)
      console.log('User registered:', userResult)
      
      // Step 2: Try to login with the same credentials
      const loginCredentials = {
        email: userData.email,
        password: userData.password
      }
      
      console.log('Step 2: Attempting login with registered credentials')
      const loginResult = await apiService.login(loginCredentials)
      console.log('Login result:', loginResult)
      
      setTestResult(JSON.stringify({
        registration: userResult,
        login: loginResult,
        test_credentials: loginCredentials
      }, null, 2))
      
    } catch (error) {
      console.error('Login flow test error:', error)
      setTestResult(`Login Flow Test Error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <h2>API Test Component</h2>
      
      <div style={{ marginBottom: '1rem' }}>
        <button 
          onClick={testAPI} 
          disabled={loading}
          style={{ marginRight: '1rem' }}
        >
          {loading ? 'Testing...' : 'Test API Connection'}
        </button>
        
        <button 
          onClick={testApplicationCreation} 
          disabled={loading}
          style={{ marginRight: '1rem' }}
        >
          {loading ? 'Testing...' : 'Test Application Creation'}
        </button>

        <button 
          onClick={testRegistration} 
          disabled={loading}
          style={{ marginRight: '1rem' }}
        >
          {loading ? 'Testing...' : 'Test Registration'}
        </button>

        <button 
          onClick={testSimpleRegistration} 
          disabled={loading}
          style={{ marginRight: '1rem' }}
        >
          {loading ? 'Testing...' : 'Test Simple Registration'}
        </button>

        <button 
          onClick={testApplicationWithUser} 
          disabled={loading}
          style={{ marginRight: '1rem' }}
        >
          {loading ? 'Testing...' : 'Test App with User'}
        </button>

        <button 
          onClick={testCompleteFlow} 
          disabled={loading}
          style={{ marginRight: '1rem' }}
        >
          {loading ? 'Testing...' : 'Test Complete Flow'}
        </button>

        <button 
          onClick={testLoginFlow} 
          disabled={loading}
        >
          {loading ? 'Testing...' : 'Test Login Flow'}
        </button>
      </div>
      
      <div style={{ marginBottom: '1rem', padding: '1rem', backgroundColor: '#f0f0f0', borderRadius: '5px' }}>
        <h4>Debug Instructions:</h4>
        <ol>
          <li>Open browser console (F12 → Console tab)</li>
          <li>Click any test button above</li>
          <li>Check console for detailed logs</li>
          <li>Share any error messages you see</li>
        </ol>
      </div>
      
      {testResult && (
        <div style={{ 
          backgroundColor: '#f5f5f5', 
          padding: '1rem', 
          borderRadius: '5px',
          whiteSpace: 'pre-wrap',
          fontFamily: 'monospace'
        }}>
          <h3>Result:</h3>
          {testResult}
        </div>
      )}
    </div>
  )
}

export default TestAPI 