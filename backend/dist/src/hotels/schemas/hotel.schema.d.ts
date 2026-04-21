import { Document } from 'mongoose';
export type HotelDocument = Hotel & Document;
export declare class Hotel {
    name: string;
    description: string;
    price: number;
    city?: string;
    locality?: string;
    location: {
        type: string;
        coordinates: number[];
    };
}
export declare const HotelSchema: import("mongoose").Schema<Hotel, import("mongoose").Model<Hotel, any, any, any, Document<unknown, any, Hotel, any, {}> & Hotel & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Hotel, Document<unknown, {}, import("mongoose").FlatRecord<Hotel>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<Hotel> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
