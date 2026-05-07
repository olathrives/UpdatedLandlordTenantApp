import React, { useState } from 'react'
import api from '../api'
import { useUI } from '../contexts/UIContext'

export default function UploadDocument(){
  const [file, setFile] = useState(null)
  const [title, setTitle] = useState('')
  const [desc, setDesc] = useState('')
  const { showToast, setLoading, loading } = useUI()

  async function submit(e){
    e.preventDefault()
    if (!file) return showToast('Please choose a file', 'error')
    setLoading(true)
    const fd = new FormData()
    fd.append('file', file)
    fd.append('title', title)
    fd.append('description', desc)

    try{
      const res = await api.post('/documents', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      // success feedback via toast
      setFile(null); setTitle(''); setDesc('')
      showToast('Document uploaded', 'success')
    }catch(err){
      const msg = err.message || 'Upload failed'
      showToast(msg, 'error')
    }
    setLoading(false)
  }

  return (
    <div className="form">
      <h3>Upload Evidence</h3>
      <form onSubmit={submit}>
        <input type="text" placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} />
        <textarea placeholder="Description" value={desc} onChange={e=>setDesc(e.target.value)} />
        <input type="file" onChange={e=>setFile(e.target.files[0])} />
        <button type="submit" disabled={loading}>{loading ? 'Uploading...' : 'Upload'}</button>
      </form>
    </div>
  )
}
