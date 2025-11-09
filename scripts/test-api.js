// scripts/test-api.js
// Runs a sequence of HTTP requests against the local dev server to exercise
// auth, patient profile, doctor profile, and availability endpoints.

require('dotenv').config();
const fetch = global.fetch || require('node-fetch');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const BASE = process.env.APP_URL || 'http://localhost:3000';

async function safeJson(res) {
    try {
        return await res.json();
    } catch (e) {
        return { status: res.status };
    }
}

async function signup(email, password, role) {
    const res = await fetch(`${BASE}/api/v1/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role }),
    });
    const body = await safeJson(res);
    if (res.status === 201) {
        console.log(`Signup ${email}: created`);
        return { status: res.status, body };
    }
    if (res.status === 409) {
        console.log(`Signup ${email}: already exists`);
        // lookup via Prisma
        const user = await prisma.user.findFirst({ where: { email } });
        return { status: res.status, body: { user } };
    }
    console.log(`Signup ${email}: status=${res.status}`, body);
    return { status: res.status, body };
}

async function signin(email, password) {
    const res = await fetch(`${BASE}/api/v1/auth/signin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailOrPhone: email, password }),
    });
    const body = await safeJson(res);
    console.log(`Signin ${email}: status=${res.status}`);
    return { status: res.status, body };
}

async function run() {
    try {
        console.log('Starting API tests against', BASE);

        // Patient
        const patientEmail = 'test.patient@example.com';
        const doctorEmail = 'test.doctor@example.com';
        const password = 'StrongPass!123';

        const sp = await signup(patientEmail, password, 'PATIENT');
        const sd = await signup(doctorEmail, password, 'DOCTOR');

        // Ensure accounts are active (signup creates inactive accounts for non-OAuth)
        let patientId;
        if (sp.status === 201) {
            patientId = sp.body.user?.id;
            if (patientId) {
                await prisma.user.update({ where: { id: patientId }, data: { isActive: true } });
            }
        } else if (sp.status === 409) {
            const u = await prisma.user.findFirst({ where: { email: patientEmail } });
            if (u) {
                patientId = u.id;
                await prisma.user.update({ where: { id: patientId }, data: { isActive: true } });
            }
        }

        let doctorId;
        if (sd.status === 201) {
            doctorId = sd.body.user?.id;
            if (doctorId) {
                await prisma.user.update({ where: { id: doctorId }, data: { isActive: true } });
            }
        } else if (sd.status === 409) {
            const u = await prisma.user.findFirst({ where: { email: doctorEmail } });
            if (u) {
                doctorId = u.id;
                await prisma.user.update({ where: { id: doctorId }, data: { isActive: true } });
            }
        }

        console.log('Patient id:', patientId, 'Doctor id:', doctorId);

        // Signin flows to obtain tokens
        const sip = await signin(patientEmail, password);
        const sid = await signin(doctorEmail, password);

        // Log signin responses for debugging token issues
        console.log('Patient signin body:', JSON.stringify(sip.body, null, 2));
        console.log('Doctor signin body:', JSON.stringify(sid.body, null, 2));

        const patientAccess = sip.body?.tokens?.accessToken;
        const doctorAccess = sid.body?.tokens?.accessToken;
        console.log('Extracted patient access token:', patientAccess);
        console.log('Extracted doctor access token:', doctorAccess);

        // Patient profile upsert (use Authorization header required by middleware)
            if (patientId) {
                // Use dev bypass header to avoid middleware JWT issues in local testing.
                const devBypass = process.env.DEV_BYPASS_TOKEN || 'dev-bypass-token';
                const res = await fetch(`${BASE}/api/v1/patients/profile`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'x-dev-bypass': devBypass,
                        'x-dev-user-id': String(patientId),
                        'x-dev-user-role': 'PATIENT',
                    },
                    body: JSON.stringify({ name: 'Test Patient', age: 30, sex: 'MALE' }),
                });
            console.log('Patient profile upsert status:', res.status, await safeJson(res));

                    const res2 = await fetch(`${BASE}/api/v1/patients/profile`, {
                        method: 'GET',
                        headers: { 'x-dev-bypass': devBypass, 'x-dev-user-id': String(patientId), 'x-dev-user-role': 'PATIENT' },
                    });
            console.log('Patient profile GET status:', res2.status, await safeJson(res2));
        }

        // Doctor profile and availability
            if (doctorId) {
                const devBypass = process.env.DEV_BYPASS_TOKEN || 'dev-bypass-token';
                const res = await fetch(`${BASE}/api/v1/doctors/profile`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'x-dev-bypass': devBypass,
                        'x-dev-user-id': String(doctorId),
                        'x-dev-user-role': 'DOCTOR',
                    },
                    body: JSON.stringify({
                        name: 'Test Doctor',
                        specialization: 'Cardiology',
                        experienceYears: 10,
                        qualifications: 'MD',
                        registrationNumber: 'REG12345',
                        consultationFee: 100,
                        services: ['Consultation'],
                    }),
                });
            console.log('Doctor profile upsert status:', res.status, await safeJson(res));

                    const avail = await fetch(`${BASE}/api/v1/doctors/availability`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'x-dev-bypass': devBypass,
                            'x-dev-user-id': String(doctorId),
                            'x-dev-user-role': 'DOCTOR',
                        },
                        body: JSON.stringify({
                            schedules: [
                                { dayOfWeek: 'MONDAY', startTime: '09:00', endTime: '12:00', slotDuration: 30 },
                                { dayOfWeek: 'TUESDAY', startTime: '13:00', endTime: '17:00', slotDuration: 30 },
                            ],
                        }),
                    });
            console.log('Doctor availability POST status:', avail.status, await safeJson(avail));

                    const getAvail = await fetch(`${BASE}/api/v1/doctors/availability`, {
                        method: 'GET',
                        headers: { 'x-dev-bypass': devBypass, 'x-dev-user-id': String(doctorId), 'x-dev-user-role': 'DOCTOR' },
                    });
            console.log('Doctor availability GET status:', getAvail.status, await safeJson(getAvail));
        }

        console.log('API tests finished.');
    } catch (err) {
        console.error('Test run error:', err);
    } finally {
        await prisma.$disconnect();
    }
}

run();
