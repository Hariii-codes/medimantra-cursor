'use client'

import { motion } from 'framer-motion'
import { Star, Quote } from 'lucide-react'

const testimonials = [
  {
    name: 'Dr. Sarah Johnson',
    role: 'Chief Medical Officer',
    organization: 'Metro General Hospital',
    content: 'MediMantra has revolutionized our patient care. The FHIR integration and AI assistant have improved our efficiency by 40%.',
    rating: 5
  },
  {
    name: 'Michael Chen',
    role: 'IT Director',
    organization: 'Global Health Systems',
    content: 'The blockchain-anchored consent system gives us complete transparency and compliance. It\'s exactly what we needed.',
    rating: 5
  },
  {
    name: 'Dr. Maria Rodriguez',
    role: 'Family Physician',
    organization: 'Rural Health Clinic',
    content: 'The offline clinic node is a game-changer for our remote location. We can now provide care even without internet.',
    rating: 5
  },
  {
    name: 'Jennifer Lee',
    role: 'Patient',
    organization: 'MediMantra User',
    content: 'HealthQuest makes managing my diabetes fun and engaging. I\'ve never been more motivated to take care of my health.',
    rating: 5
  },
  {
    name: 'Dr. Ahmed Hassan',
    role: 'Emergency Physician',
    organization: 'City Medical Center',
    content: 'The AI voice assistant for appointment booking has reduced our call center load by 60%. Incredible technology.',
    rating: 5
  },
  {
    name: 'Lisa Thompson',
    role: 'Insurance Coordinator',
    organization: 'HealthPlus Insurance',
    content: 'The fraud detection and claim processing features have saved us millions. The ROI is outstanding.',
    rating: 5
  }
]

export function Testimonials() {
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
            What Our Users Say
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mx-auto mt-6 max-w-3xl text-lg text-gray-600 dark:text-gray-300"
          >
            Hear from healthcare professionals and patients who have transformed their care delivery with MediMantra.
          </motion.p>
        </div>

        <div className="mt-20 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: index * 0.1 }}
              className="relative rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800"
            >
              <div className="absolute -top-4 left-6">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 dark:bg-primary-900">
                  <Quote className="h-4 w-4 text-primary-600 dark:text-primary-400" />
                </div>
              </div>
              
              <div className="mt-4">
                <div className="flex items-center space-x-1">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="mt-4 text-sm text-gray-600 dark:text-gray-300">
                  "{testimonial.content}"
                </p>
                <div className="mt-6">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    {testimonial.name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {testimonial.role} at {testimonial.organization}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
