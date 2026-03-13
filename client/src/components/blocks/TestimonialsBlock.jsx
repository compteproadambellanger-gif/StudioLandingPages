import React from 'react'
import { Star, Quote } from 'lucide-react'

const defaultProps = {
  title: 'Trusted by Industry Leaders',
  subtitle: 'Join 10,000+ companies already growing with us',
  testimonials: [
    {
      name: 'Sarah Johnson',
      role: 'CEO, TechVenture',
      content:
        'This platform transformed how we operate. Our efficiency increased by 300% in the first quarter.',
      avatar: '',
      rating: 5,
    },
    {
      name: 'Marcus Chen',
      role: 'CTO, ScaleUp Inc',
      content:
        'The analytics alone are worth the investment. We finally have visibility into what drives our growth.',
      avatar: '',
      rating: 5,
    },
    {
      name: 'Emily Rodriguez',
      role: 'Head of Ops, Nexus',
      content:
        'Implementation was seamless and the support team is exceptional. Highly recommended.',
      avatar: '',
      rating: 5,
    },
  ],
  animation: 'fadeUp',
}

const AVATAR_GRADIENTS = [
  ['#6366F1', '#8B5CF6'],
  ['#06B6D4', '#6366F1'],
  ['#EC4899', '#8B5CF6'],
  ['#10B981', '#06B6D4'],
  ['#F59E0B', '#EF4444'],
]

function getInitials(name) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

function StarRating({ rating }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={14}
          className={i < rating ? 'fill-amber-400 text-amber-400' : 'text-gray-600'}
          fill={i < rating ? '#FBBF24' : 'none'}
        />
      ))}
    </div>
  )
}

export default function TestimonialsBlock({ block, isSelected, onSelect }) {
  const props = { ...defaultProps, ...(block?.props || {}) }
  const { title, subtitle, testimonials } = props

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
            Testimonials
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold text-white tracking-tight mb-4">
            {title}
          </h2>
          <p className="text-lg text-gray-400 max-w-xl mx-auto">{subtitle}</p>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4 mb-14 max-w-2xl mx-auto">
          {[
            { value: '10,000+', label: 'Companies' },
            { value: '98%', label: 'Satisfaction' },
            { value: '4.9/5', label: 'Avg Rating' },
          ].map((stat, i) => (
            <div
              key={i}
              className="text-center px-4 py-4 rounded-xl bg-[#1A1A1A] border border-[#2A2A2A]"
            >
              <div className="text-2xl font-bold text-white mb-1">{stat.value}</div>
              <div className="text-xs text-gray-500 font-medium uppercase tracking-wider">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Testimonial Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {testimonials.map((testimonial, i) => {
            const [gradFrom, gradTo] = AVATAR_GRADIENTS[i % AVATAR_GRADIENTS.length]

            return (
              <div
                key={i}
                className="relative bg-[#1A1A1A] rounded-xl p-6 border border-[#2A2A2A] flex flex-col gap-4 hover:border-[#6366F144] transition-all duration-300 group"
              >
                {/* Quote icon */}
                <div
                  className="absolute top-5 right-5 opacity-20 group-hover:opacity-40 transition-opacity"
                  style={{ color: gradFrom }}
                >
                  <Quote size={28} />
                </div>

                {/* Stars */}
                <StarRating rating={testimonial.rating} />

                {/* Content */}
                <p className="text-gray-300 text-sm leading-relaxed italic flex-1">
                  "{testimonial.content}"
                </p>

                {/* Divider */}
                <div className="h-px bg-[#2A2A2A]" />

                {/* Author */}
                <div className="flex items-center gap-3">
                  {testimonial.avatar ? (
                    <img
                      src={testimonial.avatar}
                      alt={testimonial.name}
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-[#2A2A2A]"
                    />
                  ) : (
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                      style={{
                        background: `linear-gradient(135deg, ${gradFrom}, ${gradTo})`,
                      }}
                    >
                      {getInitials(testimonial.name)}
                    </div>
                  )}
                  <div>
                    <div className="text-sm font-semibold text-white">
                      {testimonial.name}
                    </div>
                    <div className="text-xs text-gray-500">{testimonial.role}</div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Bottom logos strip */}
        <div className="mt-16 text-center">
          <p className="text-xs text-gray-600 uppercase tracking-widest font-semibold mb-6">
            Trusted by teams at
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 opacity-30">
            {['Vercel', 'Stripe', 'Notion', 'Linear', 'Figma', 'Loom'].map((name) => (
              <span key={name} className="text-white font-semibold text-lg tracking-tight">
                {name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
