import React, { useEffect, useState } from 'react'
import api from '../api'
import { Link } from 'react-router-dom'
import { useUI } from '../contexts/UIContext'

export default function Dashboard(){
  const [docs, setDocs] = useState([])
   const { showToast, setLoading, loading } = useUI()

  useEffect(()=>{
    setLoading(true)
    api.get('/documents')
      .then(r=>setDocs(r.data))
      .catch(e=>showToast(e.message || 'Failed to load documents', 'error'))
      .finally(()=>setLoading(false))
  }, [])

  return (
    <div>
      <h2>Your Documents</h2>
      <p><Link to="/upload">Upload new evidence</Link></p>
      <div style={{marginTop:8, marginBottom:8, display:'flex', gap:8}}>
        <button onClick={async () => {
          const selected = docs.filter(d => d._selected).map(d => d._id)
          if (selected.length === 0) { showToast('Select documents to export', 'error'); return }
          try {
            setLoading(true)
            const resp = await api.post('/export', { ids: selected }, { responseType: 'blob' })
            const blob = new Blob([resp.data], { type: 'application/zip' })
            const url = window.URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = 'evidence_bundle.zip'
            document.body.appendChild(a)
            a.click()
            a.remove()
            window.URL.revokeObjectURL(url)
            showToast('Export ready', 'success')
          } catch (err) { showToast(err.message || 'Export failed', 'error') }
          setLoading(false)
        }}>Export as ZIP</button>
        <button onClick={async () => {
          const selected = docs.filter(d => d._selected).map(d => d._id)
          if (selected.length === 0) { showToast('Select documents to export', 'error'); return }
          try {
            setLoading(true)
            const resp = await api.post('/export/pdf', { ids: selected }, { responseType: 'blob' })
            const blob = new Blob([resp.data], { type: 'application/pdf' })
            const url = window.URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `evidence_report_${new Date().getTime()}.pdf`
            document.body.appendChild(a)
            a.click()
            a.remove()
            window.URL.revokeObjectURL(url)
            showToast('PDF report ready', 'success')
          } catch (err) { showToast(err.message || 'PDF export failed', 'error') }
          setLoading(false)
        }}>Export as PDF</button>
      </div>
      <div className="docs">
         {loading && <div>Loading documents...</div>}
        {!loading && docs.length===0 && <div>No documents yet</div>}
        {docs.map(d=> (
          <div key={d._id} style={{background:'white', padding:12, borderRadius:6}}>
            <label style={{display:'block'}}><input type="checkbox" checked={!!d._selected} onChange={e => {
              const clone = docs.map(x => x._id === d._id ? { ...x, _selected: e.target.checked } : x)
              setDocs(clone)
            }} /> Select</label>
            <strong>{d.title}</strong>
            <div style={{fontSize:12, color:'#666'}}>{new Date(d.createdAt).toLocaleString()}</div>
            <a href={d.fileUrl} target="_blank" rel="noreferrer">Download</a>
          </div>
        ))}
      </div>
    </div>
  )
}
