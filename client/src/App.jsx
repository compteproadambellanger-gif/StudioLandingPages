import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Dashboard from './pages/Dashboard.jsx'
import Editor from './pages/Editor.jsx'
import Preview from './pages/Preview.jsx'
import { ToastProvider, ToastContainer } from './components/ui/Toast.jsx'

export default function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/editor/new" element={<Editor />} />
        <Route path="/editor/:projectId" element={<Editor />} />
        <Route path="/preview/:projectId" element={<Preview />} />
      </Routes>
      <ToastContainer />
    </ToastProvider>
  )
}
