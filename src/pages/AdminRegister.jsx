import React from 'react'
import { Link, useNavigate } from 'react-router-dom'

const AdminRegister = () => {
  const navigate = useNavigate()

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Admin Registration</h2>
        
        <div className="info-box" style={{ 
          background: '#e3f2fd', 
          border: '1px solid #2196f3', 
          borderRadius: '8px', 
          padding: '20px', 
          marginBottom: '20px' 
        }}>
          <h3 style={{ color: '#1976d2', marginTop: 0 }}>Admin Access Information</h3>
          
          <p><strong>Admin registration is not available publicly.</strong></p>
          
          <p>Admin accounts are created by system administrators and require special privileges. If you need admin access:</p>
          
          <ul style={{ textAlign: 'left', margin: '15px 0' }}>
            <li>Contact the system administrator</li>
            <li>Provide your business justification</li>
            <li>Include your email address for account creation</li>
          </ul>
          
          <div style={{ 
            background: '#fff3cd', 
            border: '1px solid #ffc107', 
            borderRadius: '4px', 
            padding: '12px', 
            margin: '15px 0' 
          }}>
            <p style={{ margin: 0, color: '#856404' }}>
              <strong>Note:</strong> If you already have admin credentials, please use the login page instead.
            </p>
          </div>
        </div>
        
        <div className="text-center">
          <button 
            className="btn" 
            onClick={() => navigate('/admin/login')}
            style={{ marginRight: '10px' }}
          >
            Go to Admin Login
          </button>
          
          <button 
            className="btn btn-secondary" 
            onClick={() => navigate('/')}
          >
            Back to Home
          </button>
        </div>
        
        <div className="text-center mt-3">
          <p>Need help? <Link to="/contact">Contact Support</Link></p>
        </div>
      </div>
    </div>
  )
}

export default AdminRegister 