import React from 'react'
import { useUI } from '../contexts/UIContext'

export default function Toasts(){
  const { toasts } = useUI()

  return (
    <div className="toasts-root">
      {toasts.map(t => (
        <div key={t.id} className={`toast toast-${t.type}`}>
          {t.message}
        </div>
      ))}
    </div>
  )
}
