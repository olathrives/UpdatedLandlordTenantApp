import React, { useState, useEffect } from 'react'
import { Routes, Route, Link, Navigate } from 'react-router-dom'
import Login from './components/Login'
import Register from './components/Register'
import Dashboard from './components/Dashboard'
import UploadDocument from './components/UploadDocument'
import Payments from './components/Payments'
import Agreements from './components/Agreements'
import Maintenance from './components/Maintenance'
import StripeSubscription from './components/StripeSubscription'
import api from './api'
import { UIProvider } from './contexts/UIContext'
import Toasts from './components/Toasts'
import Loader from './components/Loader'

function App(){
  const [user, setUser] = useState(null)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      api.get('/auth/me').then(res => setUser(res.data)).catch(() => { localStorage.removeItem('token'); setUser(null) })
    }
  }, [])

  return (
    <UIProvider>
    <div className="app">
      <Toasts />
      <Loader />
      <header>
        <h1>Evidence Vault</h1>
        <nav>
          {user ? (
            <>
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/payments">Payments</Link>
              <Link to="/agreements">Agreements</Link>
              <Link to="/maintenance">Maintenance</Link>
              <Link to="/subscribe">Billing</Link>
              <a href="#" onClick={() => { localStorage.removeItem('token'); setUser(null); window.location.href = '/' }}>Logout</a>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={user ? <Navigate to="/dashboard" /> : <Welcome />} />
          <Route path="/login" element={<Login onLogin={u => setUser(u)} />} />
          <Route path="/register" element={<Register onRegister={u => setUser(u)} />} />
          <Route path="/dashboard" element={user ? <Dashboard user={user} /> : <Navigate to="/login" />} />
          <Route path="/upload" element={user ? <UploadDocument /> : <Navigate to="/login" />} />
          <Route path="/payments" element={user ? <Payments /> : <Navigate to="/login" />} />
          <Route path="/agreements" element={user ? <Agreements /> : <Navigate to="/login" />} />
          <Route path="/maintenance" element={user ? <Maintenance /> : <Navigate to="/login" />} />
          <Route path="/subscribe" element={user ? <StripeSubscription /> : <Navigate to="/login" />} />
        </Routes>
      </main>
    </div>
    </UIProvider>
  )
}

function Welcome(){
  return (
    <div className="welcome">
      <h2>Store rent logs, agreements, and evidence securely.</h2>
      <p>Sign up to begin preserving your tenancy records for mediation or court.</p>
    </div>
  )
}

export default App
