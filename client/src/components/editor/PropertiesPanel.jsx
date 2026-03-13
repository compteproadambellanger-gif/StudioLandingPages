import React, { useState, useCallback, useMemo } from 'react'
import { Settings2, ChevronDown, ChevronRight, MousePointerClick } from 'lucide-react'

import useEditorStore from '../../store/editorStore'
import ColorPicker from '../ui/ColorPicker'
import Input from '../ui/Input'

// ─── Collapsible section ──────────────────────────────────────────────────────

function Section({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className="border-b border-[#2A2A2A] last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="w-full flex items-center justify-between px-4 py-3 text-xs font-semibold uppercase tracking-widest text-gray-500 hover:text-gray-300 hover:bg-[#1F1F1F] transition-colors duration-150 select-none"
      >
        {title}
        {open ? (
          <ChevronDown size={13} className="flex-shrink-0 text-gray-600" />
        ) : (
          <ChevronRight size={13} className="flex-shrink-0 text-gray-600" />
        )}
      </button>

      <div
        className={[
          'overflow-hidden transition-all duration-200 ease-in-out',
          open ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0',
        ].join(' ')}
      >
        <div className="px-4 pb-4 space-y-3">{children}</div>
      </div>
    </div>
  )
}

// ─── Reusable field widgets ───────────────────────────────────────────────────

function FieldTextarea({ label, value = '', onChange }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-xs font-medium text-gray-400 select-none">{label}</label>
      )}
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={3}
        className="w-full bg-[#0F0F0F] border border-[#2A2A2A] rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 resize-none focus:outline-none focus:border-[#6366F1] transition-colors duration-150"
      />
    </div>
  )
}

function FieldSelect({ label, value, onChange, options = [] }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-xs font-medium text-gray-400 select-none">{label}</label>
      )}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-[#0F0F0F] border border-[#2A2A2A] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366F1] transition-colors duration-150 cursor-pointer"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  )
}

function FieldSlider({ label, value = 0, onChange, min = 0, max = 200, unit = 'px' }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-gray-400 select-none">{label}</label>
          <span className="text-xs font-mono text-gray-500">
            {value}
            {unit}
          </span>
        </div>
      )}
      <input
        type="range"
        min={min}
        max={max}
        value={value ?? 0}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1.5 rounded-full appearance-none bg-[#2A2A2A] cursor-pointer accent-[#6366F1]"
      />
    </div>
  )
}

// ─── Block type badge ─────────────────────────────────────────────────────────

const BLOCK_TYPE_LABELS = {
  hero: 'Hero',
  features: 'Features',
  testimonials: 'Testimonials',
  cta: 'Call to Action',
  footer: 'Footer',
}

const ANIMATION_OPTIONS = [
  { value: 'none', label: 'None' },
  { value: 'fadeUp', label: 'Fade Up' },
  { value: 'slideInLeft', label: 'Slide In Left' },
  { value: 'slideInRight', label: 'Slide In Right' },
  { value: 'scaleIn', label: 'Scale In' },
]

// ─── Per-block content fields ─────────────────────────────────────────────────

function HeroContentFields({ props, onPropChange }) {
  return (
    <>
      <Input
        label="Headline"
        value={props.headline ?? ''}
        onChange={(e) => onPropChange('headline', e.target.value)}
      />
      <FieldTextarea
        label="Subheadline"
        value={props.subheadline ?? ''}
        onChange={(v) => onPropChange('subheadline', v)}
      />
      <Input
        label="Primary CTA Text"
        value={props.ctaText ?? ''}
        onChange={(e) => onPropChange('ctaText', e.target.value)}
      />
      <Input
        label="Secondary CTA Text"
        value={props.ctaSecondaryText ?? ''}
        onChange={(e) => onPropChange('ctaSecondaryText', e.target.value)}
      />
      <FieldSelect
        label="Background Style"
        value={props.backgroundStyle ?? 'gradient'}
        onChange={(v) => onPropChange('backgroundStyle', v)}
        options={[
          { value: 'gradient', label: 'Gradient' },
          { value: 'solid', label: 'Solid Color' },
          { value: 'dark', label: 'Dark' },
          { value: 'light', label: 'Light' },
        ]}
      />
    </>
  )
}

function FeaturesContentFields({ props, onPropChange }) {
  return (
    <>
      <Input
        label="Title"
        value={props.title ?? ''}
        onChange={(e) => onPropChange('title', e.target.value)}
      />
      <FieldTextarea
        label="Subtitle"
        value={props.subtitle ?? ''}
        onChange={(v) => onPropChange('subtitle', v)}
      />
      <FieldSelect
        label="Columns"
        value={String(props.columns ?? 3)}
        onChange={(v) => onPropChange('columns', Number(v))}
        options={[
          { value: '1', label: '1 Column' },
          { value: '2', label: '2 Columns' },
          { value: '3', label: '3 Columns' },
        ]}
      />
    </>
  )
}

function TestimonialsContentFields({ props, onPropChange }) {
  return (
    <>
      <Input
        label="Title"
        value={props.title ?? ''}
        onChange={(e) => onPropChange('title', e.target.value)}
      />
      <FieldTextarea
        label="Subtitle"
        value={props.subtitle ?? ''}
        onChange={(v) => onPropChange('subtitle', v)}
      />
    </>
  )
}

function CTAContentFields({ props, onPropChange }) {
  return (
    <>
      <Input
        label="Headline"
        value={props.headline ?? ''}
        onChange={(e) => onPropChange('headline', e.target.value)}
      />
      <FieldTextarea
        label="Subtext"
        value={props.subtext ?? ''}
        onChange={(v) => onPropChange('subtext', v)}
      />
      <Input
        label="CTA Button Text"
        value={props.ctaText ?? ''}
        onChange={(e) => onPropChange('ctaText', e.target.value)}
      />
      <FieldSelect
        label="Style"
        value={props.style ?? 'gradient'}
        onChange={(v) => onPropChange('style', v)}
        options={[
          { value: 'gradient', label: 'Gradient' },
          { value: 'dark', label: 'Dark' },
          { value: 'light', label: 'Light' },
          { value: 'brand', label: 'Brand' },
        ]}
      />
    </>
  )
}

function FooterContentFields({ props, onPropChange }) {
  return (
    <>
      <Input
        label="Company Name"
        value={props.companyName ?? ''}
        onChange={(e) => onPropChange('companyName', e.target.value)}
      />
      <FieldTextarea
        label="Tagline"
        value={props.tagline ?? ''}
        onChange={(v) => onPropChange('tagline', v)}
      />
    </>
  )
}

const CONTENT_FIELDS_MAP = {
  hero: HeroContentFields,
  features: FeaturesContentFields,
  testimonials: TestimonialsContentFields,
  cta: CTAContentFields,
  footer: FooterContentFields,
}

// ─── PropertiesPanel ──────────────────────────────────────────────────────────

/**
 * Right sidebar panel for editing properties of the selected block.
 * Reads selectedBlockId and blocks from editorStore.
 */
export default function PropertiesPanel() {
  const blocks = useEditorStore((s) => s.blocks)
  const selectedBlockId = useEditorStore((s) => s.selectedBlockId)
  const updateBlock = useEditorStore((s) => s.updateBlock)
  const setIsDirty = useEditorStore((s) => s.setIsDirty)

  const selectedBlock = useMemo(
    () => blocks.find((b) => b.id === selectedBlockId) ?? null,
    [blocks, selectedBlockId]
  )

  /** Patch a single prop key on the selected block */
  const handlePropChange = useCallback(
    (key, value) => {
      if (!selectedBlock) return
      updateBlock(selectedBlock.id, {
        props: { ...selectedBlock.props, [key]: value },
      })
      setIsDirty(true)
    },
    [selectedBlock, updateBlock, setIsDirty]
  )

  // ── No selection placeholder ───────────────────────────────────────────────
  if (!selectedBlock) {
    return (
      <aside className="flex flex-col h-full bg-[#1A1A1A] border-l border-[#2A2A2A] w-72 flex-shrink-0 items-center justify-center gap-4 px-6">
        <div className="w-12 h-12 rounded-2xl bg-[#111111] border border-[#2A2A2A] flex items-center justify-center">
          <MousePointerClick size={20} className="text-gray-600" />
        </div>
        <div className="text-center">
          <p className="text-sm font-medium text-gray-400 mb-1">No block selected</p>
          <p className="text-xs text-gray-600 leading-relaxed">
            Click on a block in the canvas to edit its properties here.
          </p>
        </div>
      </aside>
    )
  }

  const props = selectedBlock.props ?? {}
  const blockTypeLabel = BLOCK_TYPE_LABELS[selectedBlock.type] ?? selectedBlock.type
  const ContentFields = CONTENT_FIELDS_MAP[selectedBlock.type]

  return (
    <aside className="flex flex-col h-full bg-[#1A1A1A] border-l border-[#2A2A2A] w-72 flex-shrink-0 overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-[#2A2A2A] flex-shrink-0 flex items-center gap-2.5">
        <Settings2 size={14} className="text-[#6366F1] flex-shrink-0" />
        <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-400">
          Properties
        </h2>
        {/* Block type badge */}
        <span className="ml-auto px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#6366F1]/15 text-[#6366F1] border border-[#6366F1]/25">
          {blockTypeLabel}
        </span>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto">
        {/* ── Content ── */}
        <Section title="Content">
          {ContentFields ? (
            <ContentFields props={props} onPropChange={handlePropChange} />
          ) : (
            <p className="text-xs text-gray-600">No editable content fields.</p>
          )}
        </Section>

        {/* ── Appearance ── */}
        <Section title="Appearance" defaultOpen={false}>
          <ColorPicker
            label="Background Color"
            value={props.backgroundColor ?? '#0F0F0F'}
            onChange={(v) => handlePropChange('backgroundColor', v)}
          />
          <ColorPicker
            label="Gradient From"
            value={props.gradientFrom ?? '#6366F1'}
            onChange={(v) => handlePropChange('gradientFrom', v)}
          />
          <ColorPicker
            label="Gradient To"
            value={props.gradientTo ?? '#8B5CF6'}
            onChange={(v) => handlePropChange('gradientTo', v)}
          />
        </Section>

        {/* ── Animation ── */}
        <Section title="Animation" defaultOpen={false}>
          <FieldSelect
            label="Entrance Animation"
            value={props.animation ?? 'none'}
            onChange={(v) => handlePropChange('animation', v)}
            options={ANIMATION_OPTIONS}
          />
        </Section>

        {/* ── Spacing ── */}
        <Section title="Spacing" defaultOpen={false}>
          <FieldSlider
            label="Padding Top"
            value={props.paddingTop ?? 0}
            onChange={(v) => handlePropChange('paddingTop', v)}
          />
          <FieldSlider
            label="Padding Bottom"
            value={props.paddingBottom ?? 0}
            onChange={(v) => handlePropChange('paddingBottom', v)}
          />
        </Section>
      </div>
    </aside>
  )
}
