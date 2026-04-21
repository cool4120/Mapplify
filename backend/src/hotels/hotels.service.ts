import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Hotel, HotelDocument } from './schemas/hotel.schema';
import { SearchAreaDto } from './dto/search-area.dto';

@Injectable()
export class HotelsService {
  constructor(
    @InjectModel(Hotel.name) private hotelModel: Model<HotelDocument>,
  ) {}

  async findInBounds(searchAreaDto: SearchAreaDto): Promise<Hotel[]> {
    const { north, south, east, west } = searchAreaDto;

    let hotels = await this.hotelModel.find({
      location: {
        $geoWithin: {
          $box: [[west, south], [east, north]],
        },
      },
    }).limit(100).exec();

    // Just-In-Time (JIT) Geography Scraping Fallback
    // If the database is empty for this specific map boundary, we dynamically fetch it 
    // from OpenStreetMap, save it, and immediately serve it to the user globally!
    if (hotels.length === 0) {
      console.log(`🌐 Geographic Cache Miss. Fetching live OSM data for: [${south}, ${west}, ${north}, ${east}]...`);
      try {
        const axios = require('axios');
        const query = `
          [out:json][timeout:30];
          (
            node["tourism"~"hotel|motel|guesthouse"](${south},${west},${north},${east});
            way["tourism"~"hotel|motel|guesthouse"](${south},${west},${north},${east});
            relation["tourism"~"hotel|motel|guesthouse"](${south},${west},${north},${east});
          );
          out center;
        `;
        
        const response = await axios.post('https://overpass-api.de/api/interpreter', `data=${encodeURIComponent(query)}`, {
          headers: { 
            'Content-Type': 'application/x-www-form-urlencoded',
            'User-Agent': 'Mapplify-Booking-App/1.0 (contact: colincthomas)'
          }
        });

        const elements = response.data.elements || [];
        if (elements.length > 0) {
          const newHotels = elements.map(el => {
            let lat = el.type === 'node' ? el.lat : el.center?.lat;
            let lon = el.type === 'node' ? el.lon : el.center?.lon;
            if (!lat || !lon) return null;
            return {
              name: el.tags?.name || `Accomodation (OSM ID: ${el.id})`,
              description: el.tags?.description || 'A live pulled OpenStreetMap property.',
              price: (el.id % 200) + 50,
              city: el.tags?.['addr:city'] || el.tags?.['is_in:city'] || '',
              locality: el.tags?.['addr:suburb'] || el.tags?.['addr:street'] || el.tags?.['addr:neighborhood'] || '',
              location: { type: 'Point', coordinates: [lon, lat] }
            };
          }).filter(Boolean);

          if (newHotels.length > 0) {
            console.log(`💾 Scraped ${newHotels.length} locations. Saving to MongoDB natively...`);
            await this.hotelModel.insertMany(newHotels);
            
            // Re-fetch exactly what is confined in bounds to ensure safety.
            hotels = await this.hotelModel.find({
              location: {
                $geoWithin: {
                  $box: [[west, south], [east, north]],
                },
              },
            }).limit(100).exec();
          }
        }
      } catch (error) {
        console.error('❌ Dynamic geographic fetching failed silently:', error.message);
      }
    }

    return hotels;
  }

  async autocompleteSearch(query: string) {
    if (!query || query.length < 2) return [];

    const results = [];

    // 1. Local Database Fuzzy Match (Our Hotels)
    // We use the $text operator mapped to our new Schema index.
    try {
      const dbMatches = await this.hotelModel.find(
        { $text: { $search: query } },
        { score: { $meta: "textScore" } } // Project the score
      )
      .sort({ score: { $meta: "textScore" } })
      .limit(5)
      .exec();

      for (const match of dbMatches) {
        results.push({
          id: match._id.toString(),
          type: 'hotel',
          name: match.name,
          description: match.description,
          lat: match.location.coordinates[1],
          lng: match.location.coordinates[0],
        });
      }
    } catch (e) {
      console.warn('MongoDB Text Index not fully built yet or search failed.', e.message);
    }

    // 2. Global Nominatim Geocoding Lookup (For Regions/Cities/Places)
    try {
      const axios = require('axios');
      // Limit to 3 places to keep the dropdown clean.
      // Format: json, limit 3. We also pass a strict user-agent as per OSM policy.
      const nomUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=3`;
      const nomRes = await axios.get(nomUrl, {
        headers: { 'User-Agent': 'Mapplify-Booking-App/1.0' }
      });
      
      for (const place of nomRes.data) {
        // Nominatim boundingbox array format: [south, north, west, east] - typical string coordinates
        const box = place.boundingbox;
        results.push({
          id: place.place_id.toString(),
          type: 'location',
          name: place.name || place.display_name.split(',')[0],
          description: place.display_name,
          lat: parseFloat(place.lat),
          lng: parseFloat(place.lon),
          bounds: box ? {
            south: parseFloat(box[0]),
            north: parseFloat(box[1]),
            west: parseFloat(box[2]),
            east: parseFloat(box[3]),
          } : undefined
        });
      }
    } catch (e) {
      console.error('Nominatim geolocation failed:', e.message);
    }

    return results;
  }
}

