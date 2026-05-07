import React, { useState } from 'react'
import api from '../api'
import { useUI } from '../contexts/UIContext'

export default function Register({ onRegister }){
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { showToast, setLoading, loading } = useUI()

  async function submit(e){
    e.preventDefault()
    setLoading(true)
    try{
      const res = await api.post('/auth/register', { name, email, password })
      localStorage.setItem('token', res.data.token)
      onRegister && onRegister(res.data.user)
      window.location.href = '/dashboard'
    }catch(err){ showToast(err.message || 'Registration failed', 'error') }
    setLoading(false)
  }

  return (
    <div className="form">
      <h3>Register</h3>
      <form onSubmit={submit}>
        <input placeholder="Full name" value={name} onChange={e=>setName(e.target.value)} />
        <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create account'}</button>
      </form>
    </div>
  )
}
