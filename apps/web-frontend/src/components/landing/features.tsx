'use client'

import { motion } from 'framer-motion'
import { 
  FileText, 
  Shield, 
  Brain, 
  Calendar, 
  MessageCircle, 
  Phone, 
  Gamepad2, 
  CreditCard,
  Users,
  BarChart3,
  Globe,
  Smartphone
} from 'lucide-react'

const features = [
  {
    icon: FileText,
    title: 'FHIR Medical Records',
    description: 'Unified FHIR-based medical records with full CRUD operations for Patient, Observation, MedicationRequest, and more.',
    category: 'Core'
  },
  {
    icon: Shield,
    title: 'Blockchain Consent',
    description: 'Smart consent management with blockchain anchoring for auditability and transparency.',
    category: 'Security'
  },
  {
    icon: Brain,
    title: 'AI Assistant',
    description: 'Gemini AI-powered chatbot and voice assistant for healthcare guidance and appointment booking.',
    category: 'AI'
  },
  {
    icon: Calendar,
    title: 'Smart Booking',
    description: 'Multi-channel appointment booking via web, WhatsApp, and AI phone calls with optimal slot suggestions.',
    category: 'Booking'
  },
  {
    icon: MessageCircle,
    title: 'WhatsApp Integration',
    description: 'Book, reschedule, and cancel appointments through WhatsApp with AI-guided menu system.',
    category: 'Integration'
  },
  {
    icon: Phone,
    title: 'Voice Calls',
    description: 'AI voice call booking with multilingual support and TTS/ASR capabilities.',
    category: 'Integration'
  },
  {
    icon: Gamepad2,
    title: 'HealthQuest',
    description: 'Gamified patient engagement with missions, XP, badges, and leaderboards.',
    category: 'Engagement'
  },
  {
    icon: CreditCard,
    title: 'Insurance Integration',
    description: 'Dynamic plan recommendations, claim submission, and fraud detection via blockchain.',
    category: 'Financial'
  },
  {
    icon: Users,
    title: 'Multi-Portal UX',
    description: 'Dedicated interfaces for Patients, Doctors, Hospital Admins, Global Admins, and Insurers.',
    category: 'UX'
  },
  {
    icon: BarChart3,
    title: 'Analytics & Research',
    description: 'Population health analytics, clinical trial eligibility, and research tools.',
    category: 'Analytics'
  },
  {
    icon: Globe,
    title: 'Offline Clinic Nodes',
    description: 'Dockerized clinic nodes for rural areas with delta sync and conflict resolution.',
    category: 'Infrastructure'
  },
  {
    icon: Smartphone,
    title: 'PWA Support',
    description: 'Progressive Web App with offline capabilities and mobile-first design.',
    category: 'Mobile'
  }
]

export function Features() {
  return (
    <section className="py-24 bg-white dark:bg-gray-900">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl"
          >
            Comprehensive Healthcare Platform
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mx-auto mt-6 max-w-3xl text-lg text-gray-600 dark:text-gray-300"
          >
            Built with enterprise-grade security, AI integration, and global accessibility in mind.
          </motion.p>
        </div>

        <div className="mt-20 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: index * 0.1 }}
              className="group relative rounded-lg border border-gray-200 bg-white p-6 shadow-sm transition-all hover:shadow-md dark:border-gray-700 dark:bg-gray-800"
            >
              <div className="flex items-center space-x-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary-100 dark:bg-primary-900">
                  <feature.icon className="h-6 w-6 text-primary-600 dark:text-primary-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {feature.title}
                  </h3>
                  <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800 dark:bg-gray-700 dark:text-gray-200">
                    {feature.category}
                  </span>
                </div>
              </div>
              <p className="mt-4 text-sm text-gray-600 dark:text-gray-300">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
