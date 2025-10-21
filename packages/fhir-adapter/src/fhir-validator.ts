import Joi from 'joi'

export class FhirValidator {
  // Patient validation schema
  static patientSchema = Joi.object({
    resourceType: Joi.string().valid('Patient').required(),
    id: Joi.string().optional(),
    identifier: Joi.array().items(
      Joi.object({
        use: Joi.string().valid('usual', 'official', 'temp', 'secondary').optional(),
        system: Joi.string().uri().optional(),
        value: Joi.string().required(),
      })
    ).optional(),
    name: Joi.array().items(
      Joi.object({
        use: Joi.string().valid('usual', 'official', 'temp', 'nickname', 'anonymous', 'old', 'maiden').optional(),
        family: Joi.string().required(),
        given: Joi.array().items(Joi.string()).required(),
      })
    ).min(1).required(),
    gender: Joi.string().valid('male', 'female', 'other', 'unknown').required(),
    birthDate: Joi.string().isoDate().required(),
    telecom: Joi.array().items(
      Joi.object({
        system: Joi.string().valid('phone', 'fax', 'email', 'pager', 'url', 'sms', 'other').required(),
        value: Joi.string().required(),
        use: Joi.string().valid('home', 'work', 'temp', 'old', 'mobile').optional(),
      })
    ).optional(),
    address: Joi.array().items(
      Joi.object({
        use: Joi.string().valid('home', 'work', 'temp', 'old', 'billing').optional(),
        type: Joi.string().valid('postal', 'physical', 'both').optional(),
        line: Joi.array().items(Joi.string()).optional(),
        city: Joi.string().optional(),
        state: Joi.string().optional(),
        postalCode: Joi.string().optional(),
        country: Joi.string().optional(),
      })
    ).optional(),
    contact: Joi.array().items(
      Joi.object({
        relationship: Joi.array().items(
          Joi.object({
            coding: Joi.array().items(
              Joi.object({
                system: Joi.string().uri().optional(),
                code: Joi.string().required(),
                display: Joi.string().optional(),
              })
            ).optional(),
          })
        ).optional(),
        name: Joi.object({
          use: Joi.string().optional(),
          family: Joi.string().optional(),
          given: Joi.array().items(Joi.string()).optional(),
        }).optional(),
        telecom: Joi.array().items(
          Joi.object({
            system: Joi.string().valid('phone', 'fax', 'email', 'pager', 'url', 'sms', 'other').required(),
            value: Joi.string().required(),
            use: Joi.string().valid('home', 'work', 'temp', 'old', 'mobile').optional(),
          })
        ).optional(),
      })
    ).optional(),
    active: Joi.boolean().optional(),
  })

  // Observation validation schema
  static observationSchema = Joi.object({
    resourceType: Joi.string().valid('Observation').required(),
    id: Joi.string().optional(),
    status: Joi.string().valid('registered', 'preliminary', 'final', 'amended', 'corrected', 'cancelled', 'entered-in-error', 'unknown').required(),
    category: Joi.array().items(
      Joi.object({
        coding: Joi.array().items(
          Joi.object({
            system: Joi.string().uri().required(),
            code: Joi.string().required(),
            display: Joi.string().optional(),
          })
        ).required(),
      })
    ).optional(),
    code: Joi.object({
      coding: Joi.array().items(
        Joi.object({
          system: Joi.string().uri().required(),
          code: Joi.string().required(),
          display: Joi.string().optional(),
        })
      ).required(),
    }).required(),
    subject: Joi.object({
      reference: Joi.string().pattern(/^Patient\/.+/).required(),
    }).required(),
    effectiveDateTime: Joi.string().isoDate().required(),
    valueQuantity: Joi.object({
      value: Joi.number().required(),
      unit: Joi.string().required(),
      system: Joi.string().uri().optional(),
      code: Joi.string().optional(),
    }).optional(),
    valueCodeableConcept: Joi.object({
      coding: Joi.array().items(
        Joi.object({
          system: Joi.string().uri().required(),
          code: Joi.string().required(),
          display: Joi.string().optional(),
        })
      ).required(),
    }).optional(),
  })

  // MedicationRequest validation schema
  static medicationRequestSchema = Joi.object({
    resourceType: Joi.string().valid('MedicationRequest').required(),
    id: Joi.string().optional(),
    status: Joi.string().valid('active', 'on-hold', 'cancelled', 'completed', 'entered-in-error', 'stopped', 'draft', 'unknown').required(),
    intent: Joi.string().valid('proposal', 'plan', 'order', 'original-order', 'reflex-order', 'filler-order', 'instance-order', 'option').required(),
    medicationCodeableConcept: Joi.object({
      coding: Joi.array().items(
        Joi.object({
          system: Joi.string().uri().required(),
          code: Joi.string().required(),
          display: Joi.string().optional(),
        })
      ).required(),
    }).required(),
    subject: Joi.object({
      reference: Joi.string().pattern(/^Patient\/.+/).required(),
    }).required(),
    authoredOn: Joi.string().isoDate().optional(),
  })

  // DiagnosticReport validation schema
  static diagnosticReportSchema = Joi.object({
    resourceType: Joi.string().valid('DiagnosticReport').required(),
    id: Joi.string().optional(),
    status: Joi.string().valid('registered', 'partial', 'preliminary', 'final', 'amended', 'corrected', 'cancelled', 'entered-in-error', 'unknown').required(),
    category: Joi.array().items(
      Joi.object({
        coding: Joi.array().items(
          Joi.object({
            system: Joi.string().uri().required(),
            code: Joi.string().required(),
            display: Joi.string().optional(),
          })
        ).required(),
      })
    ).optional(),
    code: Joi.object({
      coding: Joi.array().items(
        Joi.object({
          system: Joi.string().uri().required(),
          code: Joi.string().required(),
          display: Joi.string().optional(),
        })
      ).required(),
    }).required(),
    subject: Joi.object({
      reference: Joi.string().pattern(/^Patient\/.+/).required(),
    }).required(),
    effectiveDateTime: Joi.string().isoDate().required(),
    result: Joi.array().items(
      Joi.object({
        reference: Joi.string().pattern(/^Observation\/.+/).required(),
      })
    ).optional(),
  })

  // CarePlan validation schema
  static carePlanSchema = Joi.object({
    resourceType: Joi.string().valid('CarePlan').required(),
    id: Joi.string().optional(),
    status: Joi.string().valid('draft', 'active', 'on-hold', 'revoked', 'completed', 'entered-in-error', 'unknown').required(),
    intent: Joi.string().valid('proposal', 'plan', 'order', 'option').required(),
    title: Joi.string().required(),
    description: Joi.string().optional(),
    subject: Joi.object({
      reference: Joi.string().pattern(/^Patient\/.+/).required(),
    }).required(),
    author: Joi.object({
      reference: Joi.string().pattern(/^Practitioner\/.+/).required(),
    }).optional(),
    period: Joi.object({
      start: Joi.string().isoDate().required(),
      end: Joi.string().isoDate().optional(),
    }).optional(),
  })

  // Task validation schema
  static taskSchema = Joi.object({
    resourceType: Joi.string().valid('Task').required(),
    id: Joi.string().optional(),
    status: Joi.string().valid('draft', 'requested', 'received', 'accepted', 'rejected', 'ready', 'cancelled', 'in-progress', 'on-hold', 'failed', 'completed', 'entered-in-error').required(),
    intent: Joi.string().valid('unknown', 'proposal', 'plan', 'order', 'original-order', 'reflex-order', 'filler-order', 'instance-order', 'option').required(),
    description: Joi.string().required(),
    for: Joi.object({
      reference: Joi.string().pattern(/^Patient\/.+/).required(),
    }).required(),
    partOf: Joi.object({
      reference: Joi.string().pattern(/^CarePlan\/.+/).required(),
    }).optional(),
    priority: Joi.string().valid('routine', 'urgent', 'asap', 'stat').optional(),
    executionPeriod: Joi.object({
      start: Joi.string().isoDate().optional(),
      end: Joi.string().isoDate().optional(),
    }).optional(),
  })

  // Consent validation schema
  static consentSchema = Joi.object({
    resourceType: Joi.string().valid('Consent').required(),
    id: Joi.string().optional(),
    status: Joi.string().valid('draft', 'proposed', 'active', 'rejected', 'inactive', 'entered-in-error').required(),
    scope: Joi.object({
      coding: Joi.array().items(
        Joi.object({
          system: Joi.string().uri().required(),
          code: Joi.string().required(),
          display: Joi.string().optional(),
        })
      ).required(),
    }).required(),
    category: Joi.array().items(
      Joi.object({
        coding: Joi.array().items(
          Joi.object({
            system: Joi.string().uri().required(),
            code: Joi.string().required(),
            display: Joi.string().optional(),
          })
        ).required(),
      })
    ).required(),
    patient: Joi.object({
      reference: Joi.string().pattern(/^Patient\/.+/).required(),
    }).required(),
    dateTime: Joi.string().isoDate().required(),
    period: Joi.object({
      start: Joi.string().isoDate().optional(),
      end: Joi.string().isoDate().optional(),
    }).optional(),
  })

  // Appointment validation schema
  static appointmentSchema = Joi.object({
    resourceType: Joi.string().valid('Appointment').required(),
    id: Joi.string().optional(),
    status: Joi.string().valid('proposed', 'pending', 'booked', 'arrived', 'fulfilled', 'cancelled', 'noshow', 'entered-in-error', 'checked-in', 'waitlist').required(),
    serviceCategory: Joi.array().items(
      Joi.object({
        coding: Joi.array().items(
          Joi.object({
            system: Joi.string().uri().required(),
            code: Joi.string().required(),
            display: Joi.string().optional(),
          })
        ).required(),
      })
    ).optional(),
    start: Joi.string().isoDate().required(),
    end: Joi.string().isoDate().required(),
    participant: Joi.array().items(
      Joi.object({
        actor: Joi.object({
          reference: Joi.string().pattern(/^(Patient|Practitioner|Organization)\/.+/).required(),
        }).required(),
        status: Joi.string().valid('accepted', 'declined', 'tentative', 'needs-action').required(),
      })
    ).min(1).required(),
    reasonCode: Joi.array().items(
      Joi.object({
        text: Joi.string().required(),
      })
    ).optional(),
    description: Joi.string().optional(),
  })

  // Validation methods
  static validatePatient(patient: any): { valid: boolean; errors?: any[] } {
    const { error } = this.patientSchema.validate(patient, { abortEarly: false })
    return {
      valid: !error,
      errors: error?.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
      })),
    }
  }

  static validateObservation(observation: any): { valid: boolean; errors?: any[] } {
    const { error } = this.observationSchema.validate(observation, { abortEarly: false })
    return {
      valid: !error,
      errors: error?.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
      })),
    }
  }

  static validateMedicationRequest(medicationRequest: any): { valid: boolean; errors?: any[] } {
    const { error } = this.medicationRequestSchema.validate(medicationRequest, { abortEarly: false })
    return {
      valid: !error,
      errors: error?.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
      })),
    }
  }

  static validateDiagnosticReport(diagnosticReport: any): { valid: boolean; errors?: any[] } {
    const { error } = this.diagnosticReportSchema.validate(diagnosticReport, { abortEarly: false })
    return {
      valid: !error,
      errors: error?.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
      })),
    }
  }

  static validateCarePlan(carePlan: any): { valid: boolean; errors?: any[] } {
    const { error } = this.carePlanSchema.validate(carePlan, { abortEarly: false })
    return {
      valid: !error,
      errors: error?.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
      })),
    }
  }

  static validateTask(task: any): { valid: boolean; errors?: any[] } {
    const { error } = this.taskSchema.validate(task, { abortEarly: false })
    return {
      valid: !error,
      errors: error?.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
      })),
    }
  }

  static validateConsent(consent: any): { valid: boolean; errors?: any[] } {
    const { error } = this.consentSchema.validate(consent, { abortEarly: false })
    return {
      valid: !error,
      errors: error?.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
      })),
    }
  }

  static validateAppointment(appointment: any): { valid: boolean; errors?: any[] } {
    const { error } = this.appointmentSchema.validate(appointment, { abortEarly: false })
    return {
      valid: !error,
      errors: error?.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
      })),
    }
  }

  // Generic validation method
  static validateResource(resourceType: string, resource: any): { valid: boolean; errors?: any[] } {
    switch (resourceType) {
      case 'Patient':
        return this.validatePatient(resource)
      case 'Observation':
        return this.validateObservation(resource)
      case 'MedicationRequest':
        return this.validateMedicationRequest(resource)
      case 'DiagnosticReport':
        return this.validateDiagnosticReport(resource)
      case 'CarePlan':
        return this.validateCarePlan(resource)
      case 'Task':
        return this.validateTask(resource)
      case 'Consent':
        return this.validateConsent(resource)
      case 'Appointment':
        return this.validateAppointment(resource)
      default:
        return {
          valid: false,
          errors: [{ field: 'resourceType', message: `Unsupported resource type: ${resourceType}` }],
        }
    }
  }
}

