import { HotelsService } from './hotels.service';
import { SearchAreaDto } from './dto/search-area.dto';
export declare class HotelsController {
    private readonly hotelsService;
    constructor(hotelsService: HotelsService);
    searchHotels(searchAreaDto: SearchAreaDto): Promise<import("./schemas/hotel.schema").Hotel[]>;
    autocomplete(query: string): Promise<any[]>;
}
