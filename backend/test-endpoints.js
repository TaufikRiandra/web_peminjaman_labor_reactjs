// ============================================
// FILE: backend/test-endpoints.js
// Test API Endpoints
// ============================================
const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function testEndpoints() {
  console.log('\n🔍 Testing API Endpoints...\n');
  
  // Test 1: Health Check
  try {
    console.log('1️⃣  Testing health endpoint...');
    const response = await axios.get(`${BASE_URL}/health`);
    console.log('   ✅ Health check passed:', response.data);
  } catch (error) {
    console.error('   ❌ Health check failed!');
    console.error('   Make sure backend is running on port 5000');
    process.exit(1);
  }
  
  // Test 2: Register
  try {
    console.log('\n2️⃣  Testing registration...');
    const testUser = {
      username: 'testuser' + Date.now(),
      password: 'test123456',
      name: 'Test User',
      role: 'mahasiswa',
      email: `test${Date.now()}@test.com`,
      phone: '08123456789',
      nim: '123456'
    };
    
    const response = await axios.post(`${BASE_URL}/auth/register`, testUser);
    console.log('   ✅ Registration successful:', response.data);
  } catch (error) {
    console.error('   ❌ Registration failed:', error.response?.data || error.message);
  }
  
  // Test 3: Login
  try {
    console.log('\n3️⃣  Testing login...');
    const response = await axios.post(`${BASE_URL}/auth/login`, {
      username: 'admin',
      password: 'admin123'
    });
    console.log('   ✅ Login successful!');
    console.log('   Token received:', response.data.token ? 'Yes' : 'No');
    
    // Test 4: Get Labs (with token)
    console.log('\n4️⃣  Testing get labs (protected route)...');
    const token = response.data.token;
    const labsResponse = await axios.get(`${BASE_URL}/labs`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log(`   ✅ Found ${labsResponse.data.data.length} labs`);
    
  } catch (error) {
    console.error('   ❌ Login failed:', error.response?.data || error.message);
  }
  
  console.log('\n✨ API tests completed!\n');
}

// Run tests
testEndpoints();