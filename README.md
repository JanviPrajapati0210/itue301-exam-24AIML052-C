# MediSlot Clinic Appointment Booking System

Set B for ITUE301 Advanced Web Development Frameworks.

## Run locally

1. Start MongoDB locally or obtain a MongoDB Atlas connection string. The local example uses the `medislot` database.
2. In `backend`, copy `.env.example` to `.env` and set `MONGO_URI`, a long random `JWT_SECRET`, and `PORT`. Run `npm ci`, then `npm start` or `node server.js`.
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
