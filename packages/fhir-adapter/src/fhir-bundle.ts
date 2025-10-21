import { v4 as uuidv4 } from 'uuid'
import { AnyFhirResource } from './fhir-resources'

export interface BundleEntry {
  fullUrl?: string
  resource?: AnyFhirResource
  search?: {
    mode: 'match' | 'include' | 'outcome'
    score?: number
  }
  request?: {
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
    url: string
    ifNoneExist?: string
    ifMatch?: string
    ifNoneMatch?: string
  }
  response?: {
    status: string
    location?: string
    etag?: string
    lastModified?: string
    outcome?: AnyFhirResource
  }
}

export interface Bundle {
  resourceType: 'Bundle'
  id?: string
  type: 'document' | 'message' | 'transaction' | 'transaction-response' | 'batch' | 'batch-response' | 'history' | 'searchset' | 'collection'
  total?: number
  link?: Array<{
    relation: string
    url: string
  }>
  entry?: BundleEntry[]
  signature?: {
    type: Array<{
      system: string
      code: string
    }>
    when: string
    who: {
      reference: string
    }
    sigFormat: string
    data: string
  }
  timestamp?: string
}

export class FhirBundleBuilder {
  private bundle: Bundle

  constructor(type: Bundle['type'] = 'collection') {
    this.bundle = {
      resourceType: 'Bundle',
      id: uuidv4(),
      type,
      entry: [],
    }
  }

  // Create a document bundle
  static document() {
    return new FhirBundleBuilder('document')
  }

  // Create a message bundle
  static message() {
    return new FhirBundleBuilder('message')
  }

  // Create a transaction bundle
  static transaction() {
    return new FhirBundleBuilder('transaction')
  }

  // Create a transaction response bundle
  static transactionResponse() {
    return new FhirBundleBuilder('transaction-response')
  }

  // Create a batch bundle
  static batch() {
    return new FhirBundleBuilder('batch')
  }

  // Create a batch response bundle
  static batchResponse() {
    return new FhirBundleBuilder('batch-response')
  }

  // Create a history bundle
  static history() {
    return new FhirBundleBuilder('history')
  }

  // Create a searchset bundle
  static searchset() {
    return new FhirBundleBuilder('searchset')
  }

  // Create a collection bundle
  static collection() {
    return new FhirBundleBuilder('collection')
  }

  // Set bundle ID
  id(id: string) {
    this.bundle.id = id
    return this
  }

  // Set total count
  total(total: number) {
    this.bundle.total = total
    return this
  }

  // Add link
  addLink(relation: string, url: string) {
    if (!this.bundle.link) {
      this.bundle.link = []
    }
    this.bundle.link.push({ relation, url })
    return this
  }

  // Add self link
  self(url: string) {
    return this.addLink('self', url)
  }

  // Add first link
  first(url: string) {
    return this.addLink('first', url)
  }

  // Add previous link
  previous(url: string) {
    return this.addLink('previous', url)
  }

  // Add next link
  next(url: string) {
    return this.addLink('next', url)
  }

  // Add last link
  last(url: string) {
    return this.addLink('last', url)
  }

  // Add entry
  addEntry(entry: BundleEntry) {
    if (!this.bundle.entry) {
      this.bundle.entry = []
    }
    this.bundle.entry.push(entry)
    return this
  }

  // Add resource entry
  addResource(resource: AnyFhirResource, fullUrl?: string) {
    const entry: BundleEntry = {
      resource,
    }
    
    if (fullUrl) {
      entry.fullUrl = fullUrl
    } else if (resource.id) {
      entry.fullUrl = `${resource.resourceType}/${resource.id}`
    }

    return this.addEntry(entry)
  }

  // Add search entry
  addSearchEntry(resource: AnyFhirResource, score?: number, fullUrl?: string) {
    const entry: BundleEntry = {
      resource,
      search: {
        mode: 'match',
        score,
      },
    }
    
    if (fullUrl) {
      entry.fullUrl = fullUrl
    } else if (resource.id) {
      entry.fullUrl = `${resource.resourceType}/${resource.id}`
    }

    return this.addEntry(entry)
  }

  // Add request entry
  addRequestEntry(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
    url: string,
    resource?: AnyFhirResource,
    ifNoneExist?: string,
    ifMatch?: string,
    ifNoneMatch?: string
  ) {
    const entry: BundleEntry = {
      request: {
        method,
        url,
        ifNoneExist,
        ifMatch,
        ifNoneMatch,
      },
    }

    if (resource) {
      entry.resource = resource
    }

    return this.addEntry(entry)
  }

  // Add response entry
  addResponseEntry(
    status: string,
    resource?: AnyFhirResource,
    location?: string,
    etag?: string,
    lastModified?: string,
    outcome?: AnyFhirResource
  ) {
    const entry: BundleEntry = {
      response: {
        status,
        location,
        etag,
        lastModified,
        outcome,
      },
    }

    if (resource) {
      entry.resource = resource
    }

    return this.addEntry(entry)
  }

  // Add signature
  addSignature(
    type: Array<{ system: string; code: string }>,
    when: string,
    who: { reference: string },
    sigFormat: string,
    data: string
  ) {
    this.bundle.signature = {
      type,
      when,
      who,
      sigFormat,
      data,
    }
    return this
  }

  // Set timestamp
  timestamp(timestamp: string) {
    this.bundle.timestamp = timestamp
    return this
  }

  // Build the bundle
  build(): Bundle {
    return { ...this.bundle }
  }

  // Get the bundle
  getBundle(): Bundle {
    return this.bundle
  }

  // Get entries
  getEntries(): BundleEntry[] {
    return this.bundle.entry || []
  }

  // Get entry count
  getEntryCount(): number {
    return this.bundle.entry?.length || 0
  }

  // Check if bundle is empty
  isEmpty(): boolean {
    return this.getEntryCount() === 0
  }

  // Clone the builder
  clone(): FhirBundleBuilder {
    const cloned = new FhirBundleBuilder(this.bundle.type)
    cloned.bundle = JSON.parse(JSON.stringify(this.bundle))
    return cloned
  }
}

// Utility functions for common bundle operations
export class FhirBundleUtils {
  // Create a patient bundle with all related resources
  static createPatientBundle(
    patient: AnyFhirResource,
    observations: AnyFhirResource[] = [],
    medicationRequests: AnyFhirResource[] = [],
    diagnosticReports: AnyFhirResource[] = [],
    carePlans: AnyFhirResource[] = [],
    tasks: AnyFhirResource[] = [],
    consents: AnyFhirResource[] = [],
    appointments: AnyFhirResource[] = []
  ): Bundle {
    const bundle = FhirBundleBuilder.collection()
      .addResource(patient)

    // Add observations
    observations.forEach(obs => bundle.addResource(obs))

    // Add medication requests
    medicationRequests.forEach(med => bundle.addResource(med))

    // Add diagnostic reports
    diagnosticReports.forEach(report => bundle.addResource(report))

    // Add care plans
    carePlans.forEach(plan => bundle.addResource(plan))

    // Add tasks
    tasks.forEach(task => bundle.addResource(task))

    // Add consents
    consents.forEach(consent => bundle.addResource(consent))

    // Add appointments
    appointments.forEach(appointment => bundle.addResource(appointment))

    return bundle.build()
  }

  // Create a search result bundle
  static createSearchResultBundle(
    resources: AnyFhirResource[],
    total?: number,
    links?: Array<{ relation: string; url: string }>
  ): Bundle {
    const bundle = FhirBundleBuilder.searchset()
      .total(total || resources.length)

    // Add links
    if (links) {
      links.forEach(link => bundle.addLink(link.relation, link.url))
    }

    // Add resources as search entries
    resources.forEach(resource => bundle.addSearchEntry(resource))

    return bundle.build()
  }

  // Create a transaction bundle
  static createTransactionBundle(entries: Array<{
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
    url: string
    resource?: AnyFhirResource
    ifNoneExist?: string
    ifMatch?: string
    ifNoneMatch?: string
  }>): Bundle {
    const bundle = FhirBundleBuilder.transaction()

    entries.forEach(entry => {
      bundle.addRequestEntry(
        entry.method,
        entry.url,
        entry.resource,
        entry.ifNoneExist,
        entry.ifMatch,
        entry.ifNoneMatch
      )
    })

    return bundle.build()
  }

  // Create a batch bundle
  static createBatchBundle(entries: Array<{
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
    url: string
    resource?: AnyFhirResource
    ifNoneExist?: string
    ifMatch?: string
    ifNoneMatch?: string
  }>): Bundle {
    const bundle = FhirBundleBuilder.batch()

    entries.forEach(entry => {
      bundle.addRequestEntry(
        entry.method,
        entry.url,
        entry.resource,
        entry.ifNoneExist,
        entry.ifMatch,
        entry.ifNoneMatch
      )
    })

    return bundle.build()
  }

  // Extract resources from bundle
  static extractResources<T = AnyFhirResource>(bundle: Bundle, resourceType?: string): T[] {
    if (!bundle.entry) {
      return []
    }

    return bundle.entry
      .filter(entry => entry.resource && (!resourceType || entry.resource.resourceType === resourceType))
      .map(entry => entry.resource as T)
  }

  // Extract resources by type
  static extractResourcesByType(bundle: Bundle): Record<string, AnyFhirResource[]> {
    const resources: Record<string, AnyFhirResource[]> = {}

    if (!bundle.entry) {
      return resources
    }

    bundle.entry.forEach(entry => {
      if (entry.resource) {
        const resourceType = entry.resource.resourceType
        if (!resources[resourceType]) {
          resources[resourceType] = []
        }
        resources[resourceType].push(entry.resource)
      }
    })

    return resources
  }

  // Validate bundle structure
  static validateBundle(bundle: Bundle): { valid: boolean; errors: string[] } {
    const errors: string[] = []

    if (bundle.resourceType !== 'Bundle') {
      errors.push('Bundle must have resourceType "Bundle"')
    }

    if (!bundle.type) {
      errors.push('Bundle must have a type')
    }

    if (bundle.entry) {
      bundle.entry.forEach((entry, index) => {
        if (entry.resource && !entry.resource.resourceType) {
          errors.push(`Entry ${index} resource must have a resourceType`)
        }
      })
    }

    return {
      valid: errors.length === 0,
      errors,
    }
  }
}

