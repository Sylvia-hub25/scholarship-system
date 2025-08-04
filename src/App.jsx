import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import ApplicationForm from './pages/ApplicationForm'
import AdminDashboard from './pages/AdminDashboard'
import AdminLogin from './pages/AdminLogin'
import AdminRegister from './pages/AdminRegister'
import Contact from './pages/Contact'
import TestAPI from './components/TestAPI'
import './App.css'

function App() {
  const [user, setUser] = useState(null)
  const [admin, setAdmin] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check for stored user/admin data
    const storedUser = localStorage.getItem('user')
    const storedAdmin = localStorage.getItem('admin')
    
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    
    if (storedAdmin) {
      setAdmin(JSON.parse(storedAdmin))
    }
    
    setLoading(false)
  }, [])

  const loginUser = (userData) => {
    setUser(userData)
    localStorage.setItem('user', JSON.stringify(userData))
  }

  const loginAdmin = (adminData) => {
    setAdmin(adminData)
    localStorage.setItem('admin', JSON.stringify(adminData))
  }

  const logout = () => {
    setUser(null)
    setAdmin(null)
    localStorage.removeItem('user')
    localStorage.removeItem('admin')
  }

  if (loading) {
    return <div className="loading">Loading...</div>
  }

  return (
    <Router>
      <div className="App">
        <Navbar user={user} admin={admin} onLogout={logout} />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={!user ? <Login onLogin={loginUser} /> : <Navigate to="/dashboard" />} />
          <Route path="/register" element={!user ? <Register onLogin={loginUser} /> : <Navigate to="/dashboard" />} />
          <Route path="/dashboard" element={user ? <Dashboard user={user} /> : <Navigate to="/login" />} />
          <Route path="/apply" element={user ? <ApplicationForm user={user} /> : <Navigate to="/login" />} />
          <Route path="/admin/login" element={!admin ? <AdminLogin onLogin={loginAdmin} /> : <Navigate to="/admin/dashboard" />} />
          <Route path="/admin/register" element={<AdminRegister />} />
          <Route path="/admin/dashboard" element={admin ? <AdminDashboard admin={admin} /> : <Navigate to="/admin/login" />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/test" element={<TestAPI />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App 