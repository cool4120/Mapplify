import axios from 'axios';

// Public generic endpoint for the OSM Overpass system.
const OVERPASS_URl = 'https://overpass-api.de/api/interpreter';

export interface OSMElement {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: {
    lat: number;
    lon: number;
  };
  tags?: {
    name?: string;
    description?: string;
    website?: string;
  };
}

export interface OSMResponse {
  elements: OSMElement[];
}

export const fetchHotelsFromOSM = async (
  south: number, west: number, north: number, east: number
): Promise<OSMElement[]> => {
  console.log(`📡 Querying OpenStreetMap via Overpass API for bounds: [${south}, ${west}, ${north}, ${east}] ...`);

  // Target any generic accommodation, retrieving their structural center-point mapped on the globe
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
    const response = await axios.post<OSMResponse>(
      OVERPASS_URl, 
      `data=${encodeURIComponent(query)}`,
      {
        headers: { 
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'Mapplify-Booking-App/1.0 (contact: colincthomas)'
        }
      }
    );

    console.log(`✅ Extracted ${response.data.elements.length} raw components from OpenStreetMap.`);
    return response.data.elements;
  } catch (error) {
    console.error('❌ Failed to extract data from Overpass API.', error);
    throw error;
  }
};
