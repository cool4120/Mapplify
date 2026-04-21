import { Model } from 'mongoose';
import { Hotel, HotelDocument } from './schemas/hotel.schema';
import { SearchAreaDto } from './dto/search-area.dto';
export declare class HotelsService {
    private hotelModel;
    constructor(hotelModel: Model<HotelDocument>);
    findInBounds(searchAreaDto: SearchAreaDto): Promise<Hotel[]>;
    autocompleteSearch(query: string): Promise<any[]>;
}
