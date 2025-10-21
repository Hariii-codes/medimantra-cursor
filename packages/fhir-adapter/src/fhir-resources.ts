export interface FhirResource {
  resourceType: string
  id?: string
  meta?: {
    versionId?: string
    lastUpdated?: string
    profile?: string[]
    security?: any[]
    tag?: any[]
  }
}

export interface Patient extends FhirResource {
  resourceType: 'Patient'
  identifier?: Array<{
    use?: 'usual' | 'official' | 'temp' | 'secondary'
    system?: string
    value: string
  }>
  name: Array<{
    use?: 'usual' | 'official' | 'temp' | 'nickname' | 'anonymous' | 'old' | 'maiden'
    family: string
    given: string[]
  }>
  gender: 'male' | 'female' | 'other' | 'unknown'
  birthDate: string
  telecom?: Array<{
    system: 'phone' | 'fax' | 'email' | 'pager' | 'url' | 'sms' | 'other'
    value: string
    use?: 'home' | 'work' | 'temp' | 'old' | 'mobile'
  }>
  address?: Array<{
    use?: 'home' | 'work' | 'temp' | 'old' | 'billing'
    type?: 'postal' | 'physical' | 'both'
    line?: string[]
    city?: string
    state?: string
    postalCode?: string
    country?: string
  }>
  contact?: Array<{
    relationship?: Array<{
      coding?: Array<{
        system?: string
        code: string
        display?: string
      }>
    }>
    name?: {
      use?: string
      family?: string
      given?: string[]
    }
    telecom?: Array<{
      system: 'phone' | 'fax' | 'email' | 'pager' | 'url' | 'sms' | 'other'
      value: string
      use?: 'home' | 'work' | 'temp' | 'old' | 'mobile'
    }>
  }>
  active?: boolean
}

export interface Observation extends FhirResource {
  resourceType: 'Observation'
  status: 'registered' | 'preliminary' | 'final' | 'amended' | 'corrected' | 'cancelled' | 'entered-in-error' | 'unknown'
  category?: Array<{
    coding: Array<{
      system: string
      code: string
      display?: string
    }>
  }>
  code: {
    coding: Array<{
      system: string
      code: string
      display?: string
    }>
  }
  subject: {
    reference: string
  }
  effectiveDateTime: string
  valueQuantity?: {
    value: number
    unit: string
    system?: string
    code?: string
  }
  valueCodeableConcept?: {
    coding: Array<{
      system: string
      code: string
      display?: string
    }>
  }
}

export interface MedicationRequest extends FhirResource {
  resourceType: 'MedicationRequest'
  status: 'active' | 'on-hold' | 'cancelled' | 'completed' | 'entered-in-error' | 'stopped' | 'draft' | 'unknown'
  intent: 'proposal' | 'plan' | 'order' | 'original-order' | 'reflex-order' | 'filler-order' | 'instance-order' | 'option'
  medicationCodeableConcept: {
    coding: Array<{
      system: string
      code: string
      display?: string
    }>
  }
  subject: {
    reference: string
  }
  authoredOn?: string
}

export interface DiagnosticReport extends FhirResource {
  resourceType: 'DiagnosticReport'
  status: 'registered' | 'partial' | 'preliminary' | 'final' | 'amended' | 'corrected' | 'cancelled' | 'entered-in-error' | 'unknown'
  category?: Array<{
    coding: Array<{
      system: string
      code: string
      display?: string
    }>
  }>
  code: {
    coding: Array<{
      system: string
      code: string
      display?: string
    }>
  }
  subject: {
    reference: string
  }
  effectiveDateTime: string
  result?: Array<{
    reference: string
  }>
}

export interface CarePlan extends FhirResource {
  resourceType: 'CarePlan'
  status: 'draft' | 'active' | 'on-hold' | 'revoked' | 'completed' | 'entered-in-error' | 'unknown'
  intent: 'proposal' | 'plan' | 'order' | 'option'
  title: string
  description?: string
  subject: {
    reference: string
  }
  author?: {
    reference: string
  }
  period?: {
    start: string
    end?: string
  }
}

export interface Task extends FhirResource {
  resourceType: 'Task'
  status: 'draft' | 'requested' | 'received' | 'accepted' | 'rejected' | 'ready' | 'cancelled' | 'in-progress' | 'on-hold' | 'failed' | 'completed' | 'entered-in-error'
  intent: 'unknown' | 'proposal' | 'plan' | 'order' | 'original-order' | 'reflex-order' | 'filler-order' | 'instance-order' | 'option'
  description: string
  for: {
    reference: string
  }
  partOf?: {
    reference: string
  }
  priority?: 'routine' | 'urgent' | 'asap' | 'stat'
  executionPeriod?: {
    start?: string
    end?: string
  }
}

export interface Consent extends FhirResource {
  resourceType: 'Consent'
  status: 'draft' | 'proposed' | 'active' | 'rejected' | 'inactive' | 'entered-in-error'
  scope: {
    coding: Array<{
      system: string
      code: string
      display?: string
    }>
  }
  category: Array<{
    coding: Array<{
      system: string
      code: string
      display?: string
    }>
  }>
  patient: {
    reference: string
  }
  dateTime: string
  period?: {
    start?: string
    end?: string
  }
}

export interface Appointment extends FhirResource {
  resourceType: 'Appointment'
  status: 'proposed' | 'pending' | 'booked' | 'arrived' | 'fulfilled' | 'cancelled' | 'noshow' | 'entered-in-error' | 'checked-in' | 'waitlist'
  serviceCategory?: Array<{
    coding: Array<{
      system: string
      code: string
      display?: string
    }>
  }>
  start: string
  end: string
  participant: Array<{
    actor: {
      reference: string
    }
    status: 'accepted' | 'declined' | 'tentative' | 'needs-action'
  }>
  reasonCode?: Array<{
    text: string
  }>
  description?: string
}

export interface Practitioner extends FhirResource {
  resourceType: 'Practitioner'
  identifier?: Array<{
    use?: 'usual' | 'official' | 'temp' | 'secondary'
    system?: string
    value: string
  }>
  name: Array<{
    use?: 'usual' | 'official' | 'temp' | 'nickname' | 'anonymous' | 'old' | 'maiden'
    family: string
    given: string[]
  }>
  telecom?: Array<{
    system: 'phone' | 'fax' | 'email' | 'pager' | 'url' | 'sms' | 'other'
    value: string
    use?: 'home' | 'work' | 'temp' | 'old' | 'mobile'
  }>
  address?: Array<{
    use?: 'home' | 'work' | 'temp' | 'old' | 'billing'
    type?: 'postal' | 'physical' | 'both'
    line?: string[]
    city?: string
    state?: string
    postalCode?: string
    country?: string
  }>
  qualification?: Array<{
    identifier?: Array<{
      system?: string
      value: string
    }>
    code: {
      coding: Array<{
        system: string
        code: string
        display?: string
      }>
    }
    period?: {
      start?: string
      end?: string
    }
  }>
  active?: boolean
}

export interface Organization extends FhirResource {
  resourceType: 'Organization'
  identifier?: Array<{
    use?: 'usual' | 'official' | 'temp' | 'secondary'
    system?: string
    value: string
  }>
  name: string
  telecom?: Array<{
    system: 'phone' | 'fax' | 'email' | 'pager' | 'url' | 'sms' | 'other'
    value: string
    use?: 'home' | 'work' | 'temp' | 'old' | 'mobile'
  }>
  address?: Array<{
    use?: 'home' | 'work' | 'temp' | 'old' | 'billing'
    type?: 'postal' | 'physical' | 'both'
    line?: string[]
    city?: string
    state?: string
    postalCode?: string
    country?: string
  }>
  active?: boolean
}

// Union type for all FHIR resources
export type AnyFhirResource = 
  | Patient 
  | Observation 
  | MedicationRequest 
  | DiagnosticReport 
  | CarePlan 
  | Task 
  | Consent 
  | Appointment 
  | Practitioner 
  | Organization

// Resource type mapping
export const FHIR_RESOURCE_TYPES = {
  PATIENT: 'Patient',
  OBSERVATION: 'Observation',
  MEDICATION_REQUEST: 'MedicationRequest',
  DIAGNOSTIC_REPORT: 'DiagnosticReport',
  CARE_PLAN: 'CarePlan',
  TASK: 'Task',
  CONSENT: 'Consent',
  APPOINTMENT: 'Appointment',
  PRACTITIONER: 'Practitioner',
  ORGANIZATION: 'Organization',
} as const

export type FhirResourceType = typeof FHIR_RESOURCE_TYPES[keyof typeof FHIR_RESOURCE_TYPES]

