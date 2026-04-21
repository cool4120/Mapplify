# Phase 2: Universal Omnibox Search Architecture

We are going to build a high-performance **Universal Omnibox** that handles both local database autocomplete and global geospatial location routing natively, unlocking the ultimate power of our previously built Just-In-Time (JIT) OSM scraper infrastructure.

When a user types into the input box, it must intelligently distinguish between a specific hotel and a geographic place (like "Hilton" versus "Tokyo").

---

## Technical Strategy

### 1. Database Indexing (MongoDB Fuzzy Text)
Currently, our `mapsearch_mongo` collection stores data but is only indexed geospatially (`2dsphere`). 
- **Action:** We will inject a native MongoDB Text Index via NestJS: `@Prop({ type: String, text: true }) name: string`.
- **Querying:** Building a new service function utilizing the native MongoDB `$text`, `$search` operator. This allows lightning-fast fuzzy matching (e.g. searching "easehotel" finds "easyHotel Victoria").

### 2. External Geocoding (Nominatim API)
If the user types "Paris", our database won't find a hotel called "Paris". It needs to know that "Paris" is a physical coordinate on Earth.
- **Action:** We will integrate **OpenStreetMap's Nominatim Engine** (a completely free geospatial reverse geocoder that perfectly avoids Google's API keys).
- **Execution:** We hit `https://nominatim.openstreetmap.org/search` securely behind the NestJS backend to prevent CORS issues. It will take a text query like "Paris" and yield explicit `[south, west, north, east]` global bounding boxes natively.

### 3. The Omnibar UI Controller (`frontend/components/Omnibar.tsx`)
- We will construct an absolute-positioned floating search bar.
- It will utilize a highly optimized debouncer (yielding to the user until 300ms has elapsed from their last keypress).
- It hits a unified `GET /api/search?q=query` endpoint, which returns a structured Dropdown List containing two sections: **Stays** (MongoDB hits) and **Places** (Nominatim hits).

### 4. Seamless Synergy (The "Fly-To" Scrape)
By far the most powerful feature of this plan:
When the user clicks a "Place" (e.g. Tokyo) from the dropdown, the React `MapContainer` fires a `flyTo()` command bridging the coordinates. The physical map effortlessly pans the globe to Tokyo. 
Once the camera stops moving, our existing `onMoveEnd` hook naturally triggers. The backend verifies the DB is empty there, instantly fires the JIT Overpass Web Scraper we built earlier, and automatically populates Tokyo with live hotels. **All without a single extra line of complex state management!**

---

## Technical Limitations to Address

1. **MongoDB Indexing Risk:** Injecting `$text` indices often requires synchronizing Mongoose. This usually forces a re-index of the collection, occasionally wiping local storage.
2. **Rate Limits:** We must cache the Nominatim lookups to avoid open API limits (strictly 1 hit per second according to OSM rules).
3. **Z-Index Layering:** When absolute positioning autocomplete elements over MapLibre contexts, CSS `z-index` rendering requires careful control against SVG layers.
