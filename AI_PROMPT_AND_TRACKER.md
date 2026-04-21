# AI Execution Prompt and Verification Tracker

## The "Mega-Prompt" for AI Generation

*Copy and paste the text block below into a clean AI chat session when you are ready to build. It is structurally optimized with "Contextual Guardrails" to prevent the AI from making common geospatial errors or jumping ahead before foundational pieces are complete.*

---

**[COPY BELOW THIS LINE]**

> You are an Expert Full-Stack Developer. We are building a Map-Based Hotel Booking App. Please follow the step-by-step strategy for our build.
>
> Our constraints and Tech Stack:
> - **Architecture:** Monorepo with `/frontend` and `/backend` directories.
> - **Backend:** NestJS with TypeScript.
> - **Database:** Local MongoDB (via `docker-compose.yml`) using `@nestjs/mongoose`. 
> - **Frontend:** React (Vite), TypeScript, Tailwind CSS.
> - **Mapping Engine:** `react-map-gl` using the open-source **MapLibre** engine (NO Mapbox token needed) pointing to free OpenStreetMap tiles.
> 
> **CRITICAL GEOSPATIAL RULES:**
> 1. You MUST use the exact GeoJSON Point format for Coordinates: `[longitude, latitude]`. Do NOT accidentally mistake this for Google's `[latitude, longitude]`. 
> 2. Ensure the Mongoose schema creates a `2dsphere` index for the location field.
> 3. For map searching, use MongoDB's `$geoWithin` paired with `$box`. Mongoose `$box` requires coordinates as `[[bottomLeft_lng, bottomLeft_lat], [topRight_lng, topRight_lat]]`.
>
> **Task 1: Execute Step 1 and Step 2 of the Backend implementation.**
> 1. Set up the raw folder structure and the `docker-compose.yml` for Mongo.
> 2. Scaffold the NestJS `/backend`.
> 3. Define the `Hotel` Schema and a strict `SearchAreaDto` (containing `north, south, east, west` bounds).
> 4. Build the `findInBounds` Service/Controller logic.
> 5. Create a standalone Node.js seed script (`seed.js`) to generate 10 mock hotels in a default city.
> 
> **DO NOT start Step 3 (Frontend) until Task 1 is completely implemented.** Give me instructions on how to start the database, run the seed script, and verify the backend API is returning data.

**[COPY ABOVE THIS LINE]**

---

## 🚦 The Verification & Tracking Checklist

*As the AI finishes each step, use this checklist to mechanically verify their work before commanding them to move to the next phase.*

### Phase 1: Backend and Map Logic (Task 1 Verification)
- [ ] **Docker:** Can I run `docker-compose up -d` without errors? Is Mongo available on port `27017`?
- [ ] **Mongoose Schema Check:** Review the code for the `location` field. Does it explicitly use `{ type: 'Point', coordinates: [Number] }`? Is the `index: '2dsphere'` property present?
- [ ] **DTO Protection:** Is `class-validator` attached to `SearchAreaDto` to prevent string injections for coordinates?
- [ ] **The Box Query Check:** In the NestService, does the `$box` operator structure match Mongoose requirements: `[[westLng, southLat], [eastLng, northLat]]`? 
- [ ] **Seed Script:** Did the seed script execute and confirm 10 documents were inserted into the DB?
- [ ] **Manual API Test:** If I perform a GET query to `/api/hotels/search` covering the seeded bounds, do I get the JSON array of hotels back? *(Do not proceed to Frontend until this works!)*

### Phase 2: Frontend Foundation (Task 2 Verification)
- [ ] **App Launch:** Is the Vite app running successfully on `localhost:5173` without React dependency errors?
- [ ] **Libre Avoidance:** Verify the `package.json`. Did the AI install `maplibre-gl` instead of Mapbox core to bypass the token requirement?
- [ ] **Base Render:** Assuming the backend is running, does the map successfully load and draw simple visual markers using the `/api/hotels/search` default response?

### Phase 3: Interactivity (Task 3 Verification)
- [ ] **Event Listener Safety:** Inspect the map component file. Did the AI use `onMoveEnd` (or a debounced `onMove` hook) rather than spamming state updates on every single pixel drag?
- [ ] **List Sync:** Does panning the map cause the *visible list* of hotel UI cards alongside the screen to properly filter down to what is in the viewport?

---

## 📖 Additional Context & Strategy Notes
*This section contains the underlying reasoning behind the architectural choices discussed previously.*

### 1. The Map Engine Pivot
Originally, we discussed using **Mapbox** (via `react-map-gl`). However, since Mapbox recently began requiring credit card information to create an account (even for free tiers), we pivoted to **MapLibre GL JS**. 
* **Why this matters:** `react-map-gl` fully supports MapLibre. This keeps the React code almost identical to standard Mapbox, leverages the exact same WebGL hardware acceleration, but guarantees a 100% free, open-source experience without API tokens.

### 2. Guarding Against the "Map Collapse" (Geospatial Coordinates)
The #1 reason map applications fail during development is mismatched coordinate conventions.
* **Google Maps/Standard Mapping:** Usually expects `(Latitude, Longitude)`.
* **MongoDB/GeoJSON/MapLibre:** Strictly expect `[Longitude, Latitude]`.
* **Why this matters:** The prompt forces the AI to use GeoJSON standards to prevent "silent failures" where the backend query searches inverted coordinates (often ending up in the ocean).

### 3. Performance & State Caching
A raw bounding box query mapped to an `onDrag` event will fire dozens of times per second, DDOSing the NestJS backend and causing massive React UI stutters.
* **Why this matters:** The tracker enforces using `onMoveEnd` (or a strictly debounced wrapper) and implies the use of a data-fetching cache (like React query or SWR). If the user pans right, then pans left back to where they were, we shouldn't hit the database again.

### 4. Why AI Fails at Monoliths (The "Isolate & Verify" Strategy)
Asking an AI to build a React Map, a NestJS backend, and a Mongo schema in one chat usually results in broken code. The AI loses context between the frontend hooks and the backend DTO property names.
* **Why this matters:** By enforcing the Database and API layer first (Phase 1), you completely isolate debugging. If the map later fails to show markers in Phase 2, you already *know* the API works perfectly, drastically reducing debugging time down to purely visual MapLibre properties.
