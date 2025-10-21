import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { PrismaService } from '../database/prisma.service';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp?: Date
}

export interface ChatResponse {
  message: string
  suggestions?: string[]
  confidence?: number
  metadata?: any
}

export interface VoiceCommand {
  command: string
  intent: string
  entities: Record<string, any>
  confidence: number
}

export interface AppointmentSuggestion {
  doctorId: string
  doctorName: string
  availableSlots: Array<{
    startTime: string
    endTime: string
    date: string
  }>
  reason: string
  confidence: number
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private genAI: GoogleGenerativeAI;
  private model: any;

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    if (!apiKey) {
      this.logger.warn('GEMINI_API_KEY not found. AI features will be disabled.');
      return;
    }

    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
  }

  // Chat functionality
  async generateResponse(
    prompt: string,
    context?: {
      userId?: string
      userRole?: string
      conversationHistory?: ChatMessage[]
      patientData?: any
    }
  ): Promise<ChatResponse> {
    try {
      if (!this.model) {
        return {
          message: 'AI service is currently unavailable. Please try again later.',
          confidence: 0,
        };
      }

      const systemPrompt = this.buildSystemPrompt(context);
      const fullPrompt = `${systemPrompt}\n\nUser: ${prompt}`;

      const result = await this.model.generateContent(fullPrompt);
      const response = await result.response;
      const text = response.text();

      // Extract suggestions and metadata
      const suggestions = this.extractSuggestions(text);
      const confidence = this.calculateConfidence(text);

      return {
        message: text,
        suggestions,
        confidence,
        metadata: {
          model: 'gemini-pro',
          timestamp: new Date(),
        },
      };
    } catch (error) {
      this.logger.error('Error generating AI response:', error);
      return {
        message: 'I apologize, but I encountered an error processing your request. Please try again.',
        confidence: 0,
      };
    }
  }

  // Voice command processing
  async processVoiceCommand(
    audioData: Buffer,
    context?: {
      userId?: string
      userRole?: string
    }
  ): Promise<VoiceCommand> {
    try {
      // In a real implementation, you would use speech-to-text here
      // For now, we'll simulate voice command processing
      const mockCommand = 'book appointment with Dr. Smith tomorrow at 2 PM';
      
      return {
        command: mockCommand,
        intent: 'book_appointment',
        entities: {
          doctor: 'Dr. Smith',
          date: 'tomorrow',
          time: '2 PM',
        },
        confidence: 0.95,
      };
    } catch (error) {
      this.logger.error('Error processing voice command:', error);
      throw new Error('Failed to process voice command');
    }
  }

  // Appointment booking suggestions
  async suggestAppointments(
    patientId: string,
    reason: string,
    preferredDate?: string,
    preferredTime?: string
  ): Promise<AppointmentSuggestion[]> {
    try {
      // Get patient data
      const patient = await this.prisma.patient.findUnique({
        where: { id: patientId },
        include: {
          user: true,
          appointments: {
            where: {
              startTime: {
                gte: new Date(),
              },
            },
            include: {
              doctor: {
                include: { user: true }
              },
            },
          },
        },
      });

      if (!patient) {
        throw new Error('Patient not found');
      }

      // Get available doctors based on reason
      const doctors = await this.getDoctorsBySpecialization(reason);

      const suggestions: AppointmentSuggestion[] = [];

      for (const doctor of doctors) {
        const availableSlots = await this.getAvailableSlots(
          doctor.id,
          preferredDate,
          preferredTime
        );

        if (availableSlots.length > 0) {
          suggestions.push({
            doctorId: doctor.id,
            doctorName: `${doctor.user.firstName} ${doctor.user.lastName}`,
            availableSlots,
            reason,
            confidence: this.calculateAppointmentConfidence(reason, doctor.specialization),
          });
        }
      }

      return suggestions.sort((a, b) => b.confidence - a.confidence);
    } catch (error) {
      this.logger.error('Error suggesting appointments:', error);
      throw new Error('Failed to suggest appointments');
    }
  }

  // Health insights and recommendations
  async generateHealthInsights(patientId: string): Promise<{
    insights: string[]
    recommendations: string[]
    riskFactors: string[]
    trends: any[]
  }> {
    try {
      const patient = await this.prisma.patient.findUnique({
        where: { id: patientId },
        include: {
          observations: {
            orderBy: { effectiveDateTime: 'desc' },
            take: 50,
          },
          medications: {
            where: { status: 'active' },
          },
          carePlans: {
            where: { status: 'active' },
            include: { tasks: true },
          },
        },
      });

      if (!patient) {
        throw new Error('Patient not found');
      }

      const insights: string[] = [];
      const recommendations: string[] = [];
      const riskFactors: string[] = [];
      const trends: any[] = [];

      // Analyze blood glucose trends
      const glucoseObservations = patient.observations.filter(
        obs => obs.code === '33747-0' // Blood glucose LOINC code
      );

      if (glucoseObservations.length > 0) {
        const latestGlucose = glucoseObservations[0].value as any;
        if (latestGlucose?.value > 180) {
          insights.push('Your blood glucose levels are elevated. Consider consulting with your doctor.');
          riskFactors.push('High blood glucose');
        }
      }

      // Analyze weight trends
      const weightObservations = patient.observations.filter(
        obs => obs.code === '29463-7' // Weight LOINC code
      );

      if (weightObservations.length >= 2) {
        const recentWeight = weightObservations[0].value as any;
        const previousWeight = weightObservations[1].value as any;
        
        if (recentWeight?.value && previousWeight?.value) {
          const weightChange = recentWeight.value - previousWeight.value;
          if (Math.abs(weightChange) > 2) {
            insights.push(`You've experienced a ${weightChange > 0 ? 'gain' : 'loss'} of ${Math.abs(weightChange)}kg recently.`);
          }
        }
      }

      // Medication adherence
      const activeMedications = patient.medications.length;
      if (activeMedications > 0) {
        insights.push(`You have ${activeMedications} active medication(s). Make sure to take them as prescribed.`);
      }

      // Care plan progress
      const activeCarePlans = patient.carePlans.length;
      if (activeCarePlans > 0) {
        const totalTasks = patient.carePlans.reduce((sum, plan) => sum + plan.tasks.length, 0);
        const completedTasks = patient.carePlans.reduce(
          (sum, plan) => sum + plan.tasks.filter(task => task.status === 'COMPLETED').length,
          0
        );
        
        if (totalTasks > 0) {
          const completionRate = (completedTasks / totalTasks) * 100;
          insights.push(`You've completed ${completionRate.toFixed(1)}% of your care plan tasks.`);
          
          if (completionRate < 50) {
            recommendations.push('Consider focusing on completing your care plan tasks to improve your health outcomes.');
          }
        }
      }

      // Generate AI-powered recommendations
      const aiRecommendations = await this.generateAiRecommendations(patient);
      recommendations.push(...aiRecommendations);

      return {
        insights,
        recommendations,
        riskFactors,
        trends,
      };
    } catch (error) {
      this.logger.error('Error generating health insights:', error);
      throw new Error('Failed to generate health insights');
    }
  }

  // Emergency detection
  async detectEmergency(message: string): Promise<{
    isEmergency: boolean
    severity: 'low' | 'medium' | 'high' | 'critical'
    suggestedActions: string[]
  }> {
    try {
      const emergencyKeywords = [
        'chest pain', 'heart attack', 'stroke', 'unconscious', 'bleeding',
        'severe pain', 'can\'t breathe', 'emergency', 'ambulance', '911'
      ];

      const messageLower = message.toLowerCase();
      const isEmergency = emergencyKeywords.some(keyword => 
        messageLower.includes(keyword)
      );

      if (!isEmergency) {
        return {
          isEmergency: false,
          severity: 'low',
          suggestedActions: [],
        };
      }

      // Determine severity based on keywords
      let severity: 'low' | 'medium' | 'high' | 'critical' = 'low';
      if (messageLower.includes('chest pain') || messageLower.includes('heart attack')) {
        severity = 'critical';
      } else if (messageLower.includes('stroke') || messageLower.includes('unconscious')) {
        severity = 'critical';
      } else if (messageLower.includes('severe pain') || messageLower.includes('can\'t breathe')) {
        severity = 'high';
      } else if (messageLower.includes('bleeding')) {
        severity = 'high';
      }

      const suggestedActions = this.getEmergencyActions(severity);

      return {
        isEmergency: true,
        severity,
        suggestedActions,
      };
    } catch (error) {
      this.logger.error('Error detecting emergency:', error);
      return {
        isEmergency: false,
        severity: 'low',
        suggestedActions: [],
      };
    }
  }

  // Private helper methods
  private buildSystemPrompt(context?: any): string {
    let systemPrompt = `You are MediMantra AI, a helpful healthcare assistant. You help patients, doctors, and healthcare providers with:

1. Health information and guidance
2. Appointment booking and scheduling
3. Medication reminders and information
4. General health questions
5. Emergency guidance (always recommend calling emergency services for serious issues)

Guidelines:
- Always prioritize patient safety
- For medical emergencies, immediately recommend calling emergency services
- Provide accurate, evidence-based information
- Be empathetic and supportive
- Respect patient privacy and confidentiality
- If unsure about medical advice, recommend consulting a healthcare professional`;

    if (context?.userRole) {
      systemPrompt += `\n\nCurrent user role: ${context.userRole}`;
    }

    if (context?.patientData) {
      systemPrompt += `\n\nPatient context available for personalized responses.`;
    }

    return systemPrompt;
  }

  private extractSuggestions(text: string): string[] {
    // Simple extraction of suggestions from AI response
    const suggestions: string[] = [];
    
    // Look for common suggestion patterns
    const lines = text.split('\n');
    lines.forEach(line => {
      if (line.includes('•') || line.includes('-') || line.includes('*')) {
        const suggestion = line.replace(/^[•\-\*]\s*/, '').trim();
        if (suggestion) {
          suggestions.push(suggestion);
        }
      }
    });

    return suggestions.slice(0, 3); // Limit to 3 suggestions
  }

  private calculateConfidence(text: string): number {
    // Simple confidence calculation based on response length and structure
    const words = text.split(' ').length;
    const sentences = text.split('.').length;
    
    // Higher confidence for longer, more structured responses
    let confidence = Math.min(words / 50, 1) * 0.7; // Base confidence
    confidence += Math.min(sentences / 5, 1) * 0.3; // Structure bonus
    
    return Math.min(confidence, 1);
  }

  private async getDoctorsBySpecialization(reason: string): Promise<any[]> {
    // Simple keyword-based specialization matching
    const specializationMap: Record<string, string> = {
      'diabetes': 'Endocrinology',
      'heart': 'Cardiology',
      'cancer': 'Oncology',
      'skin': 'Dermatology',
      'eye': 'Ophthalmology',
      'mental': 'Psychiatry',
      'child': 'Pediatrics',
      'woman': 'Gynecology',
    };

    let specialization = 'Internal Medicine'; // Default
    for (const [keyword, spec] of Object.entries(specializationMap)) {
      if (reason.toLowerCase().includes(keyword)) {
        specialization = spec;
        break;
      }
    }

    return this.prisma.doctor.findMany({
      where: {
        specialization: { contains: specialization },
        isActive: true,
      },
      include: {
        user: true,
        appointments: {
          where: {
            startTime: {
              gte: new Date(),
            },
          },
        },
      },
    });
  }

  private async getAvailableSlots(
    doctorId: string,
    preferredDate?: string,
    preferredTime?: string
  ): Promise<Array<{ startTime: string; endTime: string; date: string }>> {
    // Mock implementation - in reality, you'd check actual availability
    const slots = [];
    const startDate = preferredDate ? new Date(preferredDate) : new Date();
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);
      
      // Add morning slots
      slots.push({
        startTime: '09:00',
        endTime: '09:30',
        date: date.toISOString().split('T')[0],
      });
      
      slots.push({
        startTime: '10:00',
        endTime: '10:30',
        date: date.toISOString().split('T')[0],
      });
      
      // Add afternoon slots
      slots.push({
        startTime: '14:00',
        endTime: '14:30',
        date: date.toISOString().split('T')[0],
      });
    }

    return slots;
  }

  private calculateAppointmentConfidence(reason: string, specialization: string): number {
    // Simple confidence calculation based on reason and specialization match
    const reasonLower = reason.toLowerCase();
    const specLower = specialization.toLowerCase();
    
    if (reasonLower.includes(specLower.split(' ')[0])) {
      return 0.9;
    }
    
    return 0.7; // Default confidence
  }

  private async generateAiRecommendations(patient: any): Promise<string[]> {
    const recommendations: string[] = [];
    
    // Generate recommendations based on patient data
    if (patient.observations.length === 0) {
      recommendations.push('Consider scheduling regular health checkups to monitor your health status.');
    }
    
    if (patient.medications.length === 0) {
      recommendations.push('If you have any ongoing health conditions, make sure to discuss medication options with your doctor.');
    }
    
    recommendations.push('Maintain a healthy lifestyle with regular exercise and a balanced diet.');
    recommendations.push('Keep track of your symptoms and share them with your healthcare provider.');
    
    return recommendations;
  }

  private getEmergencyActions(severity: string): string[] {
    const actions: Record<string, string[]> = {
      critical: [
        'Call emergency services (911) immediately',
        'Stay calm and follow emergency operator instructions',
        'If possible, have someone stay with you',
        'Do not drive yourself to the hospital'
      ],
      high: [
        'Call emergency services (911) or go to the nearest emergency room',
        'Contact your doctor immediately',
        'Have someone monitor your condition',
        'Prepare your medical information'
      ],
      medium: [
        'Contact your doctor as soon as possible',
        'Go to urgent care if symptoms worsen',
        'Monitor your symptoms closely',
        'Have your medical information ready'
      ],
      low: [
        'Monitor your symptoms',
        'Contact your doctor if symptoms persist',
        'Keep a record of your symptoms',
        'Consider scheduling an appointment'
      ]
    };
    
    return actions[severity] || actions.low;
  }
}