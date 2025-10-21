import { PrismaClient, UserRole, Gender, TaskStatus, AppointmentStatus, AdminLevel } from '@prisma/client';
import bcrypt from 'bcryptjs';
const prisma = new PrismaClient();
async function main() {
    console.log('🌱 Starting database seed...');
    // Create users
    const hashedPassword = await bcrypt.hash('password123', 12);
    // Create a patient user
    const patientUser = await prisma.user.upsert({
        where: { email: 'patient@medimantra.com' },
        update: {},
        create: {
            email: 'patient@medimantra.com',
            password: hashedPassword,
            firstName: 'John',
            lastName: 'Doe',
            phone: '+1234567890',
            role: UserRole.PATIENT,
        },
    });
    // Create a doctor user
    const doctorUser = await prisma.user.upsert({
        where: { email: 'doctor@medimantra.com' },
        update: {},
        create: {
            email: 'doctor@medimantra.com',
            password: hashedPassword,
            firstName: 'Dr. Jane',
            lastName: 'Smith',
            phone: '+1234567891',
            role: UserRole.DOCTOR,
        },
    });
    // Create an admin user
    const adminUser = await prisma.user.upsert({
        where: { email: 'admin@medimantra.com' },
        update: {},
        create: {
            email: 'admin@medimantra.com',
            password: hashedPassword,
            firstName: 'Admin',
            lastName: 'User',
            phone: '+1234567892',
            role: UserRole.GLOBAL_ADMIN,
        },
    });
    // Create hospital
    const hospital = await prisma.hospital.upsert({
        where: { id: 'hospital-1' },
        update: {},
        create: {
            id: 'hospital-1',
            name: 'MediMantra General Hospital',
            address: {
                line: ['123 Healthcare St'],
                city: 'Medical City',
                state: 'MC',
                postalCode: '12345',
                country: 'US',
            },
            phone: '+1234567893',
            email: 'info@medimantra-hospital.com',
        },
    });
    // Create doctor profile
    const doctor = await prisma.doctor.upsert({
        where: { doctorId: 'doctor-1' },
        update: {},
        create: {
            userId: doctorUser.id,
            doctorId: 'doctor-1',
            licenseNumber: 'MD123456',
            specialization: 'Internal Medicine',
            hospitalId: hospital.id,
        },
    });
    // Create patient profile
    const patient = await prisma.patient.upsert({
        where: { patientId: 'patient-1' },
        update: {},
        create: {
            userId: patientUser.id,
            patientId: 'patient-1',
            dateOfBirth: new Date('1990-01-01'),
            gender: Gender.MALE,
            address: {
                line: ['456 Patient Ave'],
                city: 'Health City',
                state: 'HC',
                postalCode: '54321',
                country: 'US',
            },
            emergencyContact: {
                name: 'Emergency Contact',
                relationship: 'Spouse',
                phone: '+1234567894',
            },
        },
    });
    // Create insurance plan
    const insurance = await prisma.insurance.upsert({
        where: { id: 'insurance-1' },
        update: {},
        create: {
            id: 'insurance-1',
            name: 'MediMantra Health Plan',
            planType: 'Premium',
            coverage: {
                deductible: 1000,
                copay: 25,
                coveragePercentage: 80,
                maxOutOfPocket: 5000,
            },
        },
    });
    // Update patient with insurance
    await prisma.patient.update({
        where: { id: patient.id },
        data: { insuranceId: insurance.id },
    });
    // Create care plan
    const carePlan = await prisma.carePlan.create({
        data: {
            patientId: patient.id,
            doctorId: doctor.id,
            fhirId: 'careplan-1',
            title: 'Diabetes Management Plan',
            description: 'Comprehensive diabetes care and monitoring',
            status: 'active',
            startDate: new Date(),
            endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days from now
        },
    });
    // Create tasks for the care plan
    const tasks = [
        {
            carePlanId: carePlan.id,
            patientId: patient.id,
            fhirId: 'task-1',
            title: 'Check blood glucose daily',
            description: 'Monitor blood sugar levels every morning',
            status: TaskStatus.PENDING,
            priority: 'high',
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        },
        {
            carePlanId: carePlan.id,
            patientId: patient.id,
            fhirId: 'task-2',
            title: 'Take medication as prescribed',
            description: 'Take metformin 500mg twice daily',
            status: TaskStatus.PENDING,
            priority: 'high',
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
        {
            carePlanId: carePlan.id,
            patientId: patient.id,
            fhirId: 'task-3',
            title: 'Exercise for 30 minutes',
            description: 'Engage in moderate physical activity',
            status: TaskStatus.PENDING,
            priority: 'medium',
            dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
        },
    ];
    for (const task of tasks) {
        await prisma.task.create({ data: task });
    }
    // Create HealthQuest missions
    const healthQuests = [
        {
            patientId: patient.id,
            questType: 'daily',
            title: 'Morning Blood Sugar Check',
            description: 'Check your blood glucose level every morning',
            points: 10,
        },
        {
            patientId: patient.id,
            questType: 'daily',
            title: 'Take Your Medication',
            description: 'Take your prescribed diabetes medication',
            points: 15,
        },
        {
            patientId: patient.id,
            questType: 'weekly',
            title: 'Exercise 3 Times This Week',
            description: 'Complete at least 3 exercise sessions',
            points: 50,
        },
        {
            patientId: patient.id,
            questType: 'monthly',
            title: 'Doctor Visit',
            description: 'Schedule and attend your monthly checkup',
            points: 100,
        },
    ];
    for (const quest of healthQuests) {
        await prisma.healthQuest.create({ data: quest });
    }
    // Create sample observations
    const observations = [
        {
            patientId: patient.id,
            fhirId: 'obs-1',
            category: 'vital-signs',
            code: '33747-0', // Blood glucose
            value: {
                value: 120,
                unit: 'mg/dL',
                system: 'http://unitsofmeasure.org',
                code: 'mg/dL',
            },
            effectiveDateTime: new Date(),
        },
        {
            patientId: patient.id,
            fhirId: 'obs-2',
            category: 'vital-signs',
            code: '8302-2', // Height
            value: {
                value: 175,
                unit: 'cm',
                system: 'http://unitsofmeasure.org',
                code: 'cm',
            },
            effectiveDateTime: new Date(),
        },
        {
            patientId: patient.id,
            fhirId: 'obs-3',
            category: 'vital-signs',
            code: '29463-7', // Weight
            value: {
                value: 80,
                unit: 'kg',
                system: 'http://unitsofmeasure.org',
                code: 'kg',
            },
            effectiveDateTime: new Date(),
        },
    ];
    for (const observation of observations) {
        await prisma.observation.create({ data: observation });
    }
    // Create sample appointment
    await prisma.appointment.create({
        data: {
            patientId: patient.id,
            doctorId: doctor.id,
            hospitalId: hospital.id,
            fhirId: 'appointment-1',
            startTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
            endTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000 + 30 * 60 * 1000), // 30 minutes later
            status: AppointmentStatus.SCHEDULED,
            reason: 'Follow-up diabetes consultation',
            notes: 'Patient needs to bring recent lab results',
        },
    });
    // Create consent
    await prisma.consent.create({
        data: {
            patientId: patient.id,
            purpose: 'treatment',
            granted: true,
            grantedAt: new Date(),
            expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
        },
    });
    // Create admin profile
    await prisma.admin.create({
        data: {
            userId: adminUser.id,
            level: AdminLevel.GLOBAL,
        },
    });
    console.log('✅ Database seeded successfully!');
    console.log('👤 Patient user: patient@medimantra.com');
    console.log('👨‍⚕️ Doctor user: doctor@medimantra.com');
    console.log('👨‍💼 Admin user: admin@medimantra.com');
    console.log('🔑 Password for all users: password123');
}
main()
    .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map