// API Configuration for Achimpa.ai React Native App
// Resolve localhost correctly across platforms (Android emulator, iOS simulator, Web)
import { Platform } from 'react-native';

// Determine the correct host for local development
// - Android Emulator uses 10.0.2.2 to reach the host machine
// - iOS Simulator and Web can use localhost
// - For physical devices, replace with your LAN IP (e.g., 192.168.x.x)
// Allow overriding via Expo public env vars for real devices
const ENV_HOST = process.env.EXPO_PUBLIC_API_HOST;
const ENV_PORT = process.env.EXPO_PUBLIC_API_PORT || '3001';

const LOCAL_DEV_HOST = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';

// Base API URL (update to your LAN IP if testing on real device)
export const API_BASE_URL = `http://${ENV_HOST || LOCAL_DEV_HOST}:${ENV_PORT}/api`;

// For different environments, update this URL:
// - Android Emulator: 'http://10.0.2.2:3001/api'
// - iOS Simulator: 'http://localhost:3001/api'  
// - Real Device: 'http://YOUR_IP_ADDRESS:3001/api'
// - Production: 'https://your-app.vercel.app/api'

// Available API endpoints
export const API_ENDPOINTS = {
  GROQ: '/groq',
  GROQ_HEALTH: '/groq?action=health',
  GROQ_MODELS: '/groq?action=models',
  HELLO: '/hello'
};

// Chat buddy configurations
export const CHAT_BUDDIES = {
  1: { name: 'Nivja', personality: 'Cheerful & Helpful', color: '#FFC107' },
  2: { name: 'Asti', personality: 'Energetic & Creative', color: '#E53057' },
  3: { name: 'Tahsu', personality: 'Thoughtful & Analytical', color: '#3B96D2' },
  4: { name: 'Adi', personality: 'Professional & Efficient', color: '#37474F' },
  5: { name: 'Anim', personality: 'Playful & Imaginative', color: '#2473FE' }
};

// AI Model configurations
export const AI_MODELS = {
  DEFAULT: 'llama-3.3-70b-versatile',
  FAST: 'llama-3.1-8b-instant',
  SMART: 'llama-3.1-70b-versatile'
};
