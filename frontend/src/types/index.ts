export interface Location {
  type: 'Point';
  coordinates: [number, number]; // [longitude, latitude]
}

export interface Hotel {
  _id: string;
  name: string;
  description: string;
  price: number;
  city?: string;
  locality?: string;
  location: Location;
}

export interface Bounds {
  north: number;
  south: number;
  east: number;
  west: number;
}
