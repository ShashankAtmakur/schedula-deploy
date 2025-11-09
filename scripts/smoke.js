// Simple smoke test using Prisma Client to verify DB connectivity and tables
const { PrismaClient } = require('@prisma/client');

(async () => {
  // load dotenv using dynamic import instead of require()
  await import('dotenv/config');

  const prisma = new PrismaClient();

  try {
        console.log('Running Prisma smoke test...');

        const userCount = await prisma.user.count();
        const doctorCount = await prisma.doctor.count();
        const patientCount = await prisma.patient.count();
        const appointmentCount = await prisma.appointment.count();

        console.log('Counts:');
        console.log('  users:', userCount);
        console.log('  doctors:', doctorCount);
        console.log('  patients:', patientCount);
        console.log('  appointments:', appointmentCount);

        console.log('Prisma smoke test completed successfully.');
    } catch (err) {
        console.error('Prisma smoke test failed:', err);
        process.exitCode = 2;
    } finally {
        await prisma.$disconnect();
    }
})();
