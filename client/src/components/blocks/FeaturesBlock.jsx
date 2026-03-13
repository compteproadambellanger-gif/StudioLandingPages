import React from 'react'
import {
  Zap,
  Shield,
  BarChart3,
  Globe,
  Cpu,
  Headphones,
  Star,
  Lock,
  Layers,
  Bell,
  Settings,
  Users,
  Rocket,
  Heart,
  Code,
  Database,
} from 'lucide-react'
import useEditorStore from '../../store/editorStore'
import { useInlineEdit } from '../../hooks/useInlineEdit'
import InlineText from '../ui/InlineText'

const ICON_MAP = {
  Zap,
  Shield,
  BarChart3,
  Globe,
  Cpu,
  Headphones,
  Star,
  Lock,
  Layers,
  Bell,
  Settings,
  Users,
  Rocket,
  Heart,
  Code,
  Database,
}

const defaultProps = {
  title: 'Everything You Need to Succeed',
  subtitle: 'Powerful features designed for modern teams',
  features: [
    {
      icon: 'Zap',
      title: 'Lightning Fast',
      description: 'Optimized for performance from the ground up.',
    },
    {
      icon: 'Shield',
      title: 'Enterprise Security',
      description: 'Bank-grade encryption and compliance built-in.',
    },
    {
      icon: 'BarChart3',
      title: 'Advanced Analytics',
      description: 'Deep insights to drive data-informed decisions.',
    },
    {
      icon: 'Globe',
      title: 'Global Scale',
      description: 'Infrastructure that scales with your growth.',
    },
    {
      icon: 'Cpu',
      title: 'AI-Powered',
      description: 'Machine learning that works for you automatically.',
    },
    {
      icon: 'Headphones',
      title: '24/7 Support',
      description: 'Expert help whenever you need it most.',
    },
  ],
  columns: 3,
  animation: 'fadeUp',
}

const GRADIENT_PAIRS = [
  ['#6366F1', '#8B5CF6'],
  ['#8B5CF6', '#EC4899'],
  ['#06B6D4', '#6366F1'],
  ['#10B981', '#06B6D4'],
  ['#F59E0B', '#EF4444'],
  ['#EC4899', '#F59E0B'],
]

export default function FeaturesBlock({ block, isSelected, onSelect }) {
  const props = { ...defaultProps, ...(block?.props || {}) }
  const { title, subtitle, features, columns } = props

  const updateBlock = useEditorStore((s) => s.updateBlock)
  const { isEditing, startEdit, stopEdit } = useInlineEdit()

  const colClass =
    columns === 2
      ? 'grid-cols-1 sm:grid-cols-2'
      : columns === 4
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'

  function handleUpdateProp(field, newVal) {
    updateBlock(block.id, { props: { ...block.props, [field]: newVal } })
  }

  function handleUpdateFeature(index, field, newVal) {
    const updatedFeatures = features.map((f, i) =>
      i === index ? { ...f, [field]: newVal } : f
    )
    updateBlock(block.id, { props: { ...block.props, features: updatedFeatures } })
  }

  return (
    <section
      className="w-full bg-[#0F0F0F] px-6 py-24"
      onClick={() => onSelect?.(block?.id)}
    >
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs font-semibold tracking-widest uppercase mb-5"
            style={{
              borderColor: '#6366F133',
              background: '#6366F118',
              color: '#6366F1',
            }}
          >
            Features
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold text-white tracking-tight mb-4">
            {isSelected ? (
              <InlineText
                tag="span"
                value={title}
                editing={isEditing(block.id, 'title')}
                onStartEdit={() => startEdit(block.id, 'title')}
                onStopEdit={stopEdit}
                onChange={(val) => handleUpdateProp('title', val)}
                multiline={false}
                data-no-dnd="true"
              />
            ) : (
              title
            )}
          </h2>
          <p className="text-lg text-gray-400 max-w-xl mx-auto">
            {isSelected ? (
              <InlineText
                tag="span"
                value={subtitle}
                editing={isEditing(block.id, 'subtitle')}
                onStartEdit={() => startEdit(block.id, 'subtitle')}
                onStopEdit={stopEdit}
                onChange={(val) => handleUpdateProp('subtitle', val)}
                multiline
                data-no-dnd="true"
              />
            ) : (
              subtitle
            )}
          </p>
        </div>

        {/* Feature Grid */}
        <div className={`grid ${colClass} gap-5`}>
          {features.map((feature, i) => {
            const IconComponent = ICON_MAP[feature.icon] || Zap
            const [gradFrom, gradTo] = GRADIENT_PAIRS[i % GRADIENT_PAIRS.length]

            return (
              <div
                key={i}
                className="group relative bg-[#1A1A1A] rounded-xl p-6 border border-[#2A2A2A] transition-all duration-300 hover:border-[#6366F144] hover:shadow-lg"
                style={{
                  boxShadow: 'none',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = `0 0 32px ${gradFrom}22`
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = 'none'
                }}
              >
                {/* Subtle top gradient line */}
                <div
                  className="absolute top-0 left-6 right-6 h-px rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ background: `linear-gradient(90deg, transparent, ${gradFrom}, transparent)` }}
                />

                {/* Icon container */}
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-5 shadow-md"
                  style={{
                    background: `linear-gradient(135deg, ${gradFrom}33, ${gradTo}22)`,
                    border: `1px solid ${gradFrom}33`,
                  }}
                >
                  <IconComponent
                    size={22}
                    style={{ color: gradFrom }}
                    strokeWidth={1.75}
                  />
                </div>

                {/* Text */}
                <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-white transition-colors">
                  {isSelected ? (
                    <InlineText
                      tag="span"
                      value={feature.title}
                      editing={isEditing(block.id, `feature-title-${i}`)}
                      onStartEdit={() => startEdit(block.id, `feature-title-${i}`)}
                      onStopEdit={stopEdit}
                      onChange={(val) => handleUpdateFeature(i, 'title', val)}
                      multiline={false}
                      data-no-dnd="true"
                    />
                  ) : (
                    feature.title
                  )}
                </h3>
                <p className="text-sm text-gray-400 leading-relaxed">
                  {isSelected ? (
                    <InlineText
                      tag="span"
                      value={feature.description}
                      editing={isEditing(block.id, `feature-desc-${i}`)}
                      onStartEdit={() => startEdit(block.id, `feature-desc-${i}`)}
                      onStopEdit={stopEdit}
                      onChange={(val) => handleUpdateFeature(i, 'description', val)}
                      multiline
                      data-no-dnd="true"
                    />
                  ) : (
                    feature.description
                  )}
                </p>

                {/* Arrow indicator */}
                <div
                  className="mt-5 flex items-center gap-1 text-xs font-medium opacity-0 group-hover:opacity-100 transition-all duration-200 translate-x-0 group-hover:translate-x-1"
                  style={{ color: gradFrom }}
                >
                  Learn more
                  <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            )
          })}
        </div>

        {/* Bottom CTA strip */}
        <div className="mt-16 text-center">
          <p className="text-gray-500 text-sm">
            And much more.{' '}
            <span className="text-[#6366F1] cursor-pointer hover:underline font-medium">
              Explore all features →
            </span>
          </p>
        </div>
      </div>
    </section>
  )
}
