/*
  Backup of the existing SQL DDL that was previously stored in prisma/schema.prisma.
  This file contains raw CREATE TABLE / ALTER TABLE statements and is kept as a
  reference in case you need to restore or review the original SQL.

  Do not remove this file unless you're sure you no longer need the original DDL.
*/

CREATE TABLE "User" (
  "user_id" integer PRIMARY KEY,
  "mobile_number" varchar UNIQUE,
  "name" varchar,
  "email" varchar,
  "password_hash" varchar,
  "role" varchar,
  "created_at" timestamp,
  "updated_at" timestamp,
  "is_active" boolean
);

CREATE TABLE "Patient" (
  "patient_id" integer PRIMARY KEY,
  "user_id" integer,
  "name" varchar,
  "age" integer,
  "sex" varchar,
  "weight" float,
  "blood_group" varchar,
  "medical_history" text,
  "created_at" timestamp,
  "updated_at" timestamp
);

CREATE TABLE "FamilyMember" (
  "family_member_id" integer PRIMARY KEY,
  "user_id" integer,
  "name" varchar,
  "age" integer,
  "sex" varchar,
  "relationship" varchar,
  "created_at" timestamp
);

CREATE TABLE "Doctor" (
  "doctor_id" integer PRIMARY KEY,
  "user_id" integer,
  "name" varchar,
  "specialization" varchar,
  "experience_years" integer,
  "qualifications" text,
  "accolades" text,
  "registration_number" varchar,
  "consultation_fee" float,
  "rating" float,
  "total_reviews" integer,
  "is_verified" boolean,
  "created_at" timestamp,
  "updated_at" timestamp
);

CREATE TABLE "DoctorServices" (
  "service_id" integer PRIMARY KEY,
  "doctor_id" integer,
  "service_name" varchar,
  "description" text,
  "created_at" timestamp
);

CREATE TABLE "DoctorAvailability" (
  "availability_id" integer PRIMARY KEY,
  "doctor_id" integer,
  "day_of_week" varchar,
  "start_time" time,
  "end_time" time,
  "slot_duration" integer,
  "is_active" boolean,
  "created_at" timestamp,
  "updated_at" timestamp
);

CREATE TABLE "Appointment" (
  "appointment_id" integer PRIMARY KEY,
  "patient_id" integer,
  "doctor_id" integer,
  "family_member_id" integer,
  "appointment_date" date,
  "appointment_time" time,
  "token_number" integer,
  "consulting_type" varchar,
  "status" varchar,
  "booked_via" varchar,
  "ivr_app_id" varchar,
  "is_added_to_calendar" boolean,
  "created_at" timestamp,
  "updated_at" timestamp,
  "cancelled_at" timestamp,
  "rescheduled_at" timestamp
);

CREATE TABLE "PatientDetails" (
  "patient_detail_id" integer PRIMARY KEY,
  "appointment_id" integer,
  "name" varchar,
  "age" integer,
  "sex" varchar,
  "weight" float,
  "complaint" text,
  "visit_type" varchar,
  "has_report" boolean,
  "created_at" timestamp,
  "updated_at" timestamp
);

CREATE TABLE "Payment" (
  "payment_id" integer PRIMARY KEY,
  "appointment_id" integer,
  "user_id" integer,
  "amount" float,
  "payment_method" varchar,
  "payment_status" varchar,
  "transaction_id" varchar,
  "payment_date" timestamp,
  "refund_date" timestamp,
  "refund_reason" varchar,
  "created_at" timestamp,
  "updated_at" timestamp
);

CREATE TABLE "Feedback" (
  "feedback_id" integer PRIMARY KEY,
  "appointment_id" integer,
  "user_id" integer,
  "doctor_id" integer,
  "consulting_rating" integer,
  "consulting_feedback_text" text,
  "hospital_clinic_rating" integer,
  "hospital_clinic_feedback_text" text,
  "waiting_time_rating" integer,
  "created_at" timestamp
);

CREATE TABLE "AppointmentReminder" (
  "reminder_id" integer PRIMARY KEY,
  "appointment_id" integer,
  "user_id" integer,
  "reminder_type" varchar,
  "reminder_message" text,
  "sent_at" timestamp,
  "is_sent" boolean,
  "created_at" timestamp
);

CREATE TABLE "AppointmentReschedule" (
  "reschedule_id" integer PRIMARY KEY,
  "appointment_id" integer,
  "old_date" date,
  "old_time" time,
  "new_date" date,
  "new_time" time,
  "reschedule_reason" varchar,
  "rescheduled_by" varchar,
  "created_at" timestamp
);

CREATE TABLE "LiveTracking" (
  "tracking_id" integer PRIMARY KEY,
  "appointment_id" integer,
  "current_patient_count" integer,
  "expected_consulting_time" time,
  "queue_position" integer,
  "updated_at" timestamp
);

CREATE TABLE "PatientChat" (
  "chat_id" integer PRIMARY KEY,
  "appointment_id" integer,
  "patient_id" integer,
  "doctor_id" integer,
  "message_text" text,
  "sender_type" varchar,
  "sent_at" timestamp,
  "is_read" boolean
);

CREATE TABLE "PatientReengagement" (
  "reengagement_id" integer PRIMARY KEY,
  "appointment_id" integer,
  "user_id" integer,
  "family_member_id" integer,
  "feedback_status" varchar,
  "follow_up_message" text,
  "doctor_response" text,
  "created_at" timestamp,
  "responded_at" timestamp
);

CREATE TABLE "SupportTicket" (
  "ticket_id" integer PRIMARY KEY,
  "user_id" integer,
  "subject" varchar,
  "description" text,
  "status" varchar,
  "priority" varchar,
  "created_at" timestamp,
  "resolved_at" timestamp,
  "updated_at" timestamp
);

CREATE TABLE "SupportMessage" (
  "message_id" integer PRIMARY KEY,
  "ticket_id" integer,
  "sender_type" varchar,
  "message_text" text,
  "attachment_url" varchar,
  "sent_at" timestamp
);

CREATE TABLE "CopatientCollaboration" (
  "collaboration_id" integer PRIMARY KEY,
  "user_id" integer,
  "doctor_id" integer,
  "group_name" varchar,
  "join_status" varchar,
  "created_at" timestamp
);

CREATE TABLE "GoogleReview" (
  "review_id" integer PRIMARY KEY,
  "user_id" integer,
  "doctor_id" integer,
  "appointment_id" integer,
  "review_requested_at" timestamp,
  "review_status" varchar,
  "google_business_page_url" varchar
);

CREATE TABLE "MedicalRecord" (
  "record_id" integer PRIMARY KEY,
  "patient_id" integer,
  "appointment_id" integer,
  "record_type" varchar,
  "file_url" varchar,
  "description" text,
  "uploaded_at" timestamp,
  "created_at" timestamp
);

CREATE TABLE "Notification" (
  "notification_id" integer PRIMARY KEY,
  "user_id" integer,
  "notification_type" varchar,
  "title" varchar,
  "message" text,
  "is_read" boolean,
  "sent_at" timestamp,
  "read_at" timestamp
);

ALTER TABLE "Patient" ADD FOREIGN KEY ("user_id") REFERENCES "User" ("user_id");

ALTER TABLE "FamilyMember" ADD FOREIGN KEY ("user_id") REFERENCES "User" ("user_id");

ALTER TABLE "Doctor" ADD FOREIGN KEY ("user_id") REFERENCES "User" ("user_id");

ALTER TABLE "DoctorServices" ADD FOREIGN KEY ("doctor_id") REFERENCES "Doctor" ("doctor_id");

ALTER TABLE "DoctorAvailability" ADD FOREIGN KEY ("doctor_id") REFERENCES "Doctor" ("doctor_id");

ALTER TABLE "Appointment" ADD FOREIGN KEY ("patient_id") REFERENCES "Patient" ("patient_id");

ALTER TABLE "Appointment" ADD FOREIGN KEY ("doctor_id") REFERENCES "Doctor" ("doctor_id");

ALTER TABLE "Appointment" ADD FOREIGN KEY ("family_member_id") REFERENCES "FamilyMember" ("family_member_id");

ALTER TABLE "PatientDetails" ADD FOREIGN KEY ("appointment_id") REFERENCES "Appointment" ("appointment_id");

ALTER TABLE "Payment" ADD FOREIGN KEY ("appointment_id") REFERENCES "Appointment" ("appointment_id");

ALTER TABLE "Payment" ADD FOREIGN KEY ("user_id") REFERENCES "User" ("user_id");

ALTER TABLE "Feedback" ADD FOREIGN KEY ("appointment_id") REFERENCES "Appointment" ("appointment_id");

ALTER TABLE "Feedback" ADD FOREIGN KEY ("user_id") REFERENCES "User" ("user_id");

ALTER TABLE "Feedback" ADD FOREIGN KEY ("doctor_id") REFERENCES "Doctor" ("doctor_id");

ALTER TABLE "AppointmentReminder" ADD FOREIGN KEY ("appointment_id") REFERENCES "Appointment" ("appointment_id");

ALTER TABLE "AppointmentReminder" ADD FOREIGN KEY ("user_id") REFERENCES "User" ("user_id");

ALTER TABLE "AppointmentReschedule" ADD FOREIGN KEY ("appointment_id") REFERENCES "Appointment" ("appointment_id");

ALTER TABLE "LiveTracking" ADD FOREIGN KEY ("appointment_id") REFERENCES "Appointment" ("appointment_id");

ALTER TABLE "PatientChat" ADD FOREIGN KEY ("appointment_id") REFERENCES "Appointment" ("appointment_id");

ALTER TABLE "PatientChat" ADD FOREIGN KEY ("patient_id") REFERENCES "Patient" ("patient_id");

ALTER TABLE "PatientChat" ADD FOREIGN KEY ("doctor_id") REFERENCES "Doctor" ("doctor_id");

ALTER TABLE "PatientReengagement" ADD FOREIGN KEY ("appointment_id") REFERENCES "Appointment" ("appointment_id");

ALTER TABLE "PatientReengagement" ADD FOREIGN KEY ("user_id") REFERENCES "User" ("user_id");

ALTER TABLE "PatientReengagement" ADD FOREIGN KEY ("family_member_id") REFERENCES "FamilyMember" ("family_member_id");

ALTER TABLE "SupportTicket" ADD FOREIGN KEY ("user_id") REFERENCES "User" ("user_id");

ALTER TABLE "SupportMessage" ADD FOREIGN KEY ("ticket_id") REFERENCES "SupportTicket" ("ticket_id");

ALTER TABLE "CopatientCollaboration" ADD FOREIGN KEY ("user_id") REFERENCES "User" ("user_id");

ALTER TABLE "CopatientCollaboration" ADD FOREIGN KEY ("doctor_id") REFERENCES "Doctor" ("doctor_id");

ALTER TABLE "GoogleReview" ADD FOREIGN KEY ("user_id") REFERENCES "User" ("user_id");

ALTER TABLE "GoogleReview" ADD FOREIGN KEY ("doctor_id") REFERENCES "Doctor" ("doctor_id");

ALTER TABLE "GoogleReview" ADD FOREIGN KEY ("appointment_id") REFERENCES "Appointment" ("appointment_id");

ALTER TABLE "MedicalRecord" ADD FOREIGN KEY ("patient_id") REFERENCES "Patient" ("patient_id");

ALTER TABLE "MedicalRecord" ADD FOREIGN KEY ("appointment_id") REFERENCES "Appointment" ("appointment_id");

ALTER TABLE "Notification" ADD FOREIGN KEY ("user_id") REFERENCES "User" ("user_id");
