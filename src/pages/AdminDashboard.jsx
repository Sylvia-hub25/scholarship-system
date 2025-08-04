import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import apiService, { formatUGX } from '../services/api'

const AdminDashboard = ({ admin }) => {
  const [dashboardData, setDashboardData] = useState(null)
  const [applications, setApplications] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedApplication, setSelectedApplication] = useState(null)
  const [selectedUser, setSelectedUser] = useState(null)
  const [activeTab, setActiveTab] = useState('overview')
  const [filters, setFilters] = useState({
    status: '',
    search: '',
    dateFrom: '',
    dateTo: '',
    sortBy: '-application_date'
  })

  useEffect(() => {
    fetchDashboardData()
  }, [])

  useEffect(() => {
    if (activeTab === 'applications') {
      fetchApplications()
    } else if (activeTab === 'users') {
      fetchUsers()
    }
  }, [activeTab, filters])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      const data = await apiService.getAdminDashboard()
      setDashboardData(data)
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      setError('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const fetchApplications = async () => {
    try {
      setLoading(true)
      const params = {}
      if (filters.status) params.status = filters.status
      if (filters.search) params.search = filters.search
      if (filters.dateFrom) params.date_from = filters.dateFrom
      if (filters.dateTo) params.date_to = filters.dateTo
      if (filters.sortBy) params.sort_by = filters.sortBy

      const response = await apiService.getAllApplications(params)
      setApplications(response.results || response || [])
    } catch (error) {
      console.error('Error fetching applications:', error)
      setError('Failed to load applications')
    } finally {
      setLoading(false)
    }
  }

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const params = {}
      if (filters.search) params.search = filters.search
      if (filters.dateFrom) params.date_from = filters.dateFrom
      if (filters.dateTo) params.date_to = filters.dateTo

      const response = await apiService.getAllUsers(params)
      setUsers(response.results || response || [])
    } catch (error) {
      console.error('Error fetching users:', error)
      setError('Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  const handleStatusUpdate = async (applicationId, newStatus) => {
    try {
      await apiService.updateApplicationStatus(applicationId, { status: newStatus })
      // Refresh applications list
      fetchApplications()
      // Close modal if open
      setSelectedApplication(null)
    } catch (error) {
      console.error('Error updating application status:', error)
      setError('Failed to update application status')
    }
  }

  const getStatusBadge = (status) => {
    const statusClasses = {
      pending: 'status-pending',
      approved: 'status-approved',
      rejected: 'status-rejected',
      under_review: 'status-pending'
    }
    return <span className={`status ${statusClasses[status] || 'status-pending'}`}>{status?.toUpperCase() || 'PENDING'}</span>
  }

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  if (loading && !dashboardData) {
    return (
      <div className="container dashboard">
        <div className="loading" style={{ textAlign: 'center', padding: '2rem' }}>
          <h2>Loading admin dashboard...</h2>
          <p>Please wait while we fetch the latest data.</p>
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
        <h1>Admin Dashboard</h1>
        <p>Welcome, {admin?.name || 'Administrator'}! Manage sponsorship applications and users.</p>
      </div>

      {/* Navigation Tabs */}
      <div className="card">
        <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid #eee', marginBottom: '1rem' }}>
          <button 
            className={`btn ${activeTab === 'overview' ? '' : 'btn-secondary'}`}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </button>
          <button 
            className={`btn ${activeTab === 'applications' ? '' : 'btn-secondary'}`}
            onClick={() => setActiveTab('applications')}
          >
            Applications ({dashboardData?.total_applications || 0})
          </button>
          <button 
            className={`btn ${activeTab === 'users' ? '' : 'btn-secondary'}`}
            onClick={() => setActiveTab('users')}
          >
            Users ({dashboardData?.total_users || 0})
          </button>
        </div>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && dashboardData && (
        <>
          {/* Stats Overview */}
          <div className="dashboard-grid">
            <div className="card">
              <h3>📊 Total Applications</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#667eea' }}>
                {dashboardData.total_applications}
              </p>
            </div>
            
            <div className="card">
              <h3>⏳ Pending Review</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ffc107' }}>
                {dashboardData.pending_applications}
              </p>
            </div>
            
            <div className="card">
              <h3>✅ Approved</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#28a745' }}>
                {dashboardData.approved_applications}
              </p>
            </div>
            
            <div className="card">
              <h3>❌ Rejected</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#dc3545' }}>
                {dashboardData.rejected_applications}
              </p>
            </div>
            
            <div className="card">
              <h3>👥 Total Users</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#667eea' }}>
                {dashboardData.total_users}
              </p>
            </div>
            
            <div className="card">
              <h3>💰 Total Requested</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#667eea' }}>
                {formatUGX(dashboardData.total_amount_requested || 0)}
              </p>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="dashboard-grid">
            <div className="card">
              <h3>📝 Recent Applications</h3>
              {dashboardData.recent_applications?.length > 0 ? (
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Applicant</th>
                        <th>Institution</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboardData.recent_applications.map(app => (
                        <tr key={app.id}>
                          <td>{app.applicant?.first_name} {app.applicant?.last_name}</td>
                          <td>{app.institution_name}</td>
                          <td>{formatUGX(app.amount_requested)}</td>
                          <td>{getStatusBadge(app.status)}</td>
                          <td>{app.application_date ? new Date(app.application_date).toLocaleDateString() : 'N/A'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p>No recent applications</p>
              )}
            </div>

            <div className="card">
              <h3>👤 Recent Users</h3>
              {dashboardData.recent_users?.length > 0 ? (
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Joined</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboardData.recent_users.map(user => (
                        <tr key={user.id}>
                          <td>{user.first_name} {user.last_name}</td>
                          <td>{user.email}</td>
                          <td>{user.date_joined ? new Date(user.date_joined).toLocaleDateString() : 'N/A'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p>No recent users</p>
              )}
            </div>
          </div>
        </>
      )}

      {/* Applications Tab */}
      {activeTab === 'applications' && (
        <>
          {/* Filters */}
          <div className="card">
            <h3>Filter Applications</h3>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <select 
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                style={{ padding: '8px', borderRadius: '4px' }}
              >
                <option value="">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="under_review">Under Review</option>
              </select>
              
              <input
                type="text"
                placeholder="Search by name, email, institution..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                style={{ padding: '8px', borderRadius: '4px', minWidth: '200px' }}
              />
              
              <input
                type="date"
                placeholder="From Date"
                value={filters.dateFrom}
                onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                style={{ padding: '8px', borderRadius: '4px' }}
              />
              
              <input
                type="date"
                placeholder="To Date"
                value={filters.dateTo}
                onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                style={{ padding: '8px', borderRadius: '4px' }}
              />
              
              <select 
                value={filters.sortBy}
                onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                style={{ padding: '8px', borderRadius: '4px' }}
              >
                <option value="-application_date">Newest First</option>
                <option value="application_date">Oldest First</option>
                <option value="-amount_requested">Highest Amount</option>
                <option value="amount_requested">Lowest Amount</option>
                <option value="status">Status A-Z</option>
              </select>
            </div>
          </div>

          {/* Applications Table */}
          <div className="card">
            <h3>All Applications ({applications.length})</h3>
            {applications.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem' }}>
                <h3>No Applications Found</h3>
                <p>No applications match your current filters.</p>
              </div>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Applicant</th>
                      <th>Email</th>
                      <th>Institution</th>
                      <th>Program</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applications.map(app => (
                      <tr key={app.id}>
                        <td>{app.applicant?.first_name} {app.applicant?.last_name}</td>
                        <td>{app.applicant?.email}</td>
                        <td>{app.institution_name}</td>
                        <td>{app.degree_program}</td>
                        <td>{formatUGX(app.amount_requested)}</td>
                        <td>{getStatusBadge(app.status)}</td>
                        <td>{app.application_date ? new Date(app.application_date).toLocaleDateString() : 'N/A'}</td>
                        <td>
                          <button 
                            className="btn" 
                            style={{ padding: '4px 8px', fontSize: '0.8rem' }}
                            onClick={() => setSelectedApplication(app)}
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <>
          {/* User Filters */}
          <div className="card">
            <h3>Filter Users</h3>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <input
                type="text"
                placeholder="Search by name, email, username..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                style={{ padding: '8px', borderRadius: '4px', minWidth: '200px' }}
              />
              
              <input
                type="date"
                placeholder="From Date"
                value={filters.dateFrom}
                onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                style={{ padding: '8px', borderRadius: '4px' }}
              />
              
              <input
                type="date"
                placeholder="To Date"
                value={filters.dateTo}
                onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                style={{ padding: '8px', borderRadius: '4px' }}
              />
            </div>
          </div>

          {/* Users Table */}
          <div className="card">
            <h3>All Users ({users.length})</h3>
            {users.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem' }}>
                <h3>No Users Found</h3>
                <p>No users match your current filters.</p>
              </div>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Username</th>
                      <th>User Type</th>
                      <th>Joined</th>
                      <th>Last Login</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(user => (
                      <tr key={user.id}>
                        <td>{user.first_name} {user.last_name}</td>
                        <td>{user.email}</td>
                        <td>{user.username}</td>
                        <td>{user.user_type}</td>
                        <td>{user.date_joined ? new Date(user.date_joined).toLocaleDateString() : 'N/A'}</td>
                        <td>{user.last_login ? new Date(user.last_login).toLocaleDateString() : 'Never'}</td>
                        <td>
                          <button 
                            className="btn" 
                            style={{ padding: '4px 8px', fontSize: '0.8rem' }}
                            onClick={() => setSelectedUser(user)}
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* Application Detail Modal */}
      {selectedApplication && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div className="card" style={{ maxWidth: '900px', maxHeight: '80vh', overflow: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2>Application Details</h2>
              <button 
                onClick={() => setSelectedApplication(null)}
                style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}
              >
                ×
              </button>
            </div>

            <div className="dashboard-grid">
              <div>
                <h4>Applicant Information</h4>
                <p><strong>Name:</strong> {selectedApplication.applicant?.first_name} {selectedApplication.applicant?.last_name}</p>
                <p><strong>Email:</strong> {selectedApplication.applicant?.email}</p>
                <p><strong>Username:</strong> {selectedApplication.applicant?.username}</p>
                <p><strong>Date of Birth:</strong> {selectedApplication.applicant?.date_of_birth}</p>
                <p><strong>Address:</strong> {selectedApplication.applicant?.address}</p>
                <p><strong>City:</strong> {selectedApplication.applicant?.city}, {selectedApplication.applicant?.state}</p>
                <p><strong>Country:</strong> {selectedApplication.applicant?.country}</p>
              </div>

              <div>
                <h4>Academic Information</h4>
                <p><strong>Institution:</strong> {selectedApplication.institution_name}</p>
                <p><strong>Program:</strong> {selectedApplication.degree_program}</p>
                <p><strong>Current Year:</strong> {selectedApplication.current_year}</p>
                <p><strong>GPA:</strong> {selectedApplication.gpa}</p>
                <p><strong>Expected Graduation:</strong> {selectedApplication.expected_graduation}</p>
                <p><strong>Amount Requested:</strong> {formatUGX(selectedApplication.amount_requested)}</p>
              </div>
            </div>

            <div>
              <h4>Academic Achievements</h4>
              <p>{selectedApplication.academic_achievements || 'No achievements listed'}</p>
            </div>

            <div>
              <h4>Extracurricular Activities</h4>
              <p>{selectedApplication.extracurricular_activities || 'No activities listed'}</p>
            </div>

            <div>
              <h4>Financial Need Description</h4>
              <p>{selectedApplication.financial_need_description || 'No description provided'}</p>
            </div>

            <div>
              <h4>Career Goals</h4>
              <p>{selectedApplication.career_goals || 'No goals specified'}</p>
            </div>

            <div>
              <h4>Why Sponsorship</h4>
              <p>{selectedApplication.why_sponsorship || 'No explanation provided'}</p>
            </div>

            <div style={{ marginTop: '2rem' }}>
              <h4>Application Status</h4>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <span>Current Status: {getStatusBadge(selectedApplication.status)}</span>
                <select 
                  value={selectedApplication.status || 'pending'}
                  onChange={(e) => handleStatusUpdate(selectedApplication.id, e.target.value)}
                  style={{ padding: '8px', borderRadius: '4px' }}
                >
                  <option value="pending">Pending</option>
                  <option value="under_review">Under Review</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
                <button 
                  className="btn"
                  onClick={() => handleStatusUpdate(selectedApplication.id, selectedApplication.status)}
                >
                  Update Status
                </button>
              </div>
            </div>

            <div style={{ marginTop: '1rem' }}>
              <p><strong>Application Date:</strong> {selectedApplication.application_date ? new Date(selectedApplication.application_date).toLocaleString() : 'N/A'}</p>
              {selectedApplication.review_date && (
                <p><strong>Review Date:</strong> {new Date(selectedApplication.review_date).toLocaleString()}</p>
              )}
              {selectedApplication.reviewed_by && (
                <p><strong>Reviewed By:</strong> {selectedApplication.reviewed_by}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* User Detail Modal */}
      {selectedUser && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div className="card" style={{ maxWidth: '600px', maxHeight: '80vh', overflow: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2>User Details</h2>
              <button 
                onClick={() => setSelectedUser(null)}
                style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}
              >
                ×
              </button>
            </div>

            <div>
              <h4>Personal Information</h4>
              <p><strong>Name:</strong> {selectedUser.first_name} {selectedUser.last_name}</p>
              <p><strong>Email:</strong> {selectedUser.email}</p>
              <p><strong>Username:</strong> {selectedUser.username}</p>
              <p><strong>User Type:</strong> {selectedUser.user_type}</p>
              <p><strong>Date of Birth:</strong> {selectedUser.date_of_birth}</p>
              <p><strong>Address:</strong> {selectedUser.address}</p>
              <p><strong>City:</strong> {selectedUser.city}, {selectedUser.state}</p>
              <p><strong>Country:</strong> {selectedUser.country}</p>
            </div>

            <div style={{ marginTop: '1rem' }}>
              <h4>Account Information</h4>
              <p><strong>Date Joined:</strong> {selectedUser.date_joined ? new Date(selectedUser.date_joined).toLocaleString() : 'N/A'}</p>
              <p><strong>Last Login:</strong> {selectedUser.last_login ? new Date(selectedUser.last_login).toLocaleString() : 'Never'}</p>
              <p><strong>Account Active:</strong> {selectedUser.is_active ? 'Yes' : 'No'}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDashboard 