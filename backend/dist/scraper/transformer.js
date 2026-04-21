"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.transformOSMData = void 0;
function generateMockPrice(id) {
    return (id % 200) + 50;
}
const transformOSMData = (osmElements) => {
    const finalHotels = [];
    for (const element of osmElements) {
        let lat;
        let lon;
        if (element.type === 'node') {
            lat = element.lat;
            lon = element.lon;
        }
        else if (element.center) {
            lat = element.center.lat;
            lon = element.center.lon;
        }
        if (!lat || !lon)
            continue;
        const name = element.tags?.name || `Unnamed Location (OSM ID: ${element.id})`;
        const description = element.tags?.description || `A registered accommodation pulled securely from the Overpass OpenStreetMap database.`;
        const price = generateMockPrice(element.id);
        const city = element.tags?.['addr:city'] || element.tags?.['is_in:city'] || '';
        const locality = element.tags?.['addr:suburb'] || element.tags?.['addr:street'] || element.tags?.['addr:neighborhood'] || '';
        finalHotels.push({
            name,
            description,
            price,
            city,
            locality,
            location: {
                type: 'Point',
                coordinates: [lon, lat]
            }
        });
    }
    return finalHotels;
};
exports.transformOSMData = transformOSMData;
//# sourceMappingURL=transformer.js.map