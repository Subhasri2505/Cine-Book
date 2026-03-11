const mongoose = require('mongoose');
require('dotenv').config();

console.log('Attempting to connect to MongoDB...');
console.log('URI:', process.env.MONGODB_URI.replace(/:([^:@]+)@/, ':****@')); // Hide password

mongoose.connect(process.env.MONGODB_URI, {
  serverSelectionTimeoutMS: 5000 // Timeout after 5s
})
.then(() => {
  console.log('✅ SUCCESS: Connected to MongoDB Atlas!');
  process.exit(0);
})
.catch(err => {
  console.error('❌ FAILURE: Could not connect to MongoDB Atlas.');
  console.error('Error details:', err.message);
  process.exit(1);
});
