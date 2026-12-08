# MediSlot Clinic Appointment Booking System

Set B for ITUE301 Advanced Web Development Frameworks.

## Run locally

1. Start MongoDB locally or obtain a MongoDB Atlas connection string. The local example uses the `medislot` database.
2. In `backend`, copy `.env.example` to `.env` and set `MONGO_URI`, a long random `JWT_SECRET`, and `PORT`. Run `npm ci`, `npm run seed`, then `npm start` or `node server.js`. Set `SEED_DOCTOR_PASSWORD` in your local `.env` before seeding to enable sign-in as `doctor@medislot.example`.
3. In `frontend`, copy `.env.example` to `.env`. Point `VITE_API_URL` to the backend including `/api/v1`. Run `npm ci`, then `npm run dev`. Open the URL Vite prints.

## Task 2 · Production bundle measurements

Both builds ran with the same API integration and Vite 7.3.8. The only code change between builds was replacing the static DoctorPanel import with `React.lazy` and wrapping the route in `Suspense`.

| DoctorPanel import | Main JS | Main JS (gzip) |
| --- | ---: | ---: |
| Static | 269.90 kB | 85.66 kB |
| Lazy | 271.04 kB | 86.20 kB |

The lazy build emits a separate 0.21 kB DoctorPanel chunk. The placeholder is small enough that the lazy-loading code increases the main bundle by 1.14 kB.

## Task 2 · Browser verification

- Sign in as a patient with an active appointment. Open **My appointments** and exercise both filters together. They filter the loaded cards without another GET request.
- Use a test appointment to verify cancellation. In DevTools Network, check that the PATCH returns the cancelled appointment and the card updates without a second GET.
- From the frontend directory, run `npm run build` and capture the build output with the separate DoctorPanel chunk. Then run `npm run preview` and open the preview URL.
- In the preview, open DevTools Network while signed out. Enable **Preserve log** and **Disable cache**, select **Slow 3G**, and reload the sign-in page. Filter requests by `DoctorPanel`. Sign in as a doctor. The DoctorPanel request should appear as the app navigates to `/doctor`. Capture the Network tab with the chunk request and throttling setting visible.

The captured Slow 3G run showed no DoctorPanel request on the sign-in page. Opening `/doctor` requested `DoctorPanel-CMKNOFA-.js`, which returned HTTP 200 in 439 ms.

## Task 3 · REST API

**Richardson Maturity Model Level 2.** The API exposes resources under individual URIs and uses GET, POST, PATCH, and HTTP status codes to express outcomes.
Responses carry resource data and errors. Level 3 would additionally provide hypermedia links for available actions.

| Method | Route under `/api/v1` | Access |
| --- | --- | --- |
| POST | `/auth/register` | Public |
| POST | `/auth/login` | Public |
| GET | `/doctors` | Public |
| PATCH | `/doctors/:id` | Doctor |
| POST | `/appointments` | Patient |
| GET | `/appointments/my` | Patient |
| PATCH | `/appointments/:id/cancel` | Appointment owner |
| PATCH | `/appointments/:id/status` | Doctor |

### Capture the booking requests in Postman

1. Send `POST /api/v1/auth/login` with the test patient's email and password as JSON. In the booking request's **Authorization** tab, choose **Bearer Token** and paste the response token.
2. Send `GET /api/v1/doctors` and copy the `_id` of an available doctor.
3. Send `POST /api/v1/appointments` with **Body → raw → JSON**. Use the doctor's ID, a future date, a free time slot, and a visit type. Capture **201 Created** with the appointment number in the response.
4. Repeat the exact booking request. Capture **409 Conflict** with the slot conflict message. Keep the appointment active for both requests.

Use the booking JSON shown below, replacing the doctor ID, date, and slot with values suitable for the running database.

```json
{
  "doctorId": "<available doctor ObjectId>",
  "date": "YYYY-MM-DD",
  "timeSlot": "09:00",
  "visitType": "video"
}
```

## Task 4 · MongoDB schemas and booking rules

The database contains the `User`, `Doctor`, and `Appointment` collections. All three models have timestamps. The seed script creates three sample doctors, including one marked unavailable. Appointment dates are stored at midnight UTC.

The appointment indexes cover `{ doctorId: 1, date: 1, timeSlot: 1 }` and `{ patientId: 1, date: -1 }`. The first is a partial unique index covering active statuses, so simultaneous requests cannot reserve the same slot and a cancelled slot can be booked again. The API calculates the fee from the doctor's consultation fee and advances status one step at a time. The patient list is scoped to the authenticated patient, sorted newest first, and populated with the doctor's name and specialization.

Integration checks verified the indexes, dates, fees, patient scoping, unavailable doctors, status transitions, and cancel-and-rebook behavior. Two concurrent requests for one slot produced one HTTP 201 and one HTTP 409.

### Database error example

Submitting a registration with phone value `123` returned HTTP 400:

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": ["Phone must contain 10 digits."]
}
```

Duplicate keys return HTTP 409. An invalid identifier on a Mongoose lookup returns HTTP 400 with the message "Invalid identifier."

For the report screenshot, connect MongoDB Compass to the database in `MONGO_URI`, open the `Appointment` collection, and filter by the `appointmentNo` returned in the successful Postman booking.

## Task 5 · Caching and background reminders

`GET /api/v1/doctors` caches the doctor list for 60 seconds and reports `X-Cache: MISS` or `X-Cache: HIT`. A successful doctor-only availability update clears the cache. Automated checks verified both header values, expiration, and fresh availability after an update.

### Postman timings

With the frontend idle, restart the API or allow the cache to expire before each pair. Send three pairs of consecutive GET requests to `/api/v1/doctors`. Confirm the first response in each pair is a MISS and the second is a HIT. Record the response time displayed by Postman.

| Run | MISS (ms) | HIT (ms) |
| --- | ---: | ---: |
| 1 | Pending | Pending |
| 2 | Pending | Pending |
| 3 | Pending | Pending |
| Average | Pending | Pending |

### Asynchronous reminder evidence

An isolated integration run logged these lines for the same booking:

```text
[REMINDER] start 2026-12-08T09:51:05.529Z MS-d06da1e8-c6f3-42e0-b240-379abc70c108 Test Specialist 2026-12-10 09:00
[POST] [/api/v1/appointments] [201] [21.42 ms]
[REMINDER] done 2026-12-08T09:51:07.537Z MS-d06da1e8-c6f3-42e0-b240-379abc70c108
```

### Scaling to three instances

- Each instance would have its own in-memory cache, so an update on one instance could leave stale availability on the others. Use shared Redis and invalidate the shared key after a successful update.
- The in-process EventEmitter can lose work if its instance stops. Use a durable queue and a worker with retries and idempotent reminder handling.
- Two requests on different instances can both pass the availability query. Keep the MongoDB partial unique slot index as the atomic safeguard and return HTTP 409 on duplicate writes.
- Keep application instances stateless by putting shared cache, queued work, and booking constraints in external services.
