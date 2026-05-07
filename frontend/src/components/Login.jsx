import React, { useState } from 'react'
import api from '../api'
import { useUI } from '../contexts/UIContext'

export default function Login({ onLogin }){
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { showToast, setLoading, loading } = useUI()

  async function submit(e){
    e.preventDefault()
    setLoading(true)
    try{
      const res = await api.post('/auth/login', { email, password })
      localStorage.setItem('token', res.data.token)
      onLogin && onLogin(res.data.user)
      window.location.href = '/dashboard'
    }catch(err){
      const msg = err.message || 'Login failed'
      showToast(msg, 'error')
    }
    setLoading(false)
  }

  return (
    <div className="form">
      <h3>Login</h3>
      <form onSubmit={submit}>
        <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button type="submit" disabled={loading}>{loading ? 'Logging in...' : 'Login'}</button>
      </form>
    </div>
  )
}
