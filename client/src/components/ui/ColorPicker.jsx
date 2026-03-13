import React, { useState, useRef, useEffect, useCallback, useId } from 'react'

/** 16-color preset palette */
const PRESET_COLORS = [
  '#FFFFFF', '#F3F4F6', '#9CA3AF', '#374151',
  '#111827', '#000000', '#EF4444', '#F97316',
  '#EAB308', '#22C55E', '#06B6D4', '#3B82F6',
  '#6366F1', '#8B5CF6', '#EC4899', '#F43F5E',
]

/**
 * Normalize a hex string — ensures it starts with # and is 7 chars long.
 * Falls back to #000000 for invalid input.
 */
function normalizeHex(raw) {
  if (!raw) return '#000000'
  const s = raw.startsWith('#') ? raw : `#${raw}`
  // expand 4-char shorthand (#RGB → #RRGGBB)
  if (/^#[0-9a-fA-F]{3}$/.test(s)) {
    return `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`
  }
  if (/^#[0-9a-fA-F]{6}$/.test(s)) return s
  return '#000000'
}

/**
 * Custom color picker popover.
 *
 * @param {Object}   props
 * @param {string}   props.value     – current color (hex string)
 * @param {Function} props.onChange  – called with new hex string
 * @param {string}   [props.label]   – optional label shown above the swatch
 */
export default function ColorPicker({ value = '#000000', onChange, label }) {
  const [open, setOpen] = useState(false)
  const [hexInput, setHexInput] = useState(normalizeHex(value))
  const containerRef = useRef(null)
  const uid = useId()

  const normalized = normalizeHex(value)

  // Sync hex input whenever value prop changes (external update)
  useEffect(() => {
    setHexInput(normalizeHex(value))
  }, [value])

  // Close popover when clicking outside
  useEffect(() => {
    if (!open) return
    function handleOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [open])

  const handlePreset = useCallback(
    (color) => {
      setHexInput(color)
      onChange?.(color)
    },
    [onChange]
  )

  const handleNativeChange = useCallback(
    (e) => {
      const color = e.target.value
      setHexInput(color)
      onChange?.(color)
    },
    [onChange]
  )

  const handleHexInputChange = useCallback((e) => {
    setHexInput(e.target.value)
  }, [])

  const handleHexInputBlur = useCallback(() => {
    const norm = normalizeHex(hexInput)
    setHexInput(norm)
    onChange?.(norm)
  }, [hexInput, onChange])

  const handleHexKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter') handleHexInputBlur()
    },
    [handleHexInputBlur]
  )

  return (
    <div ref={containerRef} className="relative inline-flex flex-col gap-1.5 w-full">
      {label && (
        <label htmlFor={uid} className="text-xs font-medium text-gray-400 select-none">
          {label}
        </label>
      )}

      {/* Swatch trigger button */}
      <button
        id={uid}
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="flex items-center gap-2 w-full px-3 py-2 rounded-lg bg-[#0F0F0F] border border-[#2A2A2A] hover:border-[#6366F1] transition-colors duration-150 group"
        title="Open color picker"
      >
        <span
          className="w-5 h-5 rounded-md flex-shrink-0 border border-white/10 shadow-inner"
          style={{ backgroundColor: normalized }}
        />
        <span className="text-sm text-gray-300 font-mono tracking-wide group-hover:text-white transition-colors duration-150">
          {normalized.toUpperCase()}
        </span>
      </button>

      {/* Popover */}
      {open && (
        <div
          className="absolute top-full left-0 mt-2 z-[9999] w-56 rounded-xl bg-[#1A1A1A] border border-[#2A2A2A] shadow-2xl shadow-black/60 p-3 flex flex-col gap-3"
          onMouseDown={(e) => e.stopPropagation()}
        >
          {/* Native color wheel */}
          <div className="flex items-center gap-2">
            <div className="relative w-10 h-10 flex-shrink-0">
              <span
                className="absolute inset-0 rounded-lg border border-white/10"
                style={{ backgroundColor: normalized }}
              />
              <input
                type="color"
                value={normalized}
                onChange={handleNativeChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer rounded-lg"
                title="Pick any color"
              />
            </div>
            <span className="text-xs text-gray-400 leading-snug">
              Click swatch to open<br />system color wheel
            </span>
          </div>

          {/* Preset grid */}
          <div>
            <p className="text-[10px] uppercase tracking-widest text-gray-600 mb-1.5 font-medium">
              Presets
            </p>
            <div className="grid grid-cols-8 gap-1">
              {PRESET_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => handlePreset(color)}
                  className="w-5 h-5 rounded-md border border-white/10 transition-transform duration-100 hover:scale-110 hover:border-white/30 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#6366F1]"
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}
            </div>
          </div>

          {/* Hex manual input */}
          <div>
            <p className="text-[10px] uppercase tracking-widest text-gray-600 mb-1.5 font-medium">
              Hex
            </p>
            <input
              type="text"
              value={hexInput}
              onChange={handleHexInputChange}
              onBlur={handleHexInputBlur}
              onKeyDown={handleHexKeyDown}
              maxLength={7}
              spellCheck={false}
              className="w-full bg-[#0F0F0F] border border-[#2A2A2A] rounded-lg px-3 py-1.5 text-sm font-mono text-white focus:outline-none focus:border-[#6366F1] transition-colors duration-150 placeholder-gray-600"
              placeholder="#000000"
            />
          </div>
        </div>
      )}
    </div>
  )
}
