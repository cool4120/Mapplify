import mongoose from 'mongoose';
import { fetchHotelsFromOSM } from './fetcher';
import { transformOSMData } from './transformer';
import { HotelSchema } from '../src/hotels/schemas/hotel.schema';

const MONGO_URI = 'mongodb://127.0.0.1:27017/nest';

// Wider London bounds to capture more diverse address data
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

    connection = await mongoose.connect(MONGO_URI);
    const HotelModel = mongoose.model('Hotel', HotelSchema);
    console.log('📦 Connected securely to the NestJS local MongoDB instance.');

    const rawOsmElements = await fetchHotelsFromOSM(BOUNDS.south, BOUNDS.west, BOUNDS.north, BOUNDS.east);

    // Deduplicate by OSM ID before transforming
    const seen = new Set<number>();
    const uniqueElements = rawOsmElements.filter(el => {
      if (seen.has(el.id)) return false;
      seen.add(el.id);
      return true;
    });
    console.log(`🔍 Deduplicated: ${rawOsmElements.length} raw → ${uniqueElements.length} unique elements.`);

    const parsedHotels = transformOSMData(uniqueElements);
    console.log(`🧩 Successfully parsed ${parsedHotels.length} valid geographic records.`);

    if (parsedHotels.length === 0) {
      throw new Error('No valid hotels parsed from OSM. Aborting to protect existing data.');
    }

    console.log('🧹 Wiping old data...');
    await HotelModel.deleteMany({});

    console.log('💾 Batch injecting live scraped properties...');
    const result = await HotelModel.insertMany(parsedHotels, { ordered: false });

    // Quick stats on how much location data we captured
    const withCity = parsedHotels.filter(h => h.city).length;
    const withLocality = parsedHotels.filter(h => h.locality).length;
    console.log(`✅ Pipeline Success! Inserted ${result.length} records.`);
    console.log(`📍 With city: ${withCity} | With locality: ${withLocality}`);

  } catch (error) {
    console.error('🔥 Fatal scraper execution error:', error.message);
  } finally {
    if (connection) {
      await mongoose.disconnect();
      console.log('🔌 Terminated MongoDB hook.');
    }
    process.exit(0);
  }
}

runScraper();
