import { OSMElement } from './fetcher';

export interface ParsedHotelSchema {
  name: string;
  description: string;
  price: number;
  city?: string;
  locality?: string;
  location: {
    type: 'Point';
    coordinates: [number, number]; // Strictly [longitude, latitude]
  };
}

// Quick deterministic random number generator to seed mock prices smoothly
function generateMockPrice(id: number): number {
  return (id % 200) + 50; 
}

export const transformOSMData = (osmElements: OSMElement[]): ParsedHotelSchema[] => {
  const finalHotels: ParsedHotelSchema[] = [];

  for (const element of osmElements) {
    // Overpass sometimes returns elements missing coordinate definitions depending on depth. We strictly filter them out.
    let lat: number | undefined;
    let lon: number | undefined;

    if (element.type === 'node') {
      lat = element.lat;
      lon = element.lon;
    } else if (element.center) {
      // For ways or relations that utilize "out center;"
      lat = element.center.lat;
      lon = element.center.lon;
    }

    if (!lat || !lon) continue; // Skip incomplete properties aggressively

    // OSM data is incredibly messy. Many places are literally just flagged "hotel" without a registered name. 
    const name = element.tags?.name || `Unnamed Location (OSM ID: ${element.id})`;
    const description = element.tags?.description || `A registered accommodation pulled securely from the Overpass OpenStreetMap database.`;
    const price = generateMockPrice(element.id);
    const city = element.tags?.['addr:city'] || element.tags?.['is_in:city'] || '';
    const locality = element.tags?.['addr:suburb'] || element.tags?.['addr:street'] || element.tags?.['addr:neighborhood'] || '';

    finalHotels.push({
      name,
      description,
      price,
      city,
      locality,
      location: {
        type: 'Point',
        coordinates: [lon, lat] // CRITICAL: Forced coordinate inversion for GeoJSON 2dsphere!
      }
    });
  }

  return finalHotels;
};
