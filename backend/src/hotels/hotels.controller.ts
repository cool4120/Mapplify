import { Controller, Get, Query } from '@nestjs/common';
import { HotelsService } from './hotels.service';
import { SearchAreaDto } from './dto/search-area.dto';

@Controller('hotels')
export class HotelsController {
  constructor(private readonly hotelsService: HotelsService) {}

  @Get('search')
  async searchHotels(@Query() searchAreaDto: SearchAreaDto) {
    return this.hotelsService.findInBounds(searchAreaDto);
  }

  @Get('autocomplete')
  async autocomplete(@Query('q') query: string) {
    return this.hotelsService.autocompleteSearch(query);
  }
}
