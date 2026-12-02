# MediCare health directory

## Run the site

Requirements: Node.js 20.6 or newer. MediCare stores all server-side data in the local SQLite file `database.db`; no external database server is required.

Install dependencies, copy `.env.example` to `.env`, and set a strong admin password. MediCare creates the SQLite tables and inserts the starter directory on first startup.

```powershell
Copy-Item .env.example .env
npm install
npm start
```

Open `http://127.0.0.1:4173`. Configure `MEDICARE_ADMIN_EMAIL` and `MEDICARE_ADMIN_PASSWORD` using your hosting provider's secret settings in production. Set `NODE_ENV=production` when served through HTTPS so the admin session cookie is secure. Keep `.env` private and never commit real credentials. The database file is created next to `server.js`; back it up with the app stopped.

If the site is opened without the Node server or the directory API is unavailable, the pages remain usable with bundled sample listings and show a small notice. Admin sign-in and shared directory changes require the Node server.

## Features

- Search hospitals, clinicians, specialties, locations, and common symptoms. Symptom suggestions use local keyword rules; they are not a diagnosis.
- Filter the hospital directory by province, all 77 Nepal districts, listed services, and officially listed emergency service. District options update to match the selected province, including districts with no listed hospitals.
- Open a hospital map without granting location access; allow browser geolocation to add your position and straight-line distance. Browser location requires HTTPS or localhost and is not a road-route estimate. Map tiles are provided by OpenStreetMap; tile requests reveal the displayed area to that provider.
- Read short English and Nepali health notes on the About page, with search and links to World Health Organization references.
- Use the emergency call shortcut and first-aid guide. For emergencies in Nepal, call 102.
- Save directory entries and visit requests in this browser. Visit requests are not sent to hospitals and do not reserve an appointment.
- Admins can add, edit, or delete hospital and doctor listings in the Admin dashboard. Changes are stored in the local SQLite database.
- Hospital province and district are selected from the Nepal province/district lists; district choices are restricted to the selected province.

## Directory scope

The local sample contains 15 hospitals represented across all seven provinces and 11 source-linked clinicians. It is not a complete nationwide directory. Listings link to public sources, and the sample combines official facility information with selected profiles from the [Dr Health Nepal hospital directory](https://www.drhealthnepal.com/hospitals).

Dr Health Nepal is used as a public reference, not as a live API. The starter records in `js/data.js` seed SQLite once; no private or undocumented endpoint is called. Confirm details with each facility before travelling.

Directory changes are stored in `database.db`, so visitors using this app instance see the same hospitals and doctors. Admin sign-in uses the server-configured email and password; regular user accounts, saved entries, and appointment requests remain browser-local prototype features. Existing directory changes previously saved only in browser storage are not automatically imported and must be added again by an admin.

Official facility and clinician sources include:

- [Bir Hospital](https://www.birhospital.gov.np/en), [Prof. Dr. Dilip Sharma's profile](https://www.birhospital.gov.np/en/doctor/39), and its [cardiology department and clinicians](https://www.birhospital.gov.np/en/department/5)
- [Patan Hospital](https://web.pahs.edu.np/patan-hospital/) and [PAHS faculty directory](https://web.pahs.edu.np/community/faculty-at-pahs/)
- [Provincial Hospital Bhadrapur](https://provincehospital.koshi.gov.np/pages/Introduction-6)
- [Lumbini Provincial Hospital](https://lphospital.lumbini.gov.np/en)
- [Province Hospital, Karnali staff directory](https://provincehospital.karnali.gov.np/en/staffs)
- [Western Regional Hospital (Pokhara Academy of Health Sciences)](https://poahs.edu.np/contact-us/)
- [Narayani Hospital](https://narayanihospital.gov.np/)

The app does not provide live bed availability, wait times, ratings, fees, doctor schedules, or appointment slots. Emergency labels only indicate that a source lists the service; they do not represent live capacity. Health notes are educational and do not replace professional advice.



Open http://127.0.0.1:4173 while the MediCare server is running.

 To start it again later, open PowerShell in the project folder and run 
 npm.cmd start
 
  Keep that window open while you use the website.

