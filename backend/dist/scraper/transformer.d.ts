import { OSMElement } from './fetcher';
export interface ParsedHotelSchema {
    name: string;
    description: string;
    price: number;
    city?: string;
    locality?: string;
    location: {
        type: 'Point';
        coordinates: [number, number];
    };
}
export declare const transformOSMData: (osmElements: OSMElement[]) => ParsedHotelSchema[];
