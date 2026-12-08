\# MediSlot Clinic Appointment Booking System



ITUE301 - Advanced Web Development Frameworks



\- Roll Number: d25ce163

\- Batch: D2

\- Examination Set: B



\## Project Overview



MediSlot is a clinic appointment booking system where patients can register, log in, book appointments, view appointments and cancel bookings. Doctors can update their availability and appointment status through protected APIs.



\## Technology Stack



\- Frontend: React, Vite, React Router, Axios

\- Backend: Node.js, Express.js

\- Database: MongoDB, Mongoose

\- Authentication: JWT, bcrypt

\- Caching: node-cache

\- Background processing: Node.js EventEmitter



\## Backend Setup



1\. Open the backend directory.

2\. Run `npm install`.

3\. Create a `.env` file using `.env.example`.

4\. Configure the following variables:



```

PORT=5000

MONGO\_URI=mongodb://127.0.0.1:27017/medislot

JWT\_SECRET=your\_secure\_secret

```



5\. Start MongoDB.

6\. Run `npm start`.



The backend runs at http://localhost:5000.



\## Frontend Setup



1\. Open the frontend directory.

2\. Run `npm install`.

3\. Create a `.env` file containing:



```

VITE\_API\_URL=http://localhost:5000/api/v1

```



4\. Run `npm run dev`.



Open http://localhost:5173.



\## MongoDB Setup



Create a database named `medislot` using MongoDB Compass or mongosh.



The application uses three collections:



\- User

\- Doctor

\- Appointment



Seed at least three doctors with valid consultation fees. At least one doctor must be unavailable.



Register a user through the application and change its role to `doctor` directly in MongoDB to test doctor-only endpoints.



\## REST API Endpoints



| Method | Endpoint | Access |

|---|---|---|

| POST | /api/v1/auth/register | Public |

| POST | /api/v1/auth/login | Public |

| GET | /api/v1/doctors | Public |

| PATCH | /api/v1/doctors/:id | Doctor |

| POST | /api/v1/appointments | Patient |

| GET | /api/v1/appointments/my | Patient |

| PATCH | /api/v1/appointments/:id/cancel | Owner |

| PATCH | /api/v1/appointments/:id/status | Doctor |



\## Richardson Maturity Model



The API reaches Level 2 because it uses resource-based URLs, HTTP methods and meaningful HTTP status codes.



It does not implement Level 3 because hypermedia links are not included in API responses.



\## Lazy Loading Performance



| Build | Main JS Size | Gzip Size |

|---|---:|---:|

| Before lazy loading | 331.97 kB | 108.51 kB |

| After lazy loading | 332.93 kB | 108.95 kB |



The lazy-loaded DoctorPanel generates a separate JavaScript chunk of 0.38 kB.



The main bundle increased slightly due to additional lazy-loading runtime overhead. However, the DoctorPanel code is deferred until the doctor route is accessed.



\## Cache Performance



The doctor list is cached using node-cache with a TTL of 60 seconds.



Preliminary PowerShell measurements:



| Request | Cache Status | Response Time |

|---|---|---:|

| 1 | MISS | 53 ms |

| 2 | HIT | 14 ms |

| 3 | HIT | 15 ms |



Average HIT time: 14.5 ms.



The preliminary measurements show a 72.64% response-time reduction compared with the measured MISS.



\### Postman Measurements



| Attempt | MISS (ms) | HIT (ms) |

|---|---:|---:|

| 1 | Pending | Pending |

| 2 | Pending | Pending |

| 3 | Pending | Pending |

| Average | Pending | Pending |



Replace pending values with actual Postman measurements before submission.



Updating doctor availability invalidates the cache. The next GET request returns MISS and retrieves updated data from MongoDB.



\## Event-Driven Processing



A custom EventEmitter emits an appointment-booked event after an appointment is saved.



The reminder listener simulates an SMS reminder using a two-second asynchronous delay. The booking API returns HTTP 201 without waiting for the reminder to finish.



\## Scaling Analysis



\- With three backend instances, local node-cache values may become inconsistent. Use shared Redis caching.

\- In-process EventEmitter events are not shared or durable across instances. Use a persistent message queue such as RabbitMQ or BullMQ.

\- Simultaneous bookings can pass the slot-clash check before either request saves. Use an atomic booking operation backed by a database uniqueness constraint for active slots.

\- Shared external services allow backend instances to remain stateless and operate consistently behind a load balancer.



\## Business Rules



\- Duplicate active appointments for the same doctor, date and time slot are rejected.

\- Video appointments cost 80% of the consultation fee.

\- Only booked appointments can be cancelled.

\- Appointment status moves forward from booked to checked-in, in-consultation and completed.

\- Cancelled slots can be booked again.

