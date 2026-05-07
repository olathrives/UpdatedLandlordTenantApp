import React, { useState, useEffect } from 'react'
import api from '../api'
import { useUI } from '../contexts/UIContext'

export default function Maintenance(){
  const [items, setItems] = useState([])
  const [title, setTitle] = useState('')
  const [desc, setDesc] = useState('')
  const [photos, setPhotos] = useState([])
  const { showToast, setLoading, loading } = useUI()

  useEffect(()=>{ load() }, [])
  function load(){ setLoading(true); api.get('/maintenance').then(r=>setItems(r.data)).catch(e=>showToast(e.message || 'Failed to load', 'error')).finally(()=>setLoading(false)) }

  async function submit(e){
    e.preventDefault()
    setLoading(true)
    const fd = new FormData()
    fd.append('title', title)
    fd.append('description', desc)
    for (let i=0;i<photos.length;i++) fd.append('photos', photos[i])
    try{
      await api.post('/maintenance', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      setTitle(''); setDesc(''); setPhotos([]); load(); showToast('Request created', 'success')
    }catch(err){ showToast(err.message || 'Failed', 'error') }
    setLoading(false)
  }

  return (
    <div>
      <h2>Maintenance Requests</h2>
      <div className="form">
        <form onSubmit={submit}>
          <input placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} />
          <textarea placeholder="Description" value={desc} onChange={e=>setDesc(e.target.value)} />
          <input type="file" multiple onChange={e=>setPhotos(Array.from(e.target.files))} />
          <button type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create Request'}</button>
        </form>
      </div>

      <div style={{marginTop:16}}>
        {loading && <div>Loading...</div>}
        {!loading && items.length===0 && <div>No requests</div>}
        {items.map(it=> (
          <div key={it._id} style={{background:'white', padding:10, borderRadius:6, marginBottom:8}}>
            <div><strong>{it.title}</strong></div>
            <div style={{fontSize:12}}>{new Date(it.createdAt).toLocaleString()} • {it.status}</div>
            <div style={{fontSize:13, color:'#444'}}>{it.description}</div>
            {it.photos && it.photos.map(p=> <div key={p}><a href={p} target="_blank" rel="noreferrer">Photo</a></div>)}
          </div>
        ))}
      </div>
    </div>
  )
}
