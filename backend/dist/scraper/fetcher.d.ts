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
export declare const fetchHotelsFromOSM: (south: number, west: number, north: number, east: number) => Promise<OSMElement[]>;
