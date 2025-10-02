// Groq API Service for React Native - Achimpa.ai
// This service handles all communication with the Groq-powered backend

// Use hard-coded local default for reliable device testing; can be overridden later
const DEFAULT_LOCAL_API = 'http://10.61.136.25:3001/api';
import { API_BASE_URL, API_ENDPOINTS, AI_MODELS } from '../config/api';
import { debugNetwork } from '../debug-config';

class GroqService {
  constructor() {
    // Prefer configured API_BASE_URL; otherwise fall back to local default
    this.baseURL = API_BASE_URL || DEFAULT_LOCAL_API;
  }

  /**
   * Generate a unique conversation ID
   */
  generateConversationId() {
    return `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Health check - Test if the Groq API is working
   */
  async healthCheck() {
    try {
      const url = `${this.baseURL}${API_ENDPOINTS.GROQ_HEALTH}`;
      debugNetwork(url, 'GET');
      
      const response = await fetch(url);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Health check failed');
      }
      
      return data;
    } catch (error) {
      console.error('Health check failed:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Get available AI models
   */
  async getModels() {
    try {
      const response = await fetch(`${this.baseURL}${API_ENDPOINTS.GROQ_MODELS}`);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to get models');
      }
      
      return data.models;
    } catch (error) {
      console.error('Failed to get models:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Send a message to a specific chat buddy and get AI response
   * @param {string} message - User message
   * @param {number} chatId - Chat buddy ID (1-5)
   * @param {string} userName - User's name
   * @param {string} conversationId - Conversation ID (optional)
   * @param {string} model - AI model to use (optional)
   */
  async sendMessage(message, chatId = 1, userName = 'User', conversationId = null, model = AI_MODELS.DEFAULT) {
    try {
      if (!message || !message.trim()) {
        throw new Error('Message cannot be empty');
      }

      const requestBody = {
        message: message.trim(),
        chatId: chatId,
        userName: userName,
        model: model
      };

      // Add conversation ID if provided
      if (conversationId) {
        requestBody.conversationId = conversationId;
      }

      const response = await fetch(`${this.baseURL}${API_ENDPOINTS.GROQ}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to send message');
      }

      return data.data;
    } catch (error) {
      console.error('Failed to send message:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Send a message with streaming response (simplified for React Native)
   * Note: This is a simplified version that doesn't actually stream but provides the same interface
   * @param {string} message - User message
   * @param {string} conversationId - Conversation ID
   * @param {function} onChunk - Callback for response chunks (called once with full response)
   * @param {string} model - AI model to use
   * @param {string} systemPrompt - System prompt (not used, personality is based on chatId)
   */
  async sendMessageStream(message, conversationId, onChunk, model = 'llama-3.3-70b-versatile', systemPrompt = null) {
    try {
      // Extract chatId from conversationId or default to 1
      const chatId = conversationId ? parseInt(conversationId.split('_')[2]) || 1 : 1;
      
      const response = await this.sendMessage(message, chatId, 'User', conversationId, model);
      
      // Simulate streaming by calling onChunk with the full response
      if (onChunk && response.response) {
        onChunk(response.response);
      }
      
      return response;
    } catch (error) {
      console.error('Failed to stream message:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Clear conversation history
   * @param {string} conversationId - Conversation ID to clear
   */
  async clearConversation(conversationId) {
    try {
      if (!conversationId) {
        throw new Error('Conversation ID is required');
      }

      const response = await fetch(`${this.baseURL}/groq?conversationId=${conversationId}`, {
        method: 'DELETE'
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to clear conversation');
      }

      return data;
    } catch (error) {
      console.error('Failed to clear conversation:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Get chat buddy information
   * @param {number} chatId - Chat buddy ID (1-5)
   */
  getChatBuddyInfo(chatId) {
    const chatBuddies = {
      1: {
        id: 1,
        name: 'Nivja',
        personality: 'Cheerful & Helpful',
        description: 'Optimistic, friendly, and always ready to help',
        color: '#FFC107',
        emoji: '🌟'
      },
      2: {
        id: 2,
        name: 'Asti',
        personality: 'Energetic & Creative',
        description: 'Enthusiastic, innovative, and loves brainstorming',
        color: '#E53057',
        emoji: '✨'
      },
      3: {
        id: 3,
        name: 'Tahsu',
        personality: 'Thoughtful & Analytical',
        description: 'Provides well-reasoned responses and deep insights',
        color: '#3B96D2',
        emoji: '🧠'
      },
      4: {
        id: 4,
        name: 'Adi',
        personality: 'Professional & Efficient',
        description: 'Direct, helpful, and business-focused',
        color: '#37474F',
        emoji: '🚀'
      },
      5: {
        id: 5,
        name: 'Anim',
        personality: 'Playful & Imaginative',
        description: 'Fun, creative, and brings joy to conversations',
        color: '#2473FE',
        emoji: '🎉'
      }
    };

    return chatBuddies[chatId] || chatBuddies[1];
  }

  /**
   * Get all chat buddies
   */
  getAllChatBuddies() {
    return [1, 2, 3, 4, 5].map(id => this.getChatBuddyInfo(id));
  }

  /**
   * Handle API errors consistently
   */
  handleError(error) {
    if (error.response) {
      return {
        message: error.response.data?.message || 'Server error occurred',
        status: error.response.status,
        details: error.response.data?.details || null,
      };
    } else if (error.request) {
      return {
        message: 'No response from server. Check your internet connection.',
        status: 0,
        details: 'Network error'
      };
    } else {
      return {
        message: error.message || 'An unexpected error occurred',
        status: -1,
        details: error.stack || null
      };
    }
  }

  async testConnection() {
    try {
      const response = await fetch(`${this.baseURL}/groq`);
      const data = await response.json();
      
      return {
        connected: response.ok,
        status: response.status,
        message: data.message || 'Connection test completed',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        connected: false,
        status: 0,
        message: 'Failed to connect to backend',
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  setBaseURL(url) {
    this.baseURL = url;
  }

  getBaseURL() {
    return this.baseURL;
  }
}
export default new GroqService();
