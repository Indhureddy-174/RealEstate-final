const mongoose = require('mongoose');
require('dotenv').config();

const Property = require('./models/property');

const mongoURI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/realestate";

const sampleProperties = [
  // 10 Flats
  {
    "title": "Shanti Nivas Apartments",
    "type": "Flat",
    "price": 4500000,
    "location": "Hyderabad",
    "bedrooms": 3,
    "bathrooms": 2,
    "area": 1200,
    "status": "available",
    "images": ["https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=800&q=80"],
    "ownerName": "Rahul Sharma",
    "ownerContact": "9876543210",
    "isRent": false
  },
  {
    "title": "Ganesh Residency",
    "type": "Flat",
    "price": 3800000,
    "location": "Bangalore",
    "bedrooms": 2,
    "bathrooms": 2,
    "area": 950,
    "status": "available",
    "images": ["https://images.unsplash.com/photo-1600607687644-c7171b42498b?auto=format&fit=crop&w=800&q=80"],
    "ownerName": "Priya Verma",
    "ownerContact": "9876501234",
    "isRent": false
  },
  {
    "title": "Lakshmi Heights",
    "type": "Flat",
    "price": 5200000,
    "location": "Pune",
    "bedrooms": 3,
    "bathrooms": 2,
    "area": 1300,
    "status": "available",
    "images": ["https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=800&q=80"],
    "ownerName": "Arjun Patel",
    "ownerContact": "9988776655",
    "isRent": false
  },
  {
    "title": "Sai Residency",
    "type": "Flat",
    "price": 4000000,
    "location": "Chennai",
    "bedrooms": 2,
    "bathrooms": 2,
    "area": 1100,
    "status": "available",
    "images": ["https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80"],
    "ownerName": "Sneha Nair",
    "ownerContact": "9898989898",
    "isRent": false
  },
  {
    "title": "Swarn Towers",
    "type": "Flat",
    "price": 6000000,
    "location": "Mumbai",
    "bedrooms": 3,
    "bathrooms": 3,
    "area": 1500,
    "status": "available",
    "images": ["https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80"],
    "ownerName": "Vikram Singh",
    "ownerContact": "9123456789",
    "isRent": false
  },
  {
    "title": "Omkar Apartments",
    "type": "Flat",
    "price": 4200000,
    "location": "Delhi",
    "bedrooms": 2,
    "bathrooms": 2,
    "area": 1050,
    "status": "available",
    "images": ["https://images.unsplash.com/photo-1600607687920-4e2a07f94428?auto=format&fit=crop&w=800&q=80"],
    "ownerName": "Anjali Desai",
    "ownerContact": "9876543211",
    "isRent": false
  },
  {
    "title": "Radha Nivas",
    "type": "Flat",
    "price": 4700000,
    "location": "Kolkata",
    "bedrooms": 3,
    "bathrooms": 2,
    "area": 1250,
    "status": "available",
    "images": ["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80"],
    "ownerName": "Rohit Chatterjee",
    "ownerContact": "9876543212",
    "isRent": false
  },
  {
    "title": "Surya Heights",
    "type": "Flat",
    "price": 4800000,
    "location": "Ahmedabad",
    "bedrooms": 3,
    "bathrooms": 2,
    "area": 1280,
    "status": "available",
    "images": ["https://images.unsplash.com/photo-1600585152915-d208bec867a1?auto=format&fit=crop&w=800&q=80"],
    "ownerName": "Meera Joshi",
    "ownerContact": "9876543213",
    "isRent": false
  },
  {
    "title": "Durga Residency",
    "type": "Flat",
    "price": 4400000,
    "location": "Jaipur",
    "bedrooms": 2,
    "bathrooms": 2,
    "area": 1150,
    "status": "available",
    "images": ["https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=800&q=80"],
    "ownerName": "Karan Meena",
    "ownerContact": "9876543214",
    "isRent": false
  },
  {
    "title": "Shiv Nivas",
    "type": "Flat",
    "price": 5000000,
    "location": "Surat",
    "bedrooms": 3,
    "bathrooms": 2,
    "area": 1350,
    "status": "available",
    "images": ["https://images.unsplash.com/photo-1600585154084-4e2a07f94428?auto=format&fit=crop&w=800&q=80"],
    "ownerName": "Nikhil Shah",
    "ownerContact": "9876543215",
    "isRent": false
  },
  // 10 Individual Houses
  {
    "title": "Raj Mahal Villa",
    "type": "Individual House",
    "price": 8500000,
    "location": "Hyderabad",
    "bedrooms": 4,
    "bathrooms": 3,
    "area": 2000,
    "status": "available",
    "images": ["https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80"],
    "ownerName": "Neha Reddy",
    "ownerContact": "9012345678",
    "isRent": false
  },
  {
    "title": "Swarn Bhavan",
    "type": "Individual House",
    "price": 7200000,
    "location": "Bangalore",
    "bedrooms": 3,
    "bathrooms": 3,
    "area": 1800,
    "status": "available",
    "images": ["https://images.unsplash.com/photo-1600607687920-4e2a07f94428?auto=format&fit=crop&w=800&q=80"],
    "ownerName": "Anil Kumar",
    "ownerContact": "9090909090",
    "isRent": false
  },
  {
    "title": "Prem Niwas",
    "type": "Individual House",
    "price": 6500000,
    "location": "Chennai",
    "bedrooms": 3,
    "bathrooms": 2,
    "area": 1600,
    "status": "available",
    "images": ["https://images.unsplash.com/photo-1600585152915-d208bec867a1?auto=format&fit=crop&w=800&q=80"],
    "ownerName": "Kavita Menon",
    "ownerContact": "9823456789",
    "isRent": false
  },
  {
    "title": "Golden Bungalow",
    "type": "Individual House",
    "price": 9000000,
    "location": "Pune",
    "bedrooms": 4,
    "bathrooms": 3,
    "area": 2200,
    "status": "available",
    "images": ["https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80"],
    "ownerName": "Ravi Deshmukh",
    "ownerContact": "9786543210",
    "isRent": false
  },
  {
    "title": "Krishna Nivas",
    "type": "Individual House",
    "price": 7800000,
    "location": "Mumbai",
    "bedrooms": 3,
    "bathrooms": 2,
    "area": 1700,
    "status": "available",
    "images": ["https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=800&q=80"],
    "ownerName": "Deepa Iyer",
    "ownerContact": "9812345678",
    "isRent": false
  },
  {
    "title": "Ram Mandir Villa",
    "type": "Individual House",
    "price": 8200000,
    "location": "Delhi",
    "bedrooms": 4,
    "bathrooms": 3,
    "area": 2100,
    "status": "available",
    "images": ["https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=800&q=80"],
    "ownerName": "Rajesh Gupta",
    "ownerContact": "9812345679",
    "isRent": false
  },
  {
    "title": "Hanuman Niwas",
    "type": "Individual House",
    "price": 7500000,
    "location": "Kolkata",
    "bedrooms": 3,
    "bathrooms": 3,
    "area": 1850,
    "status": "available",
    "images": ["https://images.unsplash.com/photo-1600585154207-01e5a252b8f4?auto=format&fit=crop&w=800&q=80"],
    "ownerName": "Suman Banerjee",
    "ownerContact": "9812345680",
    "isRent": false
  },
  {
    "title": "Ganesh Bhavan",
    "type": "Individual House",
    "price": 6800000,
    "location": "Ahmedabad",
    "bedrooms": 3,
    "bathrooms": 2,
    "area": 1650,
    "status": "available",
    "images": ["https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=800&q=80"],
    "ownerName": "Pankaj Patel",
    "ownerContact": "9812345681",
    "isRent": false
  },
  {
    "title": "Lakshmi Villa",
    "type": "Individual House",
    "price": 7900000,
    "location": "Jaipur",
    "bedrooms": 4,
    "bathrooms": 3,
    "area": 1950,
    "status": "available",
    "images": ["https://images.unsplash.com/photo-1600607687644-c7171b42498b?auto=format&fit=crop&w=800&q=80"],
    "ownerName": "Geeta Sharma",
    "ownerContact": "9812345682",
    "isRent": false
  },
  {
    "title": "Saraswati Niwas",
    "type": "Individual House",
    "price": 7100000,
    "location": "Surat",
    "bedrooms": 3,
    "bathrooms": 2,
    "area": 1750,
    "status": "available",
    "images": ["https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=800&q=80"],
    "ownerName": "Amit Modi",
    "ownerContact": "9812345683",
    "isRent": false
  },
  // 10 Shops
  {
    "title": "Haldiram Commercial Space",
    "type": "Shop",
    "price": 2500000,
    "location": "Hyderabad",
    "bedrooms": 0,
    "bathrooms": 1,
    "area": 400,
    "status": "available",
    "images": ["https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80"],
    "ownerName": "Manoj Reddy",
    "ownerContact": "9001234567",
    "isRent": false
  },
  {
    "title": "Fabindia Boutique",
    "type": "Shop",
    "price": 3000000,
    "location": "Bangalore",
    "bedrooms": 0,
    "bathrooms": 1,
    "area": 500,
    "status": "available",
    "images": ["https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80"],
    "ownerName": "Divya Rao",
    "ownerContact": "9911223344",
    "isRent": false
  },
  {
    "title": "Reliance Fresh Store",
    "type": "Shop",
    "price": 2700000,
    "location": "Pune",
    "bedrooms": 0,
    "bathrooms": 1,
    "area": 450,
    "status": "available",
    "images": ["https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80"],
    "ownerName": "Ajay Mehta",
    "ownerContact": "9900990099",
    "isRent": false
  },
  {
    "title": "Big Bazaar Shop",
    "type": "Shop",
    "price": 3200000,
    "location": "Chennai",
    "bedrooms": 0,
    "bathrooms": 1,
    "area": 480,
    "status": "available",
    "images": ["https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80"],
    "ownerName": "Lakshmi Krishnan",
    "ownerContact": "9933445566",
    "isRent": false
  },
  {
    "title": "D-Mart Commercial Space",
    "type": "Shop",
    "price": 3500000,
    "location": "Mumbai",
    "bedrooms": 0,
    "bathrooms": 1,
    "area": 550,
    "status": "available",
    "images": ["https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80"],
    "ownerName": "Karan Patel",
    "ownerContact": "9876012345",
    "isRent": false
  },
  {
    "title": "Amul Dairy Store",
    "type": "Shop",
    "price": 2400000,
    "location": "Delhi",
    "bedrooms": 0,
    "bathrooms": 1,
    "area": 380,
    "status": "available",
    "images": ["https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80"],
    "ownerName": "Suresh Yadav",
    "ownerContact": "9876012346",
    "isRent": false
  },
  {
    "title": "Khadi Gram Store",
    "type": "Shop",
    "price": 2600000,
    "location": "Kolkata",
    "bedrooms": 0,
    "bathrooms": 1,
    "area": 420,
    "status": "available",
    "images": ["https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80"],
    "ownerName": "Rita Das",
    "ownerContact": "9876012347",
    "isRent": false
  },
  {
    "title": "Titan Showroom",
    "type": "Shop",
    "price": 3300000,
    "location": "Ahmedabad",
    "bedrooms": 0,
    "bathrooms": 1,
    "area": 520,
    "status": "available",
    "images": ["https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80"],
    "ownerName": "Harsh Shah",
    "ownerContact": "9876012348",
    "isRent": false
  },
  {
    "title": "Bikaner Sweets Shop",
    "type": "Shop",
    "price": 2800000,
    "location": "Jaipur",
    "bedrooms": 0,
    "bathrooms": 1,
    "area": 460,
    "status": "available",
    "images": ["https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80"],
    "ownerName": "Rajesh Agarwal",
    "ownerContact": "9876012349",
    "isRent": false
  },
  {
    "title": "More Supermarket",
    "type": "Shop",
    "price": 3100000,
    "location": "Surat",
    "bedrooms": 0,
    "bathrooms": 1,
    "area": 510,
    "status": "available",
    "images": ["https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80"],
    "ownerName": "Nirav Desai",
    "ownerContact": "9876012350",
    "isRent": false
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(mongoURI);
    console.log('✅ MongoDB connected');

    // Clear existing properties
    await Property.deleteMany({});
    console.log('🗑️  Cleared existing properties');

    // Insert sample properties
    const result = await Property.insertMany(sampleProperties);
    console.log(`✅ Successfully added ${result.length} sample properties to the database`);

    // Display summary
    console.log('\n📊 Summary:');
    console.log(`   - Flats: ${sampleProperties.filter(p => p.type === 'Flat').length}`);
    console.log(`   - Individual Houses: ${sampleProperties.filter(p => p.type === 'Individual House').length}`);
    console.log(`   - Shops: ${sampleProperties.filter(p => p.type === 'Shop').length}`);
    console.log(`   - Total: ${sampleProperties.length} properties`);

    // Close connection
    await mongoose.connection.close();
    console.log('\n✅ Database connection closed');
    console.log('🎉 Seeding completed successfully!');
    
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run the seed function
seedDatabase();
