'use client'

import { motion } from 'framer-motion'
import { ArrowRight, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/auth-context'
import Link from 'next/link'

const benefits = [
  'FHIR-compliant medical records',
  'Blockchain-anchored consent',
  'AI-powered healthcare assistant',
  'Multi-channel appointment booking',
  'Gamified patient engagement',
  'Global accessibility features'
]

export function CTA() {
  const { isAuthenticated } = useAuth()

  return (
    <section className="py-24 bg-gradient-to-r from-blue-600 to-purple-600 dark:from-gray-900 dark:to-gray-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-3xl font-bold tracking-tight text-white sm:text-4xl"
          >
            Ready to Transform Healthcare?
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mx-auto mt-6 max-w-3xl text-lg text-blue-100"
          >
            Join thousands of healthcare providers and patients who are already using MediMantra to deliver better care.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2"
        >
          <div className="rounded-lg bg-white/10 p-8 backdrop-blur-sm">
            <h3 className="text-xl font-semibold text-white">For Healthcare Providers</h3>
            <p className="mt-4 text-blue-100">
              Streamline your operations with our comprehensive healthcare platform. 
              Manage patients, appointments, and medical records with enterprise-grade security.
            </p>
            <div className="mt-6 space-y-3">
              {benefits.slice(0, 3).map((benefit, index) => (
                <div key={benefit} className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-400" />
                  <span className="text-sm text-blue-100">{benefit}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg bg-white/10 p-8 backdrop-blur-sm">
            <h3 className="text-xl font-semibold text-white">For Patients</h3>
            <p className="mt-4 text-blue-100">
              Take control of your health with our patient-centric platform. 
              Access your medical records, book appointments, and engage with gamified health quests.
            </p>
            <div className="mt-6 space-y-3">
              {benefits.slice(3).map((benefit, index) => (
                <div key={benefit} className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-400" />
                  <span className="text-sm text-blue-100">{benefit}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="mt-12 text-center"
        >
          {isAuthenticated ? (
            <Link href="/dashboard">
              <Button size="lg" className="bg-white text-blue-600 hover:bg-blue-50">
                Go to Dashboard
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          ) : (
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/register">
                <Button size="lg" className="bg-white text-blue-600 hover:bg-blue-50">
                  Get Started Free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
                  Sign In
                </Button>
              </Link>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  )
}
