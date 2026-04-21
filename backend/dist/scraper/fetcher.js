"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchHotelsFromOSM = void 0;
const axios_1 = require("axios");
const OVERPASS_URl = 'https://overpass-api.de/api/interpreter';
const fetchHotelsFromOSM = async (south, west, north, east) => {
    console.log(`📡 Querying OpenStreetMap via Overpass API for bounds: [${south}, ${west}, ${north}, ${east}] ...`);
    const query = `
    [out:json][timeout:30];
    (
      node["tourism"~"hotel|motel|guesthouse"](${south},${west},${north},${east});
      way["tourism"~"hotel|motel|guesthouse"](${south},${west},${north},${east});
      relation["tourism"~"hotel|motel|guesthouse"](${south},${west},${north},${east});
    );
    out center;
  `;
    try {
        const response = await axios_1.default.post(OVERPASS_URl, `data=${encodeURIComponent(query)}`, {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                'User-Agent': 'Mapplify-Booking-App/1.0 (contact: colincthomas)'
            }
        });
        console.log(`✅ Extracted ${response.data.elements.length} raw components from OpenStreetMap.`);
        return response.data.elements;
    }
    catch (error) {
        console.error('❌ Failed to extract data from Overpass API.', error);
        throw error;
    }
};
exports.fetchHotelsFromOSM = fetchHotelsFromOSM;
//# sourceMappingURL=fetcher.js.map