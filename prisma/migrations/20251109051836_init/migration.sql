-- CreateTable
CREATE TABLE "User" (
    "user_id" SERIAL NOT NULL,
    "mobile_number" TEXT,
    "name" TEXT,
    "email" TEXT,
    "password_hash" TEXT,
    "role" TEXT,
    "created_at" TIMESTAMP(3),
    "updated_at" TIMESTAMP(3),
    "is_active" BOOLEAN,

    CONSTRAINT "User_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "Patient" (
    "patient_id" SERIAL NOT NULL,
    "user_id" INTEGER,
    "name" TEXT,
    "age" INTEGER,
    "sex" TEXT,
    "weight" DOUBLE PRECISION,
    "blood_group" TEXT,
    "medical_history" TEXT,
    "created_at" TIMESTAMP(3),
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "Patient_pkey" PRIMARY KEY ("patient_id")
);

-- CreateTable
CREATE TABLE "FamilyMember" (
    "family_member_id" SERIAL NOT NULL,
    "user_id" INTEGER,
    "name" TEXT,
    "age" INTEGER,
    "sex" TEXT,
    "relationship" TEXT,
    "created_at" TIMESTAMP(3),

    CONSTRAINT "FamilyMember_pkey" PRIMARY KEY ("family_member_id")
);

-- CreateTable
CREATE TABLE "Doctor" (
    "doctor_id" SERIAL NOT NULL,
    "user_id" INTEGER,
    "name" TEXT,
    "specialization" TEXT,
    "experience_years" INTEGER,
    "qualifications" TEXT,
    "accolades" TEXT,
    "registration_number" TEXT,
    "consultation_fee" DOUBLE PRECISION,
    "rating" DOUBLE PRECISION,
    "total_reviews" INTEGER,
    "is_verified" BOOLEAN,
    "created_at" TIMESTAMP(3),
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "Doctor_pkey" PRIMARY KEY ("doctor_id")
);

-- CreateTable
CREATE TABLE "DoctorServices" (
    "service_id" SERIAL NOT NULL,
    "doctor_id" INTEGER,
    "service_name" TEXT,
    "description" TEXT,
    "created_at" TIMESTAMP(3),

    CONSTRAINT "DoctorServices_pkey" PRIMARY KEY ("service_id")
);

-- CreateTable
CREATE TABLE "DoctorAvailability" (
    "availability_id" SERIAL NOT NULL,
    "doctor_id" INTEGER,
    "day_of_week" TEXT,
    "start_time" TEXT,
    "end_time" TEXT,
    "slot_duration" INTEGER,
    "is_active" BOOLEAN,
    "created_at" TIMESTAMP(3),
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "DoctorAvailability_pkey" PRIMARY KEY ("availability_id")
);

-- CreateTable
CREATE TABLE "Appointment" (
    "appointment_id" SERIAL NOT NULL,
    "patient_id" INTEGER,
    "doctor_id" INTEGER,
    "family_member_id" INTEGER,
    "appointment_date" TIMESTAMP(3),
    "appointment_time" TEXT,
    "token_number" INTEGER,
    "consulting_type" TEXT,
    "status" TEXT,
    "booked_via" TEXT,
    "ivr_app_id" TEXT,
    "is_added_to_calendar" BOOLEAN,
    "created_at" TIMESTAMP(3),
    "updated_at" TIMESTAMP(3),
    "cancelled_at" TIMESTAMP(3),
    "rescheduled_at" TIMESTAMP(3),

    CONSTRAINT "Appointment_pkey" PRIMARY KEY ("appointment_id")
);

-- CreateTable
CREATE TABLE "PatientDetails" (
    "patient_detail_id" SERIAL NOT NULL,
    "appointment_id" INTEGER,
    "name" TEXT,
    "age" INTEGER,
    "sex" TEXT,
    "weight" DOUBLE PRECISION,
    "complaint" TEXT,
    "visit_type" TEXT,
    "has_report" BOOLEAN,
    "created_at" TIMESTAMP(3),
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "PatientDetails_pkey" PRIMARY KEY ("patient_detail_id")
);

-- CreateTable
CREATE TABLE "Payment" (
    "payment_id" SERIAL NOT NULL,
    "appointment_id" INTEGER,
    "user_id" INTEGER,
    "amount" DOUBLE PRECISION,
    "payment_method" TEXT,
    "payment_status" TEXT,
    "transaction_id" TEXT,
    "payment_date" TIMESTAMP(3),
    "refund_date" TIMESTAMP(3),
    "refund_reason" TEXT,
    "created_at" TIMESTAMP(3),
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("payment_id")
);

-- CreateTable
CREATE TABLE "Feedback" (
    "feedback_id" SERIAL NOT NULL,
    "appointment_id" INTEGER,
    "user_id" INTEGER,
    "doctor_id" INTEGER,
    "consulting_rating" INTEGER,
    "consulting_feedback_text" TEXT,
    "hospital_clinic_rating" INTEGER,
    "hospital_clinic_feedback_text" TEXT,
    "waiting_time_rating" INTEGER,
    "created_at" TIMESTAMP(3),

    CONSTRAINT "Feedback_pkey" PRIMARY KEY ("feedback_id")
);

-- CreateTable
CREATE TABLE "AppointmentReminder" (
    "reminder_id" SERIAL NOT NULL,
    "appointment_id" INTEGER,
    "user_id" INTEGER,
    "reminder_type" TEXT,
    "reminder_message" TEXT,
    "sent_at" TIMESTAMP(3),
    "is_sent" BOOLEAN,
    "created_at" TIMESTAMP(3),

    CONSTRAINT "AppointmentReminder_pkey" PRIMARY KEY ("reminder_id")
);

-- CreateTable
CREATE TABLE "AppointmentReschedule" (
    "reschedule_id" SERIAL NOT NULL,
    "appointment_id" INTEGER,
    "old_date" TIMESTAMP(3),
    "old_time" TEXT,
    "new_date" TIMESTAMP(3),
    "new_time" TEXT,
    "reschedule_reason" TEXT,
    "rescheduled_by" TEXT,
    "created_at" TIMESTAMP(3),

    CONSTRAINT "AppointmentReschedule_pkey" PRIMARY KEY ("reschedule_id")
);

-- CreateTable
CREATE TABLE "LiveTracking" (
    "tracking_id" SERIAL NOT NULL,
    "appointment_id" INTEGER,
    "current_patient_count" INTEGER,
    "expected_consulting_time" TEXT,
    "queue_position" INTEGER,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "LiveTracking_pkey" PRIMARY KEY ("tracking_id")
);

-- CreateTable
CREATE TABLE "PatientChat" (
    "chat_id" SERIAL NOT NULL,
    "appointment_id" INTEGER,
    "patient_id" INTEGER,
    "doctor_id" INTEGER,
    "message_text" TEXT,
    "sender_type" TEXT,
    "sent_at" TIMESTAMP(3),
    "is_read" BOOLEAN,

    CONSTRAINT "PatientChat_pkey" PRIMARY KEY ("chat_id")
);

-- CreateTable
CREATE TABLE "PatientReengagement" (
    "reengagement_id" SERIAL NOT NULL,
    "appointment_id" INTEGER,
    "user_id" INTEGER,
    "family_member_id" INTEGER,
    "feedback_status" TEXT,
    "follow_up_message" TEXT,
    "doctor_response" TEXT,
    "created_at" TIMESTAMP(3),
    "responded_at" TIMESTAMP(3),

    CONSTRAINT "PatientReengagement_pkey" PRIMARY KEY ("reengagement_id")
);

-- CreateTable
CREATE TABLE "SupportTicket" (
    "ticket_id" SERIAL NOT NULL,
    "user_id" INTEGER,
    "subject" TEXT,
    "description" TEXT,
    "status" TEXT,
    "priority" TEXT,
    "created_at" TIMESTAMP(3),
    "resolved_at" TIMESTAMP(3),
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "SupportTicket_pkey" PRIMARY KEY ("ticket_id")
);

-- CreateTable
CREATE TABLE "SupportMessage" (
    "message_id" SERIAL NOT NULL,
    "ticket_id" INTEGER,
    "sender_type" TEXT,
    "message_text" TEXT,
    "attachment_url" TEXT,
    "sent_at" TIMESTAMP(3),

    CONSTRAINT "SupportMessage_pkey" PRIMARY KEY ("message_id")
);

-- CreateTable
CREATE TABLE "CopatientCollaboration" (
    "collaboration_id" SERIAL NOT NULL,
    "user_id" INTEGER,
    "doctor_id" INTEGER,
    "group_name" TEXT,
    "join_status" TEXT,
    "created_at" TIMESTAMP(3),

    CONSTRAINT "CopatientCollaboration_pkey" PRIMARY KEY ("collaboration_id")
);

-- CreateTable
CREATE TABLE "GoogleReview" (
    "review_id" SERIAL NOT NULL,
    "user_id" INTEGER,
    "doctor_id" INTEGER,
    "appointment_id" INTEGER,
    "review_requested_at" TIMESTAMP(3),
    "review_status" TEXT,
    "google_business_page_url" TEXT,

    CONSTRAINT "GoogleReview_pkey" PRIMARY KEY ("review_id")
);

-- CreateTable
CREATE TABLE "MedicalRecord" (
    "record_id" SERIAL NOT NULL,
    "patient_id" INTEGER,
    "appointment_id" INTEGER,
    "record_type" TEXT,
    "file_url" TEXT,
    "description" TEXT,
    "uploaded_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3),

    CONSTRAINT "MedicalRecord_pkey" PRIMARY KEY ("record_id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "notification_id" SERIAL NOT NULL,
    "user_id" INTEGER,
    "notification_type" TEXT,
    "title" TEXT,
    "message" TEXT,
    "is_read" BOOLEAN,
    "sent_at" TIMESTAMP(3),
    "read_at" TIMESTAMP(3),

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("notification_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_mobile_number_key" ON "User"("mobile_number");

-- AddForeignKey
ALTER TABLE "Patient" ADD CONSTRAINT "Patient_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FamilyMember" ADD CONSTRAINT "FamilyMember_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Doctor" ADD CONSTRAINT "Doctor_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DoctorServices" ADD CONSTRAINT "DoctorServices_doctor_id_fkey" FOREIGN KEY ("doctor_id") REFERENCES "Doctor"("doctor_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DoctorAvailability" ADD CONSTRAINT "DoctorAvailability_doctor_id_fkey" FOREIGN KEY ("doctor_id") REFERENCES "Doctor"("doctor_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Appointment" ADD CONSTRAINT "Appointment_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "Patient"("patient_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Appointment" ADD CONSTRAINT "Appointment_doctor_id_fkey" FOREIGN KEY ("doctor_id") REFERENCES "Doctor"("doctor_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Appointment" ADD CONSTRAINT "Appointment_family_member_id_fkey" FOREIGN KEY ("family_member_id") REFERENCES "FamilyMember"("family_member_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PatientDetails" ADD CONSTRAINT "PatientDetails_appointment_id_fkey" FOREIGN KEY ("appointment_id") REFERENCES "Appointment"("appointment_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_appointment_id_fkey" FOREIGN KEY ("appointment_id") REFERENCES "Appointment"("appointment_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Feedback" ADD CONSTRAINT "Feedback_appointment_id_fkey" FOREIGN KEY ("appointment_id") REFERENCES "Appointment"("appointment_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Feedback" ADD CONSTRAINT "Feedback_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Feedback" ADD CONSTRAINT "Feedback_doctor_id_fkey" FOREIGN KEY ("doctor_id") REFERENCES "Doctor"("doctor_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AppointmentReminder" ADD CONSTRAINT "AppointmentReminder_appointment_id_fkey" FOREIGN KEY ("appointment_id") REFERENCES "Appointment"("appointment_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AppointmentReminder" ADD CONSTRAINT "AppointmentReminder_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AppointmentReschedule" ADD CONSTRAINT "AppointmentReschedule_appointment_id_fkey" FOREIGN KEY ("appointment_id") REFERENCES "Appointment"("appointment_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LiveTracking" ADD CONSTRAINT "LiveTracking_appointment_id_fkey" FOREIGN KEY ("appointment_id") REFERENCES "Appointment"("appointment_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PatientChat" ADD CONSTRAINT "PatientChat_appointment_id_fkey" FOREIGN KEY ("appointment_id") REFERENCES "Appointment"("appointment_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PatientChat" ADD CONSTRAINT "PatientChat_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "Patient"("patient_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PatientChat" ADD CONSTRAINT "PatientChat_doctor_id_fkey" FOREIGN KEY ("doctor_id") REFERENCES "Doctor"("doctor_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PatientReengagement" ADD CONSTRAINT "PatientReengagement_appointment_id_fkey" FOREIGN KEY ("appointment_id") REFERENCES "Appointment"("appointment_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PatientReengagement" ADD CONSTRAINT "PatientReengagement_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PatientReengagement" ADD CONSTRAINT "PatientReengagement_family_member_id_fkey" FOREIGN KEY ("family_member_id") REFERENCES "FamilyMember"("family_member_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupportTicket" ADD CONSTRAINT "SupportTicket_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupportMessage" ADD CONSTRAINT "SupportMessage_ticket_id_fkey" FOREIGN KEY ("ticket_id") REFERENCES "SupportTicket"("ticket_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CopatientCollaboration" ADD CONSTRAINT "CopatientCollaboration_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CopatientCollaboration" ADD CONSTRAINT "CopatientCollaboration_doctor_id_fkey" FOREIGN KEY ("doctor_id") REFERENCES "Doctor"("doctor_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GoogleReview" ADD CONSTRAINT "GoogleReview_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GoogleReview" ADD CONSTRAINT "GoogleReview_doctor_id_fkey" FOREIGN KEY ("doctor_id") REFERENCES "Doctor"("doctor_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GoogleReview" ADD CONSTRAINT "GoogleReview_appointment_id_fkey" FOREIGN KEY ("appointment_id") REFERENCES "Appointment"("appointment_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MedicalRecord" ADD CONSTRAINT "MedicalRecord_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "Patient"("patient_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MedicalRecord" ADD CONSTRAINT "MedicalRecord_appointment_id_fkey" FOREIGN KEY ("appointment_id") REFERENCES "Appointment"("appointment_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;
