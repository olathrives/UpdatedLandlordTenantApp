import React, { useState, useEffect } from 'react'
import api from '../api'
import { useUI } from '../contexts/UIContext'

export default function Payments(){
  const [payments, setPayments] = useState([])
  const [amount, setAmount] = useState('')
  const [currency, setCurrency] = useState('USD')
  const [notes, setNotes] = useState('')
  const { showToast, setLoading, loading } = useUI()

  useEffect(()=>{ load() }, [])
  function load(){ setLoading(true); api.get('/payments').then(r=>setPayments(r.data)).catch(e=>showToast(e.message || 'Failed to load', 'error')).finally(()=>setLoading(false)) }

  async function submit(e){
    e.preventDefault()
    // clear previous state handled by toasts
    setLoading(true)
    try{
      await api.post('/payments', { amount: parseFloat(amount), currency, notes })
      setAmount(''); setNotes(''); load()
    }catch(err){ showToast(err.message || 'Failed to log payment', 'error') }
    setLoading(false)
  }

  return (
    <div>
      <h2>Payments</h2>
      <div className="form">
        {/* errors shown via toast */}
        <form onSubmit={submit}>
          <input placeholder="Amount" value={amount} onChange={e=>setAmount(e.target.value)} />
          <input placeholder="Currency" value={currency} onChange={e=>setCurrency(e.target.value)} />
          <input placeholder="Notes" value={notes} onChange={e=>setNotes(e.target.value)} />
          <button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Log Payment'}</button>
        </form>
      </div>

      <div style={{marginTop:16}}>
        {loading && <div>Loading...</div>}
        {!loading && payments.length===0 && <div>No payments recorded</div>}
        {payments.map(p=> (
          <div key={p._id} style={{background:'white', padding:10, borderRadius:6, marginBottom:8}}>
            <div><strong>{p.amount} {p.currency}</strong></div>
            <div style={{fontSize:12}}>{new Date(p.timestamp).toLocaleString()}</div>
            <div style={{fontSize:13, color:'#444'}}>{p.notes}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
