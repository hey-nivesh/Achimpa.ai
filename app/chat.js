import { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  ActivityIndicator,
  StyleSheet,
  Alert 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import groqService from '../services/groqService';

const ChatScreen = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const selectedChat = params.selectedChat ? JSON.parse(params.selectedChat) : null;
  
  const [conversationId, setConversationId] = useState('');
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('connecting');

  useEffect(() => {
    setConversationId(groqService.generateConversationId());
    
    testConnection();
  }, []);

  const testConnection = async () => {
    try {
      setConnectionStatus('connecting');
      console.log('🔄 Testing connection to AI service...');
      
      const health = await groqService.healthCheck();
      console.log('✅ Backend connected successfully:', health);
      setConnectionStatus('connected');
      
      if (selectedChat) {
        setMessages([{
          role: 'assistant',
          content: `Hello! I'm ${selectedChat.name} 😊 How can I help you today?`
        }]);
      }
    } catch (error) {
      console.error('❌ Backend connection failed:', error);
      setConnectionStatus('error');
      
      setMessages([{
        role: 'error',
        content: `Connection failed: ${error.message || 'Unable to connect to AI service'}. Please check your internet connection and try again.`
      }]);
      
      Alert.alert(
        'Connection Error',
        `Failed to connect to AI service.\n\nError: ${error.message || 'Network error'}\n\nPlease make sure:\n1. Backend server is running\n2. Your device is connected to the same network\n3. Firewall allows the connection`,
        [
          { text: 'Retry', onPress: testConnection },
          { text: 'OK' }
        ]
      );
    }
  };

  const handleSendMessage = async () => {
    if (!message.trim()) return;
    if (connectionStatus !== 'connected') {
      Alert.alert('Connection Error', 'Please wait for the connection to be established.');
      return;
    }

    const userMessage = message;
    setMessage('');
    setLoading(true);

    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);

    try {
      const response = await groqService.sendMessage(
        userMessage,
        selectedChat?.id || 1,
        'User',
        conversationId,
        'llama-3.3-70b-versatile'
      );

      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: response.response 
      }]);
      
      if (response.conversationId && response.conversationId !== conversationId) {
        setConversationId(response.conversationId);
      }
      
    } catch (error) {
      console.error('Error:', error);
      setMessages(prev => [...prev, { 
        role: 'error', 
        content: `Error: ${error.message || 'Failed to send message'}` 
      }]);
      
      Alert.alert(
        'Message Error',
        'Failed to send message. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = async () => {
    try {
      await groqService.clearConversation(conversationId);
      setMessages([{
        role: 'assistant',
        content: `Hello! I'm ${selectedChat?.name || 'your AI assistant'} 😊 How can I help you today?`
      }]);
      setConversationId(groqService.generateConversationId());
    } catch (error) {
      console.error('Error clearing chat:', error);
      Alert.alert('Error', 'Failed to clear chat history.');
    }
  };

  const handleGoBack = () => {
    router.back();
  };

  if (!selectedChat) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>No chat buddy selected</Text>
          <TouchableOpacity style={styles.backButton} onPress={handleGoBack}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={[styles.header, { backgroundColor: selectedChat.primary }]}>
        <TouchableOpacity style={styles.backButton} onPress={handleGoBack}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerText}>Chat with {selectedChat.name}</Text>
          <Text style={styles.connectionStatus}>
            {connectionStatus === 'connecting' && '🔄 Connecting...'}
            {connectionStatus === 'connected' && '🟢 Connected'}
            {connectionStatus === 'error' && '🔴 Connection Error'}
          </Text>
        </View>
        <TouchableOpacity style={styles.clearButton} onPress={handleClearChat}>
          <Text style={styles.clearButtonText}>Clear</Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.messagesContainer}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
      >
        {messages.map((msg, index) => (
          <View 
            key={index} 
            style={[
              styles.messageBubble,
              msg.role === 'user' ? styles.userBubble : 
              msg.role === 'error' ? styles.errorBubble : styles.aiBubble
            ]}
          >
            <Text style={styles.messageRole}>
              {msg.role === 'user' ? 'You' : 
               msg.role === 'error' ? 'Error' : selectedChat.name}
            </Text>
            <Text style={[
              styles.messageContent,
              msg.role === 'error' && styles.errorText
            ]}>
              {msg.content}
            </Text>
          </View>
        ))}
        
        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={selectedChat.primary} />
            <Text style={styles.loadingText}>{selectedChat.name} is typing...</Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.inputContainer}>
        <TextInput
          style={[
            styles.input,
            connectionStatus !== 'connected' && styles.inputDisabled
          ]}
          value={message}
          onChangeText={setMessage}
          placeholder={connectionStatus === 'connected' ? `Message ${selectedChat.name}...` : 'Connecting to AI...'}
          multiline
          maxLength={500}
          editable={connectionStatus === 'connected' && !loading}
          autoCorrect={true}
          autoCapitalize="sentences"
          returnKeyType="send"
          blurOnSubmit={false}
        />
        <TouchableOpacity 
          style={[
            styles.sendButton, 
            { backgroundColor: selectedChat.primary },
            (!message.trim() || loading || connectionStatus !== 'connected') && styles.sendButtonDisabled
          ]}
          onPress={handleSendMessage}
          disabled={!message.trim() || loading || connectionStatus !== 'connected'}
        >
          <Text style={styles.sendButtonText}>
            {loading ? '...' : 'Send'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    paddingTop: 10,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  connectionStatus: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 2,
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  clearButton: {
    padding: 8,
  },
  clearButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 15,
    paddingBottom: 20,
  },
  messageBubble: {
    padding: 12,
    marginVertical: 4,
    borderRadius: 16,
    maxWidth: '85%',
  },
  userBubble: {
    backgroundColor: '#007AFF',
    alignSelf: 'flex-end',
  },
  aiBubble: {
    backgroundColor: '#FFFFFF',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  errorBubble: {
    backgroundColor: '#FFE5E5',
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: '#FF6B6B',
  },
  messageRole: {
    fontWeight: '600',
    marginBottom: 4,
    fontSize: 12,
    color: '#8E8E93',
  },
  messageContent: {
    fontSize: 16,
    lineHeight: 22,
    color: '#000000',
  },
  errorText: {
    color: '#FF3B30',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#F2F2F7',
    padding: 12,
    borderRadius: 16,
    marginVertical: 4,
  },
  loadingText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#8E8E93',
    fontStyle: 'italic',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 15,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    padding: 12,
    borderRadius: 20,
    marginRight: 10,
    maxHeight: 100,
    fontSize: 16,
    backgroundColor: '#F8F8F8',
  },
  inputDisabled: {
    backgroundColor: '#F0F0F0',
    borderColor: '#D0D0D0',
    color: '#999999',
  },
  sendButton: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
    minWidth: 60,
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
});

export default ChatScreen;
