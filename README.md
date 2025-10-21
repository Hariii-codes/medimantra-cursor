# MediMantra - Global Healthcare Platform

MediMantra is a comprehensive, enterprise-ready healthcare platform that integrates FHIR standards, blockchain technology, and AI to deliver secure, scalable, and accessible healthcare solutions globally.

## 🌟 Key Features

### Core Healthcare
- **FHIR-Compliant Medical Records**: Full CRUD operations for Patient, Observation, MedicationRequest, DiagnosticReport, CarePlan, Task, and Consent
- **Unified Patient Management**: Comprehensive patient profiles with medical history, insurance, and emergency contacts
- **Multi-Portal Architecture**: Dedicated interfaces for Patients, Doctors, Hospital Admins, Global Admins, and Insurers

### Security & Compliance
- **Blockchain-Anchored Consent**: Smart consent management with auditability and transparency
- **Zero-Knowledge Privacy**: Advanced privacy features for sensitive data
- **Enterprise Security**: TLS, HSTS, AES-256 encryption, and comprehensive audit logging
- **Regional Compliance**: HIPAA, GDPR, and Indian localization support

### AI & Automation
- **Gemini AI Assistant**: Intelligent chatbot and voice assistant for healthcare guidance
- **Predictive Analytics**: Disease risk scoring and anomaly detection
- **Smart Appointment Booking**: AI-powered optimal slot suggestions
- **Voice Commands**: Multilingual TTS/ASR support

### Multi-Channel Access
- **Web Application**: Responsive, accessible (WCAG 2.1 AA) interface with dark/light mode
- **WhatsApp Integration**: Book, reschedule, and cancel appointments via WhatsApp
- **AI Voice Calls**: Automated appointment booking through phone calls
- **PWA Support**: Offline-capable mobile experience

### Gamification & Engagement
- **HealthQuest**: Gamified patient engagement with missions, XP, badges, and leaderboards
- **Achievement System**: Blockchain-anchored achievement tracking
- **Progress Visualization**: Interactive charts and health trend analysis

### Global Accessibility
- **Offline Clinic Nodes**: Dockerized solutions for rural/low-connectivity regions
- **Delta Sync**: Conflict detection and resolution for offline data
- **Multilingual Support**: Global healthcare delivery
- **Research Tools**: Population health analytics and clinical trial eligibility

## 🏗️ Architecture

### Tech Stack
- **Frontend**: Next.js 14, TypeScript, TailwindCSS, Framer Motion
- **Backend**: NestJS, TypeScript, REST API, GraphQL (optional)
- **Database**: PostgreSQL with Row-Level Security, MongoDB for metadata
- **Blockchain**: Ethereum (Hardhat + ethers.js), Smart contracts for consent/achievements
- **Storage**: AWS S3-compatible storage with SHA256 hashing
- **AI**: Gemini AI, OpenAI integration
- **Messaging**: Kafka/Redis Streams for event-driven architecture
- **Monitoring**: Sentry, Prometheus + Grafana
- **CI/CD**: GitHub Actions with comprehensive testing

### Project Structure
```
medimantra/
├── apps/
│   ├── web-frontend/          # Patient/Doctor/Admin UIs
│   ├── clinic-node/           # Offline clinic node
│   └── admin-portal/          # Global Admin UI
├── packages/
│   ├── api/                   # NestJS API server
│   ├── fhir-adapter/          # DB ↔ FHIR mapping
│   ├── db/                    # Prisma schema & migrations
│   ├── auth/                  # Authentication utilities
│   └── smart-contracts/       # Solidity contracts
├── infra/
│   ├── k8s/                   # Kubernetes manifests
│   └── docker-compose.yml     # Local development
└── .github/workflows/         # CI/CD pipelines
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- pnpm 8+
- Docker & Docker Compose
- PostgreSQL 15+
- Redis 7+

### Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/medimantra/medimantra.git
   cd medimantra
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

4. **Start the development environment**
   ```bash
   # Start all services with Docker Compose
   pnpm docker:up
   
   # Or start individual services
   pnpm dev
   ```

5. **Initialize the database**
   ```bash
   pnpm db:generate
   pnpm db:push
   pnpm db:seed
   ```

6. **Deploy smart contracts**
   ```bash
   pnpm contracts:compile
   pnpm contracts:deploy
   ```

### Access Points
- **Frontend**: http://localhost:3000
- **API**: http://localhost:3001
- **API Docs**: http://localhost:3001/api/docs
- **FHIR Server**: http://localhost:8080/fhir
- **Grafana**: http://localhost:3001 (admin/admin)
- **Prometheus**: http://localhost:9090

## 🔐 Authentication

### Demo Credentials
- **Patient**: patient@medimantra.com / password123
- **Doctor**: doctor@medimantra.com / password123
- **Admin**: admin@medimantra.com / password123

### User Roles
- **PATIENT**: Access to personal health records, appointments, HealthQuest
- **DOCTOR**: Patient management, medical records, appointment scheduling
- **HOSPITAL_ADMIN**: Hospital management, staff oversight, analytics
- **GLOBAL_ADMIN**: System-wide administration, user management
- **INSURER**: Insurance management, claims processing, fraud detection
- **SYSTEM_ADMIN**: Technical administration, system monitoring

## 📊 API Documentation

The API is fully documented with Swagger/OpenAPI at `/api/docs`. Key endpoints include:

### Authentication
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/login` - User login
- `GET /api/v1/auth/me` - Get current user

### Patients
- `GET /api/v1/patients` - List patients (admin/doctor only)
- `GET /api/v1/patients/:id` - Get patient details
- `GET /api/v1/patients/:id/summary` - Medical summary
- `GET /api/v1/patients/:id/fhir-bundle` - FHIR bundle export

### Appointments
- `POST /api/v1/appointments` - Create appointment
- `GET /api/v1/appointments` - List appointments
- `PATCH /api/v1/appointments/:id` - Update appointment

### Medical Records
- `POST /api/v1/medical-records` - Create medical record
- `GET /api/v1/medical-records` - List medical records

### HealthQuest
- `POST /api/v1/health-quest` - Create quest
- `GET /api/v1/health-quest` - List quests
- `PATCH /api/v1/health-quest/:id` - Complete quest

## 🔗 Smart Contracts

### ConsentAnchor
- Anchors consent data to blockchain
- Manages consent lifecycle (grant, revoke, verify)
- Provides audit trail for compliance

### AchievementAnchor
- Tracks HealthQuest achievements
- Manages patient statistics and leaderboards
- Verifies achievement completion

## 🧪 Testing

```bash
# Run all tests
pnpm test

# Run specific test suites
pnpm test:unit          # Unit tests
pnpm test:integration   # Integration tests
pnpm test:e2e          # End-to-end tests
pnpm test:performance  # Performance tests
pnpm test:security     # Security tests
```

## 🚀 Deployment

### Docker Deployment
```bash
# Build and start all services
docker-compose up --build

# Production deployment
docker-compose -f docker-compose.prod.yml up -d
```

### Kubernetes Deployment
```bash
# Apply Kubernetes manifests
kubectl apply -f infra/k8s/

# Check deployment status
kubectl get pods -n medimantra
```

## 📈 Monitoring & Observability

- **Application Metrics**: Prometheus + Grafana dashboards
- **Error Tracking**: Sentry integration
- **Logging**: Structured logging with audit trails
- **Health Checks**: Comprehensive health monitoring
- **Performance**: Real-time performance metrics

## 🔒 Security Features

- **Authentication**: JWT with refresh tokens
- **Authorization**: Role-based access control (RBAC)
- **Encryption**: AES-256 at rest, TLS in transit
- **Audit Logging**: Immutable audit trails
- **Rate Limiting**: API rate limiting and throttling
- **CORS**: Configurable cross-origin resource sharing
- **CSP**: Content Security Policy headers

## 🌍 Global Features

- **Multilingual**: Support for multiple languages
- **Offline Support**: PWA with offline capabilities
- **Rural Connectivity**: Offline clinic nodes with sync
- **Regional Compliance**: HIPAA, GDPR, Indian regulations
- **Timezone Support**: Global timezone handling

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: [docs.medimantra.com](https://docs.medimantra.com)
- **Issues**: [GitHub Issues](https://github.com/medimantra/medimantra/issues)
- **Discord**: [MediMantra Community](https://discord.gg/medimantra)
- **Email**: support@medimantra.com

## 🙏 Acknowledgments

- FHIR community for healthcare standards
- OpenZeppelin for smart contract libraries
- Next.js and React teams for the frontend framework
- NestJS team for the backend framework
- All contributors and healthcare professionals who make this possible

---

**Built with ❤️ for global healthcare**
