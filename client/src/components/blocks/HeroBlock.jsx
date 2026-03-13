import React from 'react'
import useEditorStore from '../../store/editorStore'
import { useInlineEdit } from '../../hooks/useInlineEdit'
import InlineText from '../ui/InlineText'

const defaultProps = {
  headline: 'Transform Your Business With Our Platform',
  subheadline:
    'The all-in-one solution to scale your operations, delight customers, and outpace the competition.',
  ctaText: 'Get Started Free',
  ctaSecondaryText: 'Watch Demo',
  backgroundStyle: 'gradient',
  backgroundColor: '#0F0F0F',
  gradientFrom: '#6366F1',
  gradientTo: '#8B5CF6',
  textAlign: 'center',
  animation: 'fadeUp',
}

export default function HeroBlock({ block, isSelected, onSelect }) {
  const props = { ...defaultProps, ...(block?.props || {}) }
  const updateBlock = useEditorStore((s) => s.updateBlock)
  const { isEditing, startEdit, stopEdit } = useInlineEdit()

  const {
    headline,
    subheadline,
    ctaText,
    ctaSecondaryText,
    backgroundStyle,
    backgroundColor,
    gradientFrom,
    gradientTo,
    textAlign,
  } = props

  const alignClass =
    textAlign === 'left'
      ? 'items-start text-left'
      : textAlign === 'right'
      ? 'items-end text-right'
      : 'items-center text-center'

  const getBackground = () => {
    if (backgroundStyle === 'gradient') {
      return {}
    }
    if (backgroundStyle === 'solid') {
      return { backgroundColor }
    }
    return { backgroundColor }
  }

  function handleUpdateProp(field, newVal) {
    updateBlock(block.id, { props: { ...block.props, [field]: newVal } })
  }

  return (
    <section
      className={`relative w-full overflow-hidden ${
        backgroundStyle === 'gradient' ? '' : ''
      }`}
      style={{
        minHeight: '600px',
        ...getBackground(),
        backgroundColor:
          backgroundStyle === 'gradient' ? '#0F0F0F' : backgroundColor,
      }}
      onClick={() => onSelect?.(block?.id)}
    >
      {/* Gradient background layer */}
      {backgroundStyle === 'gradient' && (
        <div
          className="absolute inset-0 opacity-30"
          style={{
            background: `radial-gradient(ellipse at 60% 50%, ${gradientFrom}55 0%, transparent 70%),
                         radial-gradient(ellipse at 20% 80%, ${gradientTo}44 0%, transparent 60%)`,
          }}
        />
      )}

      {/* Decorative orbs */}
      <div
        className="absolute top-[-120px] right-[-100px] w-[480px] h-[480px] rounded-full blur-3xl opacity-20 pointer-events-none"
        style={{ background: `radial-gradient(circle, ${gradientFrom}, transparent 70%)` }}
      />
      <div
        className="absolute bottom-[-100px] left-[-80px] w-[400px] h-[400px] rounded-full blur-3xl opacity-15 pointer-events-none"
        style={{ background: `radial-gradient(circle, ${gradientTo}, transparent 70%)` }}
      />

      {/* Subtle grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Content */}
      <div className={`relative z-10 flex flex-col ${alignClass} justify-center px-6 py-28 max-w-5xl mx-auto`}>
        {/* Badge */}
        <div
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs font-semibold tracking-widest uppercase mb-8 self-center"
          style={{
            borderColor: `${gradientFrom}66`,
            background: `${gradientFrom}18`,
            color: gradientFrom,
          }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full animate-pulse"
            style={{ background: gradientFrom }}
          />
          New Platform — Now Available
        </div>

        {/* Headline */}
        <h1
          className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-[1.08] tracking-tight mb-6 max-w-4xl"
          style={textAlign === 'center' ? { alignSelf: 'center' } : {}}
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
            headline.split(' ').map((word, i) => {
              const highlightWords = ['Transform', 'Platform', 'Scale', 'Business']
              if (highlightWords.includes(word)) {
                return (
                  <span
                    key={i}
                    style={{
                      background: `linear-gradient(135deg, ${gradientFrom}, ${gradientTo})`,
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                    }}
                  >
                    {word}{' '}
                  </span>
                )
              }
              return <span key={i}>{word} </span>
            })
          )}
        </h1>

        {/* Subheadline */}
        <p className="text-xl text-gray-400 leading-relaxed mb-10 max-w-2xl mx-auto">
          {isSelected ? (
            <InlineText
              tag="span"
              value={subheadline}
              editing={isEditing(block.id, 'subheadline')}
              onStartEdit={() => startEdit(block.id, 'subheadline')}
              onStopEdit={stopEdit}
              onChange={(val) => handleUpdateProp('subheadline', val)}
              multiline
              data-no-dnd="true"
            />
          ) : (
            subheadline
          )}
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-wrap gap-4 justify-center">
          <button
            className="px-8 py-4 rounded-xl font-semibold text-base text-white shadow-lg transition-all duration-200 hover:scale-105 hover:shadow-xl"
            style={{
              background: `linear-gradient(135deg, ${gradientFrom}, ${gradientTo})`,
              boxShadow: `0 0 32px ${gradientFrom}55`,
            }}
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
          </button>
          <button
            className="px-8 py-4 rounded-xl font-semibold text-base text-white border transition-all duration-200 hover:scale-105 flex items-center gap-2"
            style={{
              borderColor: 'rgba(255,255,255,0.15)',
              background: 'rgba(255,255,255,0.05)',
              backdropFilter: 'blur(8px)',
            }}
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
            {ctaSecondaryText}
          </button>
        </div>

        {/* Social proof */}
        <div className="mt-14 flex flex-col items-center gap-3">
          <div className="flex -space-x-2">
            {['#6366F1', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981'].map((color, i) => (
              <div
                key={i}
                className="w-8 h-8 rounded-full border-2 border-[#0F0F0F] flex items-center justify-center text-[10px] font-bold text-white"
                style={{ background: color }}
              >
                {String.fromCharCode(65 + i)}
              </div>
            ))}
          </div>
          <p className="text-sm text-gray-500">
            <span className="text-white font-semibold">10,000+</span> teams already on board
          </p>
        </div>
      </div>
    </section>
  )
}
