'use client'

import { motion } from 'framer-motion'
import { ArrowRight, Shield, Zap, Globe, Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/auth-context'
import Link from 'next/link'

export function Hero() {
  const { isAuthenticated } = useAuth()

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="absolute inset-0 bg-black/20" />
      <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-4xl font-bold tracking-tight text-white sm:text-6xl lg:text-7xl"
          >
            MediMantra
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mx-auto mt-6 max-w-3xl text-xl text-blue-100 sm:text-2xl"
          >
            Global enterprise-ready healthcare platform with FHIR, blockchain, and AI integration
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            {isAuthenticated ? (
              <Link href="/dashboard">
                <Button size="lg" className="bg-white text-blue-600 hover:bg-blue-50">
                  Go to Dashboard
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            ) : (
              <>
                <Link href="/login">
                  <Button size="lg" className="bg-white text-blue-600 hover:bg-blue-50">
                    Get Started
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </motion.div>
        </div>
        
        {/* Feature highlights */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="mt-20 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/10 backdrop-blur-sm">
              <Shield className="h-8 w-8 text-white" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-white">Secure</h3>
            <p className="mt-2 text-sm text-blue-100">
              Blockchain-anchored consent and encrypted medical records
            </p>
          </div>
          
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/10 backdrop-blur-sm">
              <Zap className="h-8 w-8 text-white" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-white">AI-Powered</h3>
            <p className="mt-2 text-sm text-blue-100">
              Gemini AI chatbot and voice assistant for healthcare guidance
            </p>
          </div>
          
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/10 backdrop-blur-sm">
              <Globe className="h-8 w-8 text-white" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-white">Global</h3>
            <p className="mt-2 text-sm text-blue-100">
              Multi-language support and offline clinic nodes
            </p>
          </div>
          
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/10 backdrop-blur-sm">
              <Heart className="h-8 w-8 text-white" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-white">Comprehensive</h3>
            <p className="mt-2 text-sm text-blue-100">
              FHIR-compliant medical records and gamified patient engagement
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
