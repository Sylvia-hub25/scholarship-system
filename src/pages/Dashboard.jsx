import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import apiService, { formatUGX } from '../services/api'

const Dashboard = ({ user }) => {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        console.log('Fetching applications for user:', user)
        const response = await apiService.getApplications()
        console.log('Applications fetched:', response)
        // Handle paginated response or direct array
        const applicationsArray = Array.isArray(response) 
          ? response 
          : (response?.results || response?.applications || response || [])
        console.log('Processed applications array:', applicationsArray)
        setApplications(applicationsArray)
      } catch (error) {
        console.error('Error fetching applications:', error)
        setError('Failed to load applications')
        setApplications([])
      } finally {
        setLoading(false)
      }
    }

    if (user) {
      fetchApplications()
    } else {
      setLoading(false)
    }
  }, [user])

  const getStatusBadge = (status) => {
    const statusClasses = {
      pending: 'status-pending',
      approved: 'status-approved',
      rejected: 'status-rejected'
    }
    return <span className={`status ${statusClasses[status]}`}>{status.toUpperCase()}</span>
  }

  if (loading) {
    return (
      <div className="container dashboard">
        <div className="loading" style={{ textAlign: 'center', padding: '2rem' }}>
          <h2>Loading your dashboard...</h2>
          <p>Please wait while we fetch your applications.</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container dashboard">
        <div className="error" style={{ margin: '2rem 0' }}>
          {error}
        </div>
      </div>
    )
  }

  return (
    <div className="container dashboard">
      <div className="dashboard-header">
        <h1>Welcome back, {user.first_name}!</h1>
        <p>Manage your sponsorship applications and track your progress</p>
      </div>

      {/* Quick Stats */}
      <div className="dashboard-grid">
        <div className="card">
          <h3>📊 Total Applications</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#667eea' }}>
            {applications.length}
          </p>
        </div>
        
        <div className="card">
          <h3>✅ Approved</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#28a745' }}>
            {applications.filter(app => app.status === 'approved').length}
          </p>
        </div>
        
        <div className="card">
          <h3>⏳ Pending</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ffc107' }}>
            {applications.filter(app => app.status === 'pending').length}
          </p>
        </div>
        
        <div className="card">
          <h3>💰 Total Requested</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#667eea' }}>
            {formatUGX(applications.reduce((sum, app) => sum + app.amount_requested, 0))}
          </p>
        </div>
      </div>

             {/* Quick Actions */}
       <div className="card">
         <h3>Quick Actions</h3>
         <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
           <Link to="/apply" className="btn">Submit New Application</Link>
           <Link to="/profile" className="btn btn-secondary">Update Profile</Link>
           <Link to="/documents" className="btn btn-secondary">Upload Documents</Link>
         </div>
         
                   {/* Application Status Info */}
          {applications.length >= 1 && (
            <div style={{ 
              marginTop: '1rem', 
              padding: '1rem', 
              backgroundColor: '#d1ecf1', 
              border: '1px solid #bee5eb',
              borderRadius: '4px',
              color: '#0c5460'
            }}>
              <strong>📋 Application Status:</strong>
              <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.9em' }}>
                You currently have {applications.length} application{applications.length !== 1 ? 's' : ''}. You can submit multiple applications and all will be preserved.
              </p>
            </div>
          )}
       </div>

      {/* Recent Applications */}
      <div className="card">
        <h3>Recent Applications</h3>
        {applications.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <h3>No Applications Yet</h3>
            <p>You haven't submitted any sponsorship applications yet.</p>
            <Link to="/apply" className="btn" style={{ marginTop: '1rem' }}>
              Submit Your First Application
            </Link>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Institution</th>
                  <th>Program</th>
                  <th>Amount Requested</th>
                  <th>Status</th>
                  <th>Application Date</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {applications.map(app => (
                  <tr key={app.id}>
                    <td>{app.institution_name || 'N/A'}</td>
                    <td>{app.degree_program || 'N/A'}</td>
                    <td>{formatUGX(app.amount_requested || 0)}</td>
                    <td>{getStatusBadge(app.status)}</td>
                    <td>{app.application_date ? new Date(app.application_date).toLocaleDateString() : 'N/A'}</td>
                    <td>{app.notes || 'No notes'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Tips Section */}
      <div className="card">
        <h3>💡 Tips for Success</h3>
        <div className="dashboard-grid">
          <div>
            <h4>Complete Your Profile</h4>
            <p>Make sure all your personal and academic information is up to date.</p>
          </div>
          <div>
            <h4>Write Compelling Essays</h4>
            <p>Take time to write thoughtful responses about your goals and achievements.</p>
          </div>
          <div>
            <h4>Submit Required Documents</h4>
            <p>Upload all necessary documents like transcripts, recommendation letters, etc.</p>
          </div>
          <div>
            <h4>Follow Up</h4>
            <p>Check your application status regularly and respond to any requests promptly.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard 