// Debug Configuration for Achimpa.ai
// Use this to test different API configurations

export const DEBUG_CONFIG = {
  // Your computer's IP address (for real device)
  COMPUTER_IP: '10.61.136.25',
  
  // Backend port
  BACKEND_PORT: '3001',
  
  // API URLs for different scenarios
  API_URLS: {
    LOCALHOST: 'http://localhost:3001/api',           // For simulators
    ANDROID_EMULATOR: 'http://10.0.2.2:3001/api',    // For Android emulator
    REAL_DEVICE: 'http://10.61.136.25:3001/api',     // For real device (USB debugging)
    NETWORK: 'http://10.61.136.25:3001/api'          // For devices on same network
  },
  
  // Current configuration
  CURRENT_MODE: 'REAL_DEVICE',
  
  // Debug settings
  ENABLE_CONSOLE_LOGS: true,
  ENABLE_NETWORK_LOGS: true,
  CONNECTION_TIMEOUT: 10000, // 10 seconds
};

// Get current API URL based on mode
export const getCurrentApiUrl = () => {
  return DEBUG_CONFIG.API_URLS[DEBUG_CONFIG.CURRENT_MODE];
};

// Test URLs
export const TEST_URLS = {
  HEALTH_CHECK: `${getCurrentApiUrl()}/groq?action=health`,
  CHAT_ENDPOINT: `${getCurrentApiUrl()}/groq`,
  MODELS_ENDPOINT: `${getCurrentApiUrl()}/groq?action=models`
};

// Network debugging helper
export const debugNetwork = (url, method = 'GET', body = null) => {
  if (DEBUG_CONFIG.ENABLE_NETWORK_LOGS) {
    console.log(`🌐 Network Request: ${method} ${url}`);
    if (body) {
      console.log('📤 Request Body:', JSON.stringify(body, null, 2));
    }
  }
};

// Connection test helper
export const testConnection = async () => {
  const testUrl = TEST_URLS.HEALTH_CHECK;
  console.log('🧪 Testing connection to:', testUrl);
  
  try {
    const response = await fetch(testUrl, {
      method: 'GET',
      timeout: DEBUG_CONFIG.CONNECTION_TIMEOUT
    });
    
    const data = await response.json();
    console.log('✅ Connection test successful:', data);
    return { success: true, data };
  } catch (error) {
    console.error('❌ Connection test failed:', error.message);
    return { success: false, error: error.message };
  }
};
