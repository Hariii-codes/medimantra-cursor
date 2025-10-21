export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  phone?: string
  avatar?: string
  role: UserRole
  patient?: Patient
  doctor?: Doctor
  admin?: Admin
  insurer?: Insurer
  createdAt: string
  updatedAt: string
}

export interface Patient {
  id: string
  patientId: string
  dateOfBirth: string
  gender: Gender
  address?: any
  emergencyContact?: any
  insuranceId?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface Doctor {
  id: string
  doctorId: string
  licenseNumber: string
  specialization: string
  hospitalId?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface Admin {
  id: string
  level: AdminLevel
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface Insurer {
  id: string
  company: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export type UserRole = 'PATIENT' | 'DOCTOR' | 'HOSPITAL_ADMIN' | 'GLOBAL_ADMIN' | 'INSURER' | 'SYSTEM_ADMIN'

export type Gender = 'MALE' | 'FEMALE' | 'OTHER' | 'UNKNOWN'

export type AdminLevel = 'HOSPITAL' | 'GLOBAL' | 'SYSTEM'

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterData {
  email: string
  password: string
  firstName: string
  lastName: string
  phone?: string
  role?: UserRole
  // Patient-specific fields
  dateOfBirth?: string
  gender?: Gender
  address?: any
  emergencyContact?: any
  // Doctor-specific fields
  licenseNumber?: string
  specialization?: string
  hospitalId?: string
}

export interface AuthResponse {
  access_token: string
  user: User
}
