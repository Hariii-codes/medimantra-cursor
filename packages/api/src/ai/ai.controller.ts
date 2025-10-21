import { Controller, Post, Body, UseGuards, Request, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { AiService, ChatMessage, VoiceCommand, AppointmentSuggestion } from './ai.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('ai')
@Controller('ai')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('chat')
  @ApiOperation({ summary: 'Chat with AI assistant' })
  @ApiResponse({ status: 200, description: 'AI response generated successfully' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'I have a headache, what should I do?' },
        context: {
          type: 'object',
          properties: {
            conversationHistory: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  role: { type: 'string', enum: ['user', 'assistant', 'system'] },
                  content: { type: 'string' },
                  timestamp: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      },
      required: ['message']
    }
  })
  async chat(
    @Body() body: { message: string; context?: any },
    @Request() req
  ) {
    const context = {
      userId: req.user.id,
      userRole: req.user.role,
      ...body.context,
    };

    return this.aiService.generateResponse(body.message, context);
  }

  @Post('voice-command')
  @ApiOperation({ summary: 'Process voice command' })
  @ApiResponse({ status: 200, description: 'Voice command processed successfully' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        audioData: { type: 'string', format: 'binary', description: 'Audio file data' },
        context: {
          type: 'object',
          properties: {
            language: { type: 'string', example: 'en-US' },
            sampleRate: { type: 'number', example: 44100 }
          }
        }
      },
      required: ['audioData']
    }
  })
  async processVoiceCommand(
    @Body() body: { audioData: Buffer; context?: any },
    @Request() req
  ) {
    const context = {
      userId: req.user.id,
      userRole: req.user.role,
      ...body.context,
    };

    return this.aiService.processVoiceCommand(body.audioData, context);
  }

  @Get('appointment-suggestions/:patientId')
  @ApiOperation({ summary: 'Get AI-powered appointment suggestions' })
  @ApiResponse({ status: 200, description: 'Appointment suggestions generated successfully' })
  async suggestAppointments(
    @Param('patientId') patientId: string,
    @Query('reason') reason: string,
    @Request() req,
    @Query('preferredDate') preferredDate?: string,
    @Query('preferredTime') preferredTime?: string
  ) {
    // Check if user has access to this patient
    if (req.user.role === 'PATIENT' && req.user.patient?.id !== patientId) {
      throw new Error('Access denied');
    }

    return this.aiService.suggestAppointments(
      patientId,
      reason,
      preferredDate,
      preferredTime
    );
  }

  @Get('health-insights/:patientId')
  @ApiOperation({ summary: 'Get AI-generated health insights' })
  @ApiResponse({ status: 200, description: 'Health insights generated successfully' })
  async getHealthInsights(
    @Param('patientId') patientId: string,
    @Request() req
  ) {
    // Check if user has access to this patient
    if (req.user.role === 'PATIENT' && req.user.patient?.id !== patientId) {
      throw new Error('Access denied');
    }

    return this.aiService.generateHealthInsights(patientId);
  }

  @Post('emergency-detection')
  @ApiOperation({ summary: 'Detect emergency situations in messages' })
  @ApiResponse({ status: 200, description: 'Emergency detection completed' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'I have severe chest pain' }
      },
      required: ['message']
    }
  })
  async detectEmergency(@Body() body: { message: string }) {
    return this.aiService.detectEmergency(body.message);
  }

  @Post('conversation')
  @ApiOperation({ summary: 'Start a new conversation with context' })
  @ApiResponse({ status: 200, description: 'Conversation started successfully' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        initialMessage: { type: 'string', example: 'Hello, I need help with my health' },
        context: {
          type: 'object',
          properties: {
            patientId: { type: 'string' },
            includePatientData: { type: 'boolean', default: false }
          }
        }
      },
      required: ['initialMessage']
    }
  })
  async startConversation(
    @Body() body: { initialMessage: string; context?: any },
    @Request() req
  ) {
    let patientData = null;
    
    if (body.context?.patientId && body.context?.includePatientData) {
      // Fetch patient data for context
      const patient = await this.aiService['prisma'].patient.findUnique({
        where: { id: body.context.patientId },
        include: {
          observations: { take: 10, orderBy: { effectiveDateTime: 'desc' } },
          medications: { where: { status: 'active' } },
          carePlans: { where: { status: 'active' } },
        },
      });
      patientData = patient;
    }

    const context = {
      userId: req.user.id,
      userRole: req.user.role,
      patientData,
      ...body.context,
    };

    return this.aiService.generateResponse(body.initialMessage, context);
  }

  @Get('suggestions/:patientId')
  @ApiOperation({ summary: 'Get personalized health suggestions' })
  @ApiResponse({ status: 200, description: 'Health suggestions generated successfully' })
  async getHealthSuggestions(
    @Param('patientId') patientId: string,
    @Request() req,
    @Query('type') type?: 'medication' | 'lifestyle' | 'appointment' | 'general'
  ) {
    // Check if user has access to this patient
    if (req.user.role === 'PATIENT' && req.user.patient?.id !== patientId) {
      throw new Error('Access denied');
    }

    const insights = await this.aiService.generateHealthInsights(patientId);
    
    // Filter suggestions based on type
    let suggestions = insights.recommendations;
    if (type) {
      // In a real implementation, you would categorize suggestions by type
      suggestions = suggestions.filter(suggestion => {
        const lowerSuggestion = suggestion.toLowerCase();
        switch (type) {
          case 'medication':
            return lowerSuggestion.includes('medication') || lowerSuggestion.includes('prescription');
          case 'lifestyle':
            return lowerSuggestion.includes('exercise') || lowerSuggestion.includes('diet') || lowerSuggestion.includes('lifestyle');
          case 'appointment':
            return lowerSuggestion.includes('appointment') || lowerSuggestion.includes('doctor') || lowerSuggestion.includes('checkup');
          case 'general':
            return true;
          default:
            return true;
        }
      });
    }

    return {
      suggestions,
      insights: insights.insights,
      riskFactors: insights.riskFactors,
      type: type || 'general',
    };
  }
}