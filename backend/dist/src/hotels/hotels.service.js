"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HotelsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const hotel_schema_1 = require("./schemas/hotel.schema");
let HotelsService = class HotelsService {
    constructor(hotelModel) {
        this.hotelModel = hotelModel;
    }
    async findInBounds(searchAreaDto) {
        const { north, south, east, west } = searchAreaDto;
        let hotels = await this.hotelModel.find({
            location: {
                $geoWithin: {
                    $box: [[west, south], [east, north]],
                },
            },
        }).limit(100).exec();
        if (hotels.length === 0) {
            console.log(`🌐 Geographic Cache Miss. Fetching live OSM data for: [${south}, ${west}, ${north}, ${east}]...`);
            try {
                const axios = require('axios');
                const query = `
          [out:json][timeout:30];
          (
            node["tourism"~"hotel|motel|guesthouse"](${south},${west},${north},${east});
            way["tourism"~"hotel|motel|guesthouse"](${south},${west},${north},${east});
            relation["tourism"~"hotel|motel|guesthouse"](${south},${west},${north},${east});
          );
          out center;
        `;
                const response = await axios.post('https://overpass-api.de/api/interpreter', `data=${encodeURIComponent(query)}`, {
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded',
                        'User-Agent': 'Mapplify-Booking-App/1.0 (contact: colincthomas)'
                    }
                });
                const elements = response.data.elements || [];
                if (elements.length > 0) {
                    const newHotels = elements.map(el => {
                        let lat = el.type === 'node' ? el.lat : el.center?.lat;
                        let lon = el.type === 'node' ? el.lon : el.center?.lon;
                        if (!lat || !lon)
                            return null;
                        return {
                            name: el.tags?.name || `Accomodation (OSM ID: ${el.id})`,
                            description: el.tags?.description || 'A live pulled OpenStreetMap property.',
                            price: (el.id % 200) + 50,
                            city: el.tags?.['addr:city'] || el.tags?.['is_in:city'] || '',
                            locality: el.tags?.['addr:suburb'] || el.tags?.['addr:street'] || el.tags?.['addr:neighborhood'] || '',
                            location: { type: 'Point', coordinates: [lon, lat] }
                        };
                    }).filter(Boolean);
                    if (newHotels.length > 0) {
                        console.log(`💾 Scraped ${newHotels.length} locations. Saving to MongoDB natively...`);
                        await this.hotelModel.insertMany(newHotels);
                        hotels = await this.hotelModel.find({
                            location: {
                                $geoWithin: {
                                    $box: [[west, south], [east, north]],
                                },
                            },
                        }).limit(100).exec();
                    }
                }
            }
            catch (error) {
                console.error('❌ Dynamic geographic fetching failed silently:', error.message);
            }
        }
        return hotels;
    }
    async autocompleteSearch(query) {
        if (!query || query.length < 2)
            return [];
        const results = [];
        try {
            const dbMatches = await this.hotelModel.find({ $text: { $search: query } }, { score: { $meta: "textScore" } })
                .sort({ score: { $meta: "textScore" } })
                .limit(5)
                .exec();
            for (const match of dbMatches) {
                results.push({
                    id: match._id.toString(),
                    type: 'hotel',
                    name: match.name,
                    description: match.description,
                    lat: match.location.coordinates[1],
                    lng: match.location.coordinates[0],
                });
            }
        }
        catch (e) {
            console.warn('MongoDB Text Index not fully built yet or search failed.', e.message);
        }
        try {
            const axios = require('axios');
            const nomUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=3`;
            const nomRes = await axios.get(nomUrl, {
                headers: { 'User-Agent': 'Mapplify-Booking-App/1.0' }
            });
            for (const place of nomRes.data) {
                const box = place.boundingbox;
                results.push({
                    id: place.place_id.toString(),
                    type: 'location',
                    name: place.name || place.display_name.split(',')[0],
                    description: place.display_name,
                    lat: parseFloat(place.lat),
                    lng: parseFloat(place.lon),
                    bounds: box ? {
                        south: parseFloat(box[0]),
                        north: parseFloat(box[1]),
                        west: parseFloat(box[2]),
                        east: parseFloat(box[3]),
                    } : undefined
                });
            }
        }
        catch (e) {
            console.error('Nominatim geolocation failed:', e.message);
        }
        return results;
    }
};
exports.HotelsService = HotelsService;
exports.HotelsService = HotelsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(hotel_schema_1.Hotel.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], HotelsService);
//# sourceMappingURL=hotels.service.js.map