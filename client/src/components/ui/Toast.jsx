import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react'
import { nanoid } from 'nanoid'
import { CheckCircle2, XCircle, Info, AlertTriangle, X } from 'lucide-react'

// ─── Context ──────────────────────────────────────────────────────────────────

const ToastContext = createContext(null)

// ─── Config ───────────────────────────────────────────────────────────────────

const MAX_TOASTS = 4

const TYPE_CONFIG = {
  success: {
    icon: CheckCircle2,
    borderColor: '#22c55e',
    iconColor: 'text-green-400',
    defaultDuration: 3000,
  },
  error: {
    icon: XCircle,
    borderColor: '#ef4444',
    iconColor: 'text-red-400',
    defaultDuration: 5000,
  },
  info: {
    icon: Info,
    borderColor: '#3b82f6',
    iconColor: 'text-blue-400',
    defaultDuration: 3000,
  },
  warning: {
    icon: AlertTriangle,
    borderColor: '#eab308',
    iconColor: 'text-yellow-400',
    defaultDuration: 3000,
  },
}

// ─── ToastItem ────────────────────────────────────────────────────────────────

function ToastItem({ toast, onDismiss }) {
  const [visible, setVisible] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const dismissTimerRef = useRef(null)
  const leaveTimerRef = useRef(null)

  const config = TYPE_CONFIG[toast.type] || TYPE_CONFIG.info
  const Icon = config.icon

  const startDismiss = useCallback(() => {
    setLeaving(true)
    leaveTimerRef.current = setTimeout(() => {
      onDismiss(toast.id)
    }, 300)
  }, [toast.id, onDismiss])

  // Animate in on mount
  useEffect(() => {
    // Tiny delay so browser paints the initial (off-screen) state first
    const raf = requestAnimationFrame(() => {
      setVisible(true)
    })
    return () => cancelAnimationFrame(raf)
  }, [])

  // Auto-dismiss timer
  useEffect(() => {
    dismissTimerRef.current = setTimeout(() => {
      startDismiss()
    }, toast.duration)

    return () => {
      clearTimeout(dismissTimerRef.current)
      clearTimeout(leaveTimerRef.current)
    }
  }, [toast.duration, startDismiss])

  const handleClose = useCallback(() => {
    clearTimeout(dismissTimerRef.current)
    startDismiss()
  }, [startDismiss])

  const translateClass = visible && !leaving ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'

  return (
    <div
      className={`relative flex items-start gap-3 bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl p-4 shadow-2xl w-80 max-w-full overflow-hidden transition-all duration-300 ease-out ${translateClass}`}
      style={{ borderLeft: `3px solid ${config.borderColor}` }}
      role="alert"
      aria-live="assertive"
    >
      {/* Icon */}
      <div className={`flex-shrink-0 mt-0.5 ${config.iconColor}`}>
        <Icon size={18} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {toast.title && (
          <p className="text-sm font-semibold text-white leading-tight mb-0.5">
            {toast.title}
          </p>
        )}
        {toast.message && (
          <p className="text-sm text-gray-400 leading-snug">
            {toast.message}
          </p>
        )}
      </div>

      {/* Dismiss button */}
      <button
        type="button"
        onClick={handleClose}
        className="flex-shrink-0 text-gray-600 hover:text-gray-300 transition-colors duration-150 -mt-0.5 -mr-1"
        aria-label="Dismiss notification"
      >
        <X size={15} />
      </button>

      {/* Progress bar */}
      <div
        className="absolute bottom-0 left-0 right-0 h-[2px] rounded-b-xl origin-left"
        style={{
          backgroundColor: config.borderColor,
          animation: `toast-progress ${toast.duration}ms linear forwards`,
        }}
      />
    </div>
  )
}

// ─── ToastProvider ────────────────────────────────────────────────────────────

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const toast = useCallback(({ title, message, type = 'info', duration }) => {
    const config = TYPE_CONFIG[type] || TYPE_CONFIG.info
    const resolvedDuration = duration ?? config.defaultDuration

    const newToast = {
      id: nanoid(),
      type,
      title: title ?? '',
      message: message ?? '',
      duration: resolvedDuration,
    }

    setToasts((prev) => {
      const next = [...prev, newToast]
      // If we exceed the max, remove the oldest (first in array)
      if (next.length > MAX_TOASTS) {
        return next.slice(next.length - MAX_TOASTS)
      }
      return next
    })
  }, [])

  const success = useCallback(
    (message, title) => toast({ message, title, type: 'success' }),
    [toast]
  )

  const error = useCallback(
    (message, title) => toast({ message, title, type: 'error' }),
    [toast]
  )

  const info = useCallback(
    (message, title) => toast({ message, title, type: 'info' }),
    [toast]
  )

  const warning = useCallback(
    (message, title) => toast({ message, title, type: 'warning' }),
    [toast]
  )

  const value = { toast, success, error, info, warning, toasts, dismiss }

  return (
    <ToastContext.Provider value={value}>
      {children}
    </ToastContext.Provider>
  )
}

// ─── ToastContainer ───────────────────────────────────────────────────────────

export function ToastContainer() {
  const ctx = useContext(ToastContext)
  if (!ctx) return null

  const { toasts, dismiss } = ctx

  return (
    <>
      {/* Inject keyframe animation for progress bar */}
      <style>{`
        @keyframes toast-progress {
          from { transform: scaleX(1); }
          to   { transform: scaleX(0); }
        }
      `}</style>

      <div
        className="fixed bottom-4 right-4 z-[9999] flex flex-col-reverse gap-2 pointer-events-none"
        aria-label="Notifications"
      >
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <ToastItem toast={t} onDismiss={dismiss} />
          </div>
        ))}
      </div>
    </>
  )
}

// ─── useToast ─────────────────────────────────────────────────────────────────

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  const { toast, success, error, info, warning } = ctx
  return { toast, success, error, info, warning }
}
