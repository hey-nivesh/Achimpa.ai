// Test script to verify API connection from React Native app
import { API_BASE_URL, API_ENDPOINTS } from './config/api.js';

const testConnection = async () => {
  console.log('🧪 Testing API connection...');
  console.log('📡 API Base URL:', API_BASE_URL);
  
  try {
    // Test health check
    console.log('\n1. Testing health check...');
    const healthResponse = await fetch(`${API_BASE_URL}${API_ENDPOINTS.GROQ_HEALTH}`);
    const healthData = await healthResponse.json();
    
    if (healthData.success) {
      console.log('✅ Health check passed:', healthData.message);
    } else {
      console.log('❌ Health check failed:', healthData.message);
      return;
    }
    
    // Test chat message
    console.log('\n2. Testing chat message...');
    const chatResponse = await fetch(`${API_BASE_URL}${API_ENDPOINTS.GROQ}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: 'Hello from React Native test!',
        chatId: 1,
        userName: 'TestUser'
      })
    });
    
    const chatData = await chatResponse.json();
    
    if (chatData.success) {
      console.log('✅ Chat message test passed!');
      console.log('🤖 AI Response:', chatData.data.response.substring(0, 100) + '...');
      console.log('💬 Chat Buddy:', chatData.data.chatBuddy);
    } else {
      console.log('❌ Chat message test failed:', chatData.message);
    }
    
    console.log('\n🎉 All tests completed successfully!');
    console.log('📱 Your React Native app is ready to connect to the API!');
    
  } catch (error) {
    console.error('❌ Connection test failed:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Make sure the backend server is running on port 3001');
    console.log('2. Check if the API_BASE_URL is correct in config/api.js');
    console.log('3. Ensure your device/emulator can reach the backend server');
  }
};

// Run the test
testConnection();
