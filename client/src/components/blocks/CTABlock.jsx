import React from 'react'
import { ArrowRight, Calendar } from 'lucide-react'
import useEditorStore from '../../store/editorStore'
import { useInlineEdit } from '../../hooks/useInlineEdit'
import InlineText from '../ui/InlineText'

const defaultProps = {
  headline: 'Ready to Transform Your Business?',
  subtext:
    'Join thousands of companies already using our platform. Start your free trial today — no credit card required.',
  ctaText: 'Start Free Trial',
  ctaSecondaryText: 'Schedule a Demo',
  style: 'gradient',
  animation: 'fadeUp',
}

export default function CTABlock({ block, isSelected, onSelect }) {
  const props = { ...defaultProps, ...(block?.props || {}) }
  const { headline, subtext, ctaText, ctaSecondaryText, style: blockStyle } = props

  const updateBlock = useEditorStore((s) => s.updateBlock)
  const { isEditing, startEdit, stopEdit } = useInlineEdit()

  const isDark = blockStyle === 'dark'
  const isLight = blockStyle === 'light'
  const isGradient = blockStyle === 'gradient' || (!isDark && !isLight)

  const bgStyle = isDark
    ? { background: '#0A0A0A' }
    : isLight
    ? { background: '#F9FAFB' }
    : { background: 'linear-gradient(135deg, #4F46E5 0%, #6366F1 40%, #8B5CF6 70%, #A855F7 100%)' }

  const textColor = isLight ? 'text-gray-900' : 'text-white'
  const subtextColor = isLight ? 'text-gray-600' : isGradient ? 'text-indigo-100' : 'text-gray-400'

  function handleUpdateProp(field, newVal) {
    updateBlock(block.id, { props: { ...block.props, [field]: newVal } })
  }

  return (
    <section
      className="w-full relative overflow-hidden px-6 py-24"
      style={bgStyle}
      onClick={() => onSelect?.(block?.id)}
    >
      {/* Grid overlay for gradient style */}
      {isGradient && (
        <div
          className="absolute inset-0 pointer-events-none opacity-10"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
      )}

      {/* Noise texture for gradient */}
      {isGradient && (
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.03]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`,
          }}
        />
      )}

      {/* Decorative orbs for dark style */}
      {isDark && (
        <>
          <div className="absolute top-[-60px] right-[-60px] w-72 h-72 rounded-full blur-3xl opacity-10 pointer-events-none bg-indigo-500" />
          <div className="absolute bottom-[-60px] left-[-60px] w-72 h-72 rounded-full blur-3xl opacity-10 pointer-events-none bg-purple-500" />
        </>
      )}

      {/* Glowing ring for gradient style */}
      {isGradient && (
        <>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full border border-white/10 pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full border border-white/10 pointer-events-none" />
        </>
      )}

      {/* Content */}
      <div className="relative z-10 max-w-3xl mx-auto text-center">
        {/* Badge */}
        <div
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs font-semibold tracking-widest uppercase mb-8"
          style={
            isGradient
              ? { borderColor: 'rgba(255,255,255,0.25)', background: 'rgba(255,255,255,0.12)', color: 'white' }
              : isDark
              ? { borderColor: '#6366F133', background: '#6366F118', color: '#6366F1' }
              : { borderColor: '#6366F133', background: '#6366F118', color: '#4F46E5' }
          }
        >
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: isGradient ? 'white' : '#6366F1' }}
          />
          Limited Time Offer
        </div>

        {/* Headline */}
        <h2
          className={`text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6 leading-[1.1] ${textColor}`}
        >
          {isSelected ? (
            <InlineText
              tag="span"
              value={headline}
              editing={isEditing(block.id, 'headline')}
              onStartEdit={() => startEdit(block.id, 'headline')}
              onStopEdit={stopEdit}
              onChange={(val) => handleUpdateProp('headline', val)}
              multiline={false}
              data-no-dnd="true"
            />
          ) : (
            headline
          )}
        </h2>

        {/* Subtext */}
        <p className={`text-lg leading-relaxed mb-10 max-w-xl mx-auto ${subtextColor}`}>
          {isSelected ? (
            <InlineText
              tag="span"
              value={subtext}
              editing={isEditing(block.id, 'subtext')}
              onStartEdit={() => startEdit(block.id, 'subtext')}
              onStopEdit={stopEdit}
              onChange={(val) => handleUpdateProp('subtext', val)}
              multiline
              data-no-dnd="true"
            />
          ) : (
            subtext
          )}
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-wrap gap-4 justify-center">
          {/* Primary */}
          <button
            className="group px-8 py-4 rounded-xl font-semibold text-base transition-all duration-200 hover:scale-105 flex items-center gap-2"
            style={
              isGradient
                ? {
                    background: 'white',
                    color: '#4F46E5',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.25)',
                  }
                : {
                    background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
                    color: 'white',
                    boxShadow: '0 8px 32px rgba(99,102,241,0.4)',
                  }
            }
          >
            {isSelected ? (
              <InlineText
                tag="span"
                value={ctaText}
                editing={isEditing(block.id, 'ctaText')}
                onStartEdit={() => startEdit(block.id, 'ctaText')}
                onStopEdit={stopEdit}
                onChange={(val) => handleUpdateProp('ctaText', val)}
                multiline={false}
                data-no-dnd="true"
              />
            ) : (
              ctaText
            )}
            <ArrowRight
              size={16}
              className="transition-transform duration-200 group-hover:translate-x-1"
            />
          </button>

          {/* Secondary */}
          <button
            className="px-8 py-4 rounded-xl font-semibold text-base transition-all duration-200 hover:scale-105 flex items-center gap-2"
            style={
              isGradient
                ? {
                    border: '1px solid rgba(255,255,255,0.3)',
                    background: 'rgba(255,255,255,0.1)',
                    color: 'white',
                    backdropFilter: 'blur(8px)',
                  }
                : isDark
                ? {
                    border: '1px solid #2A2A2A',
                    background: '#1A1A1A',
                    color: 'white',
                  }
                : {
                    border: '1px solid #E5E7EB',
                    background: 'white',
                    color: '#374151',
                  }
            }
          >
            <Calendar size={16} />
            {ctaSecondaryText}
          </button>
        </div>

        {/* Trust indicators */}
        <div className={`mt-10 flex flex-wrap items-center justify-center gap-6 text-sm ${isGradient ? 'text-indigo-100' : isDark ? 'text-gray-500' : 'text-gray-500'}`}>
          {['No credit card required', 'Cancel anytime', '14-day free trial'].map((item, i) => (
            <span key={i} className="flex items-center gap-1.5">
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path d="M20 6L9 17l-5-5" />
              </svg>
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
