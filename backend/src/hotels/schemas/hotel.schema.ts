import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type HotelDocument = Hotel & Document;

@Schema({ timestamps: true })
export class Hotel {
  @Prop({ required: true })
  name: string;

  @Prop()
  description: string;

  @Prop()
  price: number;

  @Prop()
  city?: string;

  @Prop()
  locality?: string;
  
  // CRITICAL GEOSPATIAL RULE: 
  // explicitly use { type: 'Point', coordinates: [Number] } and 2dsphere index!
  @Prop({
    type: {
      type: String, // Don't do `{ location: { type: String } }`
      enum: ['Point'], // 'location.type' must be 'Point'
      required: true,
      default: 'Point',
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true,
    },
  })
  location: {
    type: string;
    coordinates: number[];
  };
}

export const HotelSchema = SchemaFactory.createForClass(Hotel);
HotelSchema.index({ location: '2dsphere' });
HotelSchema.index({ name: 'text', description: 'text' });
