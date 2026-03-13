import React from 'react'
import { Twitter, Linkedin, Github, ArrowUpRight } from 'lucide-react'

const defaultProps = {
  companyName: 'YourBrand',
  tagline: 'Building the future, one product at a time.',
  columns: [
    { title: 'Product', links: ['Features', 'Pricing', 'Changelog', 'Roadmap'] },
    { title: 'Company', links: ['About', 'Blog', 'Careers', 'Press'] },
    { title: 'Legal', links: ['Privacy', 'Terms', 'Security', 'Cookies'] },
  ],
  socialLinks: true,
  copyrightText: '2024 YourBrand. All rights reserved.',
  animation: 'none',
}

const SOCIAL_ICONS = [
  { Icon: Twitter, label: 'Twitter / X', href: '#' },
  { Icon: Linkedin, label: 'LinkedIn', href: '#' },
  { Icon: Github, label: 'GitHub', href: '#' },
]

export default function FooterBlock({ block, isSelected, onSelect }) {
  const props = { ...defaultProps, ...(block?.props || {}) }
  const { companyName, tagline, columns, socialLinks, copyrightText } = props

  return (
    <footer
      className="w-full bg-[#0A0A0A] border-t border-[#1A1A1A]"
      onClick={() => onSelect?.(block?.id)}
    >
      {/* Main footer content */}
      <div className="max-w-6xl mx-auto px-6 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-14">
          {/* Brand column */}
          <div className="lg:col-span-2 flex flex-col gap-5">
            {/* Logo / Company name */}
            <div className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}
              >
                <span className="text-white font-bold text-sm">
                  {companyName[0]?.toUpperCase() || 'Y'}
                </span>
              </div>
              <span className="text-white font-semibold text-lg tracking-tight">
                {companyName}
              </span>
            </div>

            {/* Tagline */}
            <p className="text-gray-500 text-sm leading-relaxed max-w-xs">{tagline}</p>

            {/* Social icons */}
            {socialLinks && (
              <div className="flex items-center gap-2 mt-1">
                {SOCIAL_ICONS.map(({ Icon, label, href }) => (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    className="w-9 h-9 rounded-lg flex items-center justify-center bg-[#1A1A1A] border border-[#2A2A2A] text-gray-400 hover:text-white hover:border-[#6366F166] hover:bg-[#6366F118] transition-all duration-200"
                  >
                    <Icon size={16} />
                  </a>
                ))}
              </div>
            )}

            {/* Newsletter mini */}
            <div className="mt-2">
              <p className="text-xs text-gray-600 font-semibold uppercase tracking-wider mb-3">
                Stay updated
              </p>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-3 py-2 text-sm bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg text-gray-300 placeholder-gray-600 focus:outline-none focus:border-[#6366F1] transition-colors"
                  readOnly
                />
                <button
                  className="px-3 py-2 rounded-lg text-white text-sm font-medium"
                  style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}
                >
                  <ArrowUpRight size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* Link columns */}
          {columns.map((col, i) => (
            <div key={i} className="flex flex-col gap-4">
              <h4 className="text-white font-semibold text-sm tracking-wide">
                {col.title}
              </h4>
              <ul className="flex flex-col gap-3">
                {col.links.map((link, j) => (
                  <li key={j}>
                    <a
                      href="#"
                      className="text-gray-500 text-sm hover:text-gray-200 transition-colors duration-150 flex items-center gap-1 group"
                    >
                      {link}
                      <ArrowUpRight
                        size={11}
                        className="opacity-0 group-hover:opacity-100 transition-opacity -translate-y-px"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="h-px bg-[#1A1A1A] mb-8" />

        {/* Copyright bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-gray-600 text-xs">© {copyrightText}</p>
          <div className="flex items-center gap-1.5">
            <span
              className="w-1.5 h-1.5 rounded-full animate-pulse"
              style={{ background: '#10B981' }}
            />
            <span className="text-gray-600 text-xs">All systems operational</span>
          </div>
          <div className="flex items-center gap-4">
            {['Privacy', 'Terms', 'Cookies'].map((item) => (
              <a
                key={item}
                href="#"
                className="text-gray-600 text-xs hover:text-gray-400 transition-colors"
              >
                {item}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
