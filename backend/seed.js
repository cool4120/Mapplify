const mongoose = require('mongoose');

// Define connection to MongoDB
const MONGO_URI = 'mongodb://127.0.0.1:27017/nest';

// Define the implicit schema for seeding
const hotelSchema = new mongoose.Schema({
  name: String,
  description: String,
  price: Number,
  location: {
    type: {
      type: String, // 'location.type' must be 'Point'
      enum: ['Point'], 
      required: true
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  }
}, { timestamps: true });

hotelSchema.index({ location: '2dsphere' });

const Hotel = mongoose.model('Hotel', hotelSchema);

// We will seed hotels around London
// London roughly bbox: west: -0.5, east: 0.3, south: 51.3, north: 51.7
const seedHotels = [
  { name: "The Thames Palace", description: "Luxury stay by the river.", price: 250, coordinates: [-0.12, 51.50] },
  { name: "Covent Garden Inn", description: "Heart of the city.", price: 150, coordinates: [-0.125, 51.512] },
  { name: "Shoreditch Lofts", description: "Trendy and modern.", price: 180, coordinates: [-0.076, 51.528] },
  { name: "Kensington Suites", description: "Classic London experience.", price: 300, coordinates: [-0.187, 51.503] },
  { name: "Camden Lock Hostel", description: "Budget friendly and vibrant.", price: 40, coordinates: [-0.142, 51.541] },
  { name: "Greenwich View", description: "See the observatory.", price: 120, coordinates: [-0.005, 51.482] },
  { name: "Hyde Park Boutique", description: "Next to the greenery.", price: 210, coordinates: [-0.165, 51.507] },
  { name: "Canary Wharf Exec", description: "For the business traveler.", price: 230, coordinates: [-0.019, 51.505] },
  { name: "Soho Retreat", description: "Nightlife on your doorstep.", price: 195, coordinates: [-0.134, 51.513] },
  { name: "Notting Hill Nest", description: "Charming and colorful.", price: 160, coordinates: [-0.206, 51.510] },
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Hotel.deleteMany({});
    console.log('Cleared existing hotels');

    // Insert new data
    const docs = seedHotels.map(hotel => ({
      name: hotel.name,
      description: hotel.description,
      price: hotel.price,
      location: {
        type: 'Point',
        coordinates: hotel.coordinates // properly [longitude, latitude]
      }
    }));

    await Hotel.insertMany(docs);
    console.log(`Successfully inserted ${docs.length} hotels.`);

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
}

seed();
