import React from 'react'
import { useUI } from '../contexts/UIContext'

export default function Loader(){
  const { loading } = useUI()
  if (!loading) return null
  return (
    <div className="loader-overlay" role="status">
      <div className="loader-spinner" />
    </div>
  )
}
