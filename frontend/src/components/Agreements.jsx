import React, { useState, useEffect } from 'react'
import api from '../api'
import { useUI } from '../contexts/UIContext'

export default function Agreements(){
  const [ags, setAgs] = useState([])
  const [file, setFile] = useState(null)
  const [title, setTitle] = useState('')
  const [desc, setDesc] = useState('')
  const { showToast, setLoading, loading } = useUI()

  useEffect(()=>{ load() }, [])
  function load(){ setLoading(true); api.get('/agreements').then(r=>setAgs(r.data)).catch(e=>showToast(e.message || 'Failed to load', 'error')).finally(()=>setLoading(false)) }

  async function submit(e){
    e.preventDefault()
    setLoading(true)
    const fd = new FormData();
    if (file) fd.append('file', file)
    fd.append('title', title)
    fd.append('description', desc)
    try{
      await api.post('/agreements', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      setFile(null); setTitle(''); setDesc(''); load(); showToast('Uploaded', 'success')
    }catch(err){ showToast(err.message || 'Upload failed', 'error') }
    setLoading(false)
  }

  return (
    <div>
      <h2>Agreements</h2>
      <div className="form">
        <form onSubmit={submit}>
          <input placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} />
          <textarea placeholder="Description" value={desc} onChange={e=>setDesc(e.target.value)} />
          <input type="file" onChange={e=>setFile(e.target.files[0])} />
          <button type="submit" disabled={loading}>{loading ? 'Uploading...' : 'Upload Agreement'}</button>
        </form>
      </div>

      <div style={{marginTop:16}}>
        {loading && <div>Loading...</div>}
        {!loading && ags.length===0 && <div>No agreements</div>}
        {ags.map(a=> (
          <div key={a._id} style={{background:'white', padding:10, borderRadius:6, marginBottom:8}}>
            <div><strong>{a.title || 'Untitled'}</strong></div>
            <div style={{fontSize:12}}>{new Date(a.uploadedAt).toLocaleString()}</div>
            {a.fileUrl && <a href={a.fileUrl} target="_blank" rel="noreferrer">Download</a>}
            <div style={{fontSize:13, color:'#444'}}>{a.description}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
