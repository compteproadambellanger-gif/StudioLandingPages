import React, { useRef, useEffect, useCallback } from 'react'

/**
 * InlineText
 *
 * Renders text content that becomes contentEditable on double-click.
 *
 * Props:
 *   value       {string}   - Current text content
 *   onChange    {function} - Called with new string on every input
 *   onBlur      {function} - Called when editing ends (blur or Enter)
 *   tag         {string}   - HTML tag to use when not editing (default: 'span')
 *   className   {string}   - Class names forwarded to the element
 *   style       {object}   - Inline styles forwarded to the element
 *   placeholder {string}   - Placeholder shown when value is empty
 *   multiline   {boolean}  - If true, Shift+Enter inserts newline; Enter alone does nothing
 *   editing     {boolean}  - Controlled: whether this instance is currently in edit mode
 *   onStartEdit {function} - Called when the user double-clicks to start editing
 *   onStopEdit  {function} - Called when the user finishes editing
 */
export default function InlineText({
  value,
  onChange,
  onBlur,
  tag: Tag = 'span',
  className = '',
  style = {},
  placeholder = '',
  multiline = false,
  editing = false,
  onStartEdit,
  onStopEdit,
  ...rest
}) {
  const ref = useRef(null)
  const originalValueRef = useRef(value)

  // When editing starts, focus the element and select all text
  useEffect(() => {
    if (editing && ref.current) {
      ref.current.focus()

      // Select all text content
      const el = ref.current
      const range = document.createRange()
      range.selectNodeContents(el)
      const sel = window.getSelection()
      if (sel) {
        sel.removeAllRanges()
        sel.addRange(range)
      }

      // Record original value for Escape revert
      originalValueRef.current = value
    }
  }, [editing]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleDoubleClick = useCallback(
    (e) => {
      e.stopPropagation()
      if (!editing) {
        onStartEdit?.()
      }
    },
    [editing, onStartEdit]
  )

  const handleInput = useCallback(
    (e) => {
      onChange?.(e.currentTarget.innerText)
    },
    [onChange]
  )

  const handleBlur = useCallback(() => {
    if (editing) {
      onStopEdit?.()
      onBlur?.()
    }
  }, [editing, onStopEdit, onBlur])

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Escape') {
        // Revert to original value
        if (ref.current) {
          ref.current.innerText = originalValueRef.current
        }
        onChange?.(originalValueRef.current)
        onStopEdit?.()
        onBlur?.()
        e.preventDefault()
        return
      }

      if (e.key === 'Enter') {
        if (multiline) {
          if (!e.shiftKey) {
            // Enter without shift: do nothing (allow default newline behavior)
            return
          }
          // Shift+Enter: insert newline (default contentEditable behavior)
          return
        } else {
          // Non-multiline: Enter commits the edit
          e.preventDefault()
          onStopEdit?.()
          onBlur?.()
        }
      }
    },
    [multiline, onChange, onStopEdit, onBlur]
  )

  const editingStyle = editing
    ? {
        outline: '2px dashed rgba(99,102,241,0.5)',
        outlineOffset: '2px',
        borderRadius: '2px',
        cursor: 'text',
        whiteSpace: 'pre-wrap',
        ...style,
      }
    : {
        cursor: 'default',
        ...style,
      }

  if (editing) {
    return (
      <Tag
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        className={className}
        style={editingStyle}
        onInput={handleInput}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        onDoubleClick={handleDoubleClick}
        onClick={(e) => e.stopPropagation()}
        data-no-dnd="true"
        {...rest}
      >
        {value}
      </Tag>
    )
  }

  return (
    <Tag
      ref={ref}
      className={className}
      style={editingStyle}
      onDoubleClick={handleDoubleClick}
      data-no-dnd="true"
      {...rest}
    >
      {value || placeholder}
    </Tag>
  )
}
