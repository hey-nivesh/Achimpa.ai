import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View, Dimensions } from 'react-native';
import { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import chatFaceData from '../../constants/chatFaceData';

const HomeScreen = () => {
  const router = useRouter();
  const [chatData, setChatData] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [imageErrors, setImageErrors] = useState({});

  useEffect(() => {
    setChatData(chatFaceData);
    setSelectedChat(chatFaceData[0]);
  }, []);

  const onChatFacePress = (id) => {
    setSelectedChat(chatData[id - 1]);
  };

  const handleImageError = (id) => {
    setImageErrors(prev => ({ ...prev, [id]: true }));
  };

  const renderFallbackAvatar = (name, primary) => (
    <View style={[styles.fallbackAvatar, { backgroundColor: primary }]}>
      <Text style={styles.fallbackText}>{name.charAt(0).toUpperCase()}</Text>
    </View>
  );

  const handleChatPress = () => {
    if (selectedChat) {
      router.push({
        pathname: '/chat',
        params: { selectedChat: JSON.stringify(selectedChat) }
      });
    }
  };

  return (
    <LinearGradient
      colors={['#F8F9FA', '#E8EAF6']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Chat Buddies</Text>
          <Text style={styles.headerSubtitle}>Choose your AI companion</Text>
        </View>

        <View style={[styles.mainChatCard, { 
          shadowColor: selectedChat?.primary || '#000',
        }]}>
          <LinearGradient
            colors={[selectedChat?.primary || '#6C63FF', selectedChat?.secondary || '#9D8FFF']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradientBackground}
          >
            <View style={styles.mainImageContainer}>
              {imageErrors[selectedChat?.id] ? (
                renderFallbackAvatar(selectedChat?.name, '#FFFFFF')
              ) : (
                <Image
                  source={{ uri: selectedChat?.image }}
                  style={styles.mainImage}
                  resizeMode="contain"
                  onError={() => handleImageError(selectedChat?.id)}
                />
              )}
            </View>
            
            <View style={styles.chatInfoContainer}>
              <Text style={styles.greetingText}>Hello! 👋</Text>
              <Text style={styles.nameText}>I am {selectedChat?.name}</Text>
              <Text style={styles.helpText}>How can I help you today?</Text>
            </View>
          </LinearGradient>
        </View>

        <View style={styles.selectionContainer}>
          <Text style={styles.selectionTitle}>Select Your Buddy</Text>
          
          <FlatList
            data={chatData}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.listContainer}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => onChatFacePress(item.id)}
                style={[
                  styles.buddyCard,
                  selectedChat?.id === item.id && styles.selectedBuddyCard,
                  { borderColor: item.primary }
                ]}
                activeOpacity={0.7}
              >
                <View style={[
                  styles.buddyImageContainer,
                  selectedChat?.id === item.id && { 
                    backgroundColor: item.primary + '20',
                    borderColor: item.primary 
                  }
                ]}>
                  {imageErrors[item.id] ? (
                    renderFallbackAvatar(item.name, item.primary)
                  ) : (
                    <Image
                      source={{ uri: item.image }}
                      style={styles.buddyImage}
                      resizeMode="contain"
                      onError={() => handleImageError(item.id)}
                    />
                  )}
                </View>
                <Text style={[
                  styles.buddyName,
                  selectedChat?.id === item.id && { 
                    color: item.primary,
                    fontWeight: '700'
                  }
                ]}>
                  {item.name}
                </Text>
                {selectedChat?.id === item.id && (
                  <View style={[styles.selectedIndicator, { backgroundColor: item.primary }]} />
                )}
              </TouchableOpacity>
            )}
          />
        </View>

        <TouchableOpacity 
          style={[styles.chatButton, { backgroundColor: selectedChat?.primary }]}
          activeOpacity={0.8}
          onPress={handleChatPress}
        >
          <Text style={styles.chatButtonText}>Let's Chat 💬</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    marginTop: 20,
    marginBottom: 30,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1A1A2E',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#6B7280',
  },
  mainChatCard: {
    borderRadius: 30,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 15,
    marginBottom: 30,
  },
  gradientBackground: {
    padding: 30,
    alignItems: 'center',
  },
  mainImageContainer: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 5,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  mainImage: {
    width: 160,
    height: 160,
  },
  chatInfoContainer: {
    alignItems: 'center',
  },
  greetingText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 5,
  },
  nameText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
  },
  helpText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
  },
  selectionContainer: {
    marginBottom: 20,
  },
  selectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A2E',
    marginBottom: 15,
    marginLeft: 5,
  },
  listContainer: {
    paddingVertical: 10,
  },
  buddyCard: {
    alignItems: 'center',
    marginRight: 20,
    padding: 10,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: '#FFFFFF',
    width: 90,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  selectedBuddyCard: {
    borderWidth: 3,
    transform: [{ scale: 1.05 }],
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  buddyImageContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  buddyImage: {
    width: 50,
    height: 50,
  },
  buddyName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4B5563',
    textAlign: 'center',
  },
  selectedIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 5,
  },
  fallbackAvatar: {
    width: '100%',
    height: '100%',
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fallbackText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  chatButton: {
    paddingVertical: 18,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    marginBottom: 20,
  },
  chatButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default HomeScreen;