# MediSlot - Clinic Appointment Booking System

## Student Details

- Roll Number: d25ce163
- Batch: D2
- Subject: ITUE301 - Advanced Web Development Frameworks
- Examination: Set B
- University: CHARUSAT

## 1. Project Overview

MediSlot is a full-stack clinic appointment booking system. It allows patients to register, log in, book appointments, view their appointments and cancel bookings.

The system prevents duplicate bookings, calculates consultation fees, supports appointment status updates and improves performance using caching, lazy loading and asynchronous event processing.

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend development |
| Vite | Development and production build |
| React Router | Client-side routing |
| Axios | API communication |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB | Database |
| Mongoose | Database schemas and validation |
| JWT | Authentication |
| bcrypt | Password hashing |
| node-cache | In-memory caching |
| EventEmitter | Asynchronous reminder processing |

## 3. Project Structure

- frontend/
  - src/components/
  - src/pages/
  - src/context/
  - src/services/
  - src/App.jsx
- backend/
  - config/
  - controllers/
  - models/
  - routes/
  - middleware/
  - events/
  - listeners/
  - server.js

## 4. Installation and Setup

### Clone Repository

```bash
git clone https://github.com/Vishv18/itue301-exam-d25ce163-d2.git
cd itue301-exam-d25ce163-d2
```

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` and configure:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=your_secure_jwt_secret
```

Start the backend:

```bash
npm start
```

Backend URL: http://localhost:5000

### Frontend Setup

Open another terminal from the project root:

```bash
cd frontend
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

Start the frontend:

```bash
npm run dev
```

Frontend URL: http://localhost:5173

### Production Build

```bash
npm run build
npm run preview
```

Production preview URL: http://localhost:4173

## 5. MongoDB Setup

1. Install and start MongoDB Community Server.
2. Open MongoDB Compass.
3. Connect to `mongodb://127.0.0.1:27017`.
4. Use the database named `medislot`.
5. The application uses the following collections:
   - User
   - Doctor
   - Appointment

### Initial Doctor Records

| Name | Specialization | Consultation Fee | Initial Availability |
|---|---|---:|---|
| Dr. Mehta | Cardiology | 500 | True |
| Dr. Shah | Dermatology | 800 | True |
| Dr. Patel | Orthopedics | 1000 | False |

Insert these doctor records using the seed script or MongoDB Compass.

### Doctor Account Setup

Register a new account through the application. Open the User collection in MongoDB Compass and change the registered account's role to `doctor`.

The public registration API always assigns the patient role.

## 6. Frontend Routes

| Route | Page | Access |
|---|---|---|
| / | LoginPage | Public |
| /book | BookAppointmentPage | Authenticated |
| /my-appointments | MyAppointmentsPage | Authenticated |
| /doctor | DoctorPanel | Doctor only |

The application uses AuthContext to manage authentication globally. AppointmentCard is a reusable component that displays appointment information, status badges and cancellation controls.

## 7. REST API Endpoints

Base URL: `http://localhost:5000/api/v1`

| Method | Endpoint | Access |
|---|---|---|
| POST | /auth/register | Public |
| POST | /auth/login | Public |
| GET | /doctors | Public |
| PATCH | /doctors/:id | Doctor |
| POST | /appointments | Patient |
| GET | /appointments/my | Patient |
| PATCH | /appointments/:id/cancel | Appointment owner |
| PATCH | /appointments/:id/status | Doctor |

Protected endpoints require a valid Bearer JWT.

## 8. Richardson Maturity Model

The API achieves Level 2 of the Richardson Maturity Model because it uses resource-oriented URLs, HTTP methods and appropriate HTTP status codes.

It does not achieve Level 3 because hypermedia controls are not implemented.

## 9. Middleware

| Middleware | Purpose |
|---|---|
| requestLogger | Logs requests, response status and response time |
| authGuard | Verifies JWT authentication |
| authorize | Checks user permissions |
| validateAppointment | Validates appointment request data |
| errorHandler | Returns structured error responses |

## 10. Database Design

### User

Stores name, email, hashed password, phone and role.

### Doctor

Stores name, specialization, consultation fee and availability.

### Appointment

Stores appointment number, patient reference, doctor reference, date, time slot, visit type, fee and status.

All three schemas use timestamps.

Appointment indexes:

- doctorId, date, timeSlot
- patientId, date (descending)

## 11. Business Rules

- Unavailable doctors cannot receive new bookings.
- Duplicate active bookings for the same doctor, date and time slot return HTTP 409.
- In-person visits use the doctor's full consultation fee.
- Video visits cost 80% of the consultation fee, rounded to the nearest rupee.
- Only booked appointments can be cancelled.
- Cancelled appointment slots can be booked again.
- Appointment fees are calculated on the server.
- Appointment status updates must follow the correct sequence.

Status sequence:

```text
booked -> checked-in -> in-consultation -> completed
```

## 12. Lazy Loading Performance

DoctorPanel is loaded using React.lazy and Suspense.

### Production Build Measurements

| Build | Main JavaScript Bundle | Gzip Size |
|---|---:|---:|
| Before lazy loading | 331.97 kB | 108.51 kB |
| After lazy loading | 332.93 kB | 108.95 kB |

Separate DoctorPanel chunk: 0.38 kB.

The main bundle increased by approximately 0.29%. The DoctorPanel component is small, and lazy-loading runtime overhead can explain the slight increase. The separate chunk allows doctor-specific code to be downloaded only when the doctor route is accessed.

## 13. Caching

The GET /api/v1/doctors endpoint uses node-cache with a TTL of 60 seconds.

- X-Cache: MISS means data was retrieved from MongoDB.
- X-Cache: HIT means data was retrieved from memory.
- Updating doctor availability invalidates the cached doctor list.

### Preliminary PowerShell Measurements

| Request | Cache Status | Response Time |
|---|---|---:|
| 1 | MISS | 53 ms |
| 2 | HIT | 14 ms |
| 3 | HIT | 15 ms |

Average HIT response time: 14.5 ms.

The preliminary measurements show a 72.64% reduction in response time compared with the measured cache miss.

### Postman Performance Measurements

| Attempt | MISS (ms) | HIT (ms) |
|---|---:|---:|
| 1 | Pending | Pending |
| 2 | Pending | Pending |
| 3 | Pending | Pending |
| Average | Pending | Pending |

Final interpretation: Pending Postman measurements.

## 14. Event-Driven Asynchronous Processing

The application uses a custom EventEmitter class to handle appointment booking events.

When an appointment is saved, the backend emits an appointment-booked event containing the appointment details.

The reminder listener simulates an SMS reminder using a two-second asynchronous delay. The booking API returns HTTP 201 without waiting for the reminder to complete.

Listener errors are caught and logged.

## 15. Scaling Analysis

With three backend instances, local node-cache values can become inconsistent; a shared Redis cache should be used.

In-process EventEmitter events are not durable or shared between instances; a persistent message queue such as RabbitMQ or BullMQ should be used.

Concurrent bookings can pass the slot-clash check simultaneously; an atomic booking operation with a database-enforced unique active-slot constraint should be added.

Shared external services help maintain stateless backend instances behind a load balancer.

## 16. Conclusion

MediSlot implements a full-stack appointment management system using React, Express and MongoDB. It demonstrates component-based architecture, REST APIs, authentication, database validation, caching, lazy loading and asynchronous background processing.