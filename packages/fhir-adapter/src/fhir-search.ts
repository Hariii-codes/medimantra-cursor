export interface SearchParams {
  [key: string]: string | undefined
}

export interface SearchResult<T = any> {
  resourceType: 'Bundle'
  type: 'searchset'
  total?: number
  link?: Array<{
    relation: string
    url: string
  }>
  entry?: Array<{
    resource: T
    search?: {
      mode: 'match' | 'include' | 'outcome'
    }
  }>
}

export interface SearchOptions {
  _count?: number
  _page?: number
  _sort?: string
  _include?: string[]
  _revinclude?: string[]
  _summary?: 'true' | 'false' | 'text' | 'data'
  _elements?: string[]
  _contained?: 'true' | 'false'
  _containedType?: string
}

export class FhirSearchBuilder {
  private params: SearchParams = {}
  private options: SearchOptions = {}

  // Patient search parameters
  static patient() {
    return new FhirSearchBuilder().resourceType('Patient')
  }

  // Observation search parameters
  static observation() {
    return new FhirSearchBuilder().resourceType('Observation')
  }

  // MedicationRequest search parameters
  static medicationRequest() {
    return new FhirSearchBuilder().resourceType('MedicationRequest')
  }

  // DiagnosticReport search parameters
  static diagnosticReport() {
    return new FhirSearchBuilder().resourceType('DiagnosticReport')
  }

  // CarePlan search parameters
  static carePlan() {
    return new FhirSearchBuilder().resourceType('CarePlan')
  }

  // Task search parameters
  static task() {
    return new FhirSearchBuilder().resourceType('Task')
  }

  // Consent search parameters
  static consent() {
    return new FhirSearchBuilder().resourceType('Consent')
  }

  // Appointment search parameters
  static appointment() {
    return new FhirSearchBuilder().resourceType('Appointment')
  }

  // Practitioner search parameters
  static practitioner() {
    return new FhirSearchBuilder().resourceType('Practitioner')
  }

  // Organization search parameters
  static organization() {
    return new FhirSearchBuilder().resourceType('Organization')
  }

  private resourceType(type: string) {
    this.params._type = type
    return this
  }

  // Common search parameters
  id(id: string) {
    this.params._id = id
    return this
  }

  identifier(identifier: string) {
    this.params.identifier = identifier
    return this
  }

  name(name: string) {
    this.params.name = name
    return this
  }

  given(given: string) {
    this.params.given = given
    return this
  }

  family(family: string) {
    this.params.family = family
    return this
  }

  gender(gender: 'male' | 'female' | 'other' | 'unknown') {
    this.params.gender = gender
    return this
  }

  birthdate(date: string) {
    this.params.birthdate = date
    return this
  }

  birthdateRange(start: string, end: string) {
    this.params.birthdate = `${start},${end}`
    return this
  }

  address(address: string) {
    this.params.address = address
    return this
  }

  city(city: string) {
    this.params.address_city = city
    return this
  }

  state(state: string) {
    this.params.address_state = state
    return this
  }

  postalCode(postalCode: string) {
    this.params.address_postalcode = postalCode
    return this
  }

  country(country: string) {
    this.params.address_country = country
    return this
  }

  telecom(telecom: string) {
    this.params.telecom = telecom
    return this
  }

  phone(phone: string) {
    this.params.phone = phone
    return this
  }

  email(email: string) {
    this.params.email = email
    return this
  }

  active(active: boolean) {
    this.params.active = active.toString()
    return this
  }

  // Patient-specific search parameters
  patient(patientId: string) {
    this.params.patient = patientId
    return this
  }

  subject(subjectId: string) {
    this.params.subject = subjectId
    return this
  }

  // Observation-specific search parameters
  category(category: string) {
    this.params.category = category
    return this
  }

  code(code: string) {
    this.params.code = code
    return this
  }

  valueQuantity(value: number, unit?: string) {
    this.params.value_quantity = unit ? `${value}|${unit}` : value.toString()
    return this
  }

  effectiveDate(date: string) {
    this.params.date = date
    return this
  }

  effectiveDateRange(start: string, end: string) {
    this.params.date = `${start},${end}`
    return this
  }

  status(status: string) {
    this.params.status = status
    return this
  }

  // MedicationRequest-specific search parameters
  medication(medication: string) {
    this.params.medication = medication
    return this
  }

  intent(intent: string) {
    this.params.intent = intent
    return this
  }

  authoredOn(date: string) {
    this.params.authoredon = date
    return this
  }

  authoredOnRange(start: string, end: string) {
    this.params.authoredon = `${start},${end}`
    return this
  }

  // DiagnosticReport-specific search parameters
  result(resultId: string) {
    this.params.result = resultId
    return this
  }

  // CarePlan-specific search parameters
  title(title: string) {
    this.params.title = title
    return this
  }

  author(authorId: string) {
    this.params.author = authorId
    return this
  }

  // Task-specific search parameters
  description(description: string) {
    this.params.description = description
    return this
  }

  partOf(partOfId: string) {
    this.params.partof = partOfId
    return this
  }

  priority(priority: string) {
    this.params.priority = priority
    return this
  }

  // Consent-specific search parameters
  scope(scope: string) {
    this.params.scope = scope
    return this
  }

  consentPurpose(purpose: string) {
    this.params.category = purpose
    return this
  }

  // Appointment-specific search parameters
  serviceCategory(category: string) {
    this.params.service_category = category
    return this
  }

  startDate(date: string) {
    this.params.date = date
    return this
  }

  startDateRange(start: string, end: string) {
    this.params.date = `${start},${end}`
    return this
  }

  participant(participantId: string) {
    this.params.participant = participantId
    return this
  }

  // Practitioner-specific search parameters
  qualification(qualification: string) {
    this.params.qualification = qualification
    return this
  }

  // Organization-specific search parameters
  organizationName(name: string) {
    this.params.name = name
    return this
  }

  // Search options
  count(count: number) {
    this.options._count = count
    return this
  }

  page(page: number) {
    this.options._page = page
    return this
  }

  sort(sort: string) {
    this.options._sort = sort
    return this
  }

  include(include: string[]) {
    this.options._include = include
    return this
  }

  revinclude(revinclude: string[]) {
    this.options._revinclude = revinclude
    return this
  }

  summary(summary: 'true' | 'false' | 'text' | 'data') {
    this.options._summary = summary
    return this
  }

  elements(elements: string[]) {
    this.options._elements = elements
    return this
  }

  contained(contained: 'true' | 'false') {
    this.options._contained = contained
    return this
  }

  containedType(type: string) {
    this.options._containedType = type
    return this
  }

  // Build the search parameters
  build(): SearchParams {
    const searchParams: SearchParams = { ...this.params }
    
    // Add search options
    Object.entries(this.options).forEach(([key, value]) => {
      if (value !== undefined) {
        searchParams[key] = Array.isArray(value) ? value.join(',') : String(value)
      }
    })

    return searchParams
  }

  // Get the resource type
  getResourceType(): string {
    return this.params._type || ''
  }

  // Clone the builder
  clone(): FhirSearchBuilder {
    const cloned = new FhirSearchBuilder()
    cloned.params = { ...this.params }
    cloned.options = { ...this.options }
    return cloned
  }
}

// Utility functions for common search patterns
export class FhirSearchUtils {
  // Search for patients by name
  static searchPatientsByName(firstName: string, lastName: string) {
    return FhirSearchBuilder.patient()
      .given(firstName)
      .family(lastName)
      .build()
  }

  // Search for observations by patient and category
  static searchObservationsByPatientAndCategory(patientId: string, category: string) {
    return FhirSearchBuilder.observation()
      .patient(patientId)
      .category(category)
      .build()
  }

  // Search for observations by patient and code
  static searchObservationsByPatientAndCode(patientId: string, code: string) {
    return FhirSearchBuilder.observation()
      .patient(patientId)
      .code(code)
      .build()
  }

  // Search for medication requests by patient
  static searchMedicationRequestsByPatient(patientId: string) {
    return FhirSearchBuilder.medicationRequest()
      .patient(patientId)
      .build()
  }

  // Search for active medication requests by patient
  static searchActiveMedicationRequestsByPatient(patientId: string) {
    return FhirSearchBuilder.medicationRequest()
      .patient(patientId)
      .status('active')
      .build()
  }

  // Search for diagnostic reports by patient
  static searchDiagnosticReportsByPatient(patientId: string) {
    return FhirSearchBuilder.diagnosticReport()
      .patient(patientId)
      .build()
  }

  // Search for care plans by patient
  static searchCarePlansByPatient(patientId: string) {
    return FhirSearchBuilder.carePlan()
      .patient(patientId)
      .build()
  }

  // Search for active care plans by patient
  static searchActiveCarePlansByPatient(patientId: string) {
    return FhirSearchBuilder.carePlan()
      .patient(patientId)
      .status('active')
      .build()
  }

  // Search for tasks by patient
  static searchTasksByPatient(patientId: string) {
    return FhirSearchBuilder.task()
      .patient(patientId)
      .build()
  }

  // Search for pending tasks by patient
  static searchPendingTasksByPatient(patientId: string) {
    return FhirSearchBuilder.task()
      .patient(patientId)
      .status('requested')
      .build()
  }

  // Search for consents by patient
  static searchConsentsByPatient(patientId: string) {
    return FhirSearchBuilder.consent()
      .patient(patientId)
      .build()
  }

  // Search for active consents by patient
  static searchActiveConsentsByPatient(patientId: string) {
    return FhirSearchBuilder.consent()
      .patient(patientId)
      .status('active')
      .build()
  }

  // Search for appointments by patient
  static searchAppointmentsByPatient(patientId: string) {
    return FhirSearchBuilder.appointment()
      .patient(patientId)
      .build()
  }

  // Search for upcoming appointments by patient
  static searchUpcomingAppointmentsByPatient(patientId: string) {
    const today = new Date().toISOString().split('T')[0]
    return FhirSearchBuilder.appointment()
      .patient(patientId)
      .startDateRange(today, '')
      .build()
  }

  // Search for practitioners by name
  static searchPractitionersByName(firstName: string, lastName: string) {
    return FhirSearchBuilder.practitioner()
      .given(firstName)
      .family(lastName)
      .build()
  }

  // Search for organizations by name
  static searchOrganizationsByName(name: string) {
    return FhirSearchBuilder.organization()
      .organizationName(name)
      .build()
  }
}

