"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const fetcher_1 = require("./fetcher");
const transformer_1 = require("./transformer");
const hotel_schema_1 = require("../src/hotels/schemas/hotel.schema");
const MONGO_URI = 'mongodb://127.0.0.1:27017/nest';
const BOUNDS = {
    south: 51.40,
    west: -0.25,
    north: 51.60,
    east: 0.05
};
async function runScraper() {
    let connection;
    try {
        console.log('🔄 Initializing Overpass API Scraper Service...');
        connection = await mongoose_1.default.connect(MONGO_URI);
        const HotelModel = mongoose_1.default.model('Hotel', hotel_schema_1.HotelSchema);
        console.log('📦 Connected securely to the NestJS local MongoDB instance.');
        const rawOsmElements = await (0, fetcher_1.fetchHotelsFromOSM)(BOUNDS.south, BOUNDS.west, BOUNDS.north, BOUNDS.east);
        const seen = new Set();
        const uniqueElements = rawOsmElements.filter(el => {
            if (seen.has(el.id))
                return false;
            seen.add(el.id);
            return true;
        });
        console.log(`🔍 Deduplicated: ${rawOsmElements.length} raw → ${uniqueElements.length} unique elements.`);
        const parsedHotels = (0, transformer_1.transformOSMData)(uniqueElements);
        console.log(`🧩 Successfully parsed ${parsedHotels.length} valid geographic records.`);
        if (parsedHotels.length === 0) {
            throw new Error('No valid hotels parsed from OSM. Aborting to protect existing data.');
        }
        console.log('🧹 Wiping old data...');
        await HotelModel.deleteMany({});
        console.log('💾 Batch injecting live scraped properties...');
        const result = await HotelModel.insertMany(parsedHotels, { ordered: false });
        const withCity = parsedHotels.filter(h => h.city).length;
        const withLocality = parsedHotels.filter(h => h.locality).length;
        console.log(`✅ Pipeline Success! Inserted ${result.length} records.`);
        console.log(`📍 With city: ${withCity} | With locality: ${withLocality}`);
    }
    catch (error) {
        console.error('🔥 Fatal scraper execution error:', error.message);
    }
    finally {
        if (connection) {
            await mongoose_1.default.disconnect();
            console.log('🔌 Terminated MongoDB hook.');
        }
        process.exit(0);
    }
}
runScraper();
//# sourceMappingURL=index.js.map