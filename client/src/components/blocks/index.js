export { default as HeroBlock } from './HeroBlock'
export { default as FeaturesBlock } from './FeaturesBlock'
export { default as TestimonialsBlock } from './TestimonialsBlock'
export { default as CTABlock } from './CTABlock'
export { default as FooterBlock } from './FooterBlock'
export { default as BlockWrapper } from './BlockWrapper'

import HeroBlock from './HeroBlock'
import FeaturesBlock from './FeaturesBlock'
import TestimonialsBlock from './TestimonialsBlock'
import CTABlock from './CTABlock'
import FooterBlock from './FooterBlock'

export const BLOCK_COMPONENTS = {
  hero: HeroBlock,
  features: FeaturesBlock,
  testimonials: TestimonialsBlock,
  cta: CTABlock,
  footer: FooterBlock,
}

export const DEFAULT_BLOCK_PROPS = {
  hero: {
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
  },

  features: {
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
  },

  testimonials: {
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
  },

  cta: {
    headline: 'Ready to Transform Your Business?',
    subtext:
      'Join thousands of companies already using our platform. Start your free trial today — no credit card required.',
    ctaText: 'Start Free Trial',
    ctaSecondaryText: 'Schedule a Demo',
    style: 'gradient',
    animation: 'fadeUp',
  },

  footer: {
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
  },
}
