import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { MessageBubble } from '../components/MessageBubble';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useAuth } from '../hooks/useAuth';
import { useSocket } from '../hooks/useSocket';
import { get, post } from '../services/api';
import { ENDPOINTS, COLORS, VALIDATION } from '../utils/constants';

export const ChatScreen = ({ route }) => {
  const { conversationId, otherUser, event } = route.params;
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const flatListRef = useRef(null);
  const { user } = useAuth();
  const { onNewMessage, removeListener } = useSocket();

  useEffect(() => {
    loadMessages();
    setupMessageListener();

    return () => {
      removeListener('newMessage');
    };
  }, []);

  const loadMessages = async () => {
    try {
      const response = await get(ENDPOINTS.MESSAGES.MESSAGES(conversationId));
      setMessages(response.messages || []);
    } catch (error) {
      console.error('Error loading messages:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const setupMessageListener = () => {
    onNewMessage((data) => {
      if (data.conversationId === conversationId) {
        setMessages((prev) => [data.message, ...prev]);
      }
    });
  };

  const handleSend = async () => {
    if (!inputText.trim() || isSending) return;

    if (inputText.length > VALIDATION.MAX_MESSAGE_LENGTH) {
      alert(`Message must be less than ${VALIDATION.MAX_MESSAGE_LENGTH} characters`);
      return;
    }

    try {
      setIsSending(true);
      const messageText = inputText.trim();
      setInputText('');

      const response = await post(ENDPOINTS.MESSAGES.SEND, {
        conversationId,
        recipientId: otherUser.id || otherUser._id,
        text: messageText,
        eventId: event?.id || event?._id,
      });

      if (response.message) {
        setMessages((prev) => [response.message, ...prev]);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      alert(error.message || 'Failed to send message');
      setInputText(inputText); // Restore input
    } finally {
      setIsSending(false);
    }
  };

  const renderMessage = ({ item }) => {
    const isOwnMessage = item.senderId === user?.id || item.senderId === user?._id;
    
    return (
      <MessageBubble
        message={item}
        isOwnMessage={isOwnMessage}
        user={isOwnMessage ? user : otherUser}
      />
    );
  };

  if (isLoading) {
    return <LoadingSpinner text="Loading messages..." />;
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item, index) => item.id || item._id || index.toString()}
        renderItem={renderMessage}
        inverted
        contentContainerStyle={styles.messageList}
        ListEmptyComponent={() => (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateIcon}>💬</Text>
            <Text style={styles.emptyStateText}>
              No messages yet. Say hi!
            </Text>
          </View>
        )}
      />

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Type a message..."
          multiline
          maxLength={VALIDATION.MAX_MESSAGE_LENGTH}
          editable={!isSending}
        />
        <TouchableOpacity
          style={[
            styles.sendButton,
            (!inputText.trim() || isSending) && styles.sendButtonDisabled,
          ]}
          onPress={handleSend}
          disabled={!inputText.trim() || isSending}
        >
          <Text style={styles.sendButtonText}>
            {isSending ? '...' : '➤'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  messageList: {
    paddingVertical: 8,
    flexGrow: 1,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.light,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 8,
    maxHeight: 100,
    fontSize: 16,
    color: COLORS.text,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: COLORS.textSecondary,
  },
  sendButtonText: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: 'bold',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    transform: [{ scaleY: -1 }], // Flip because list is inverted
  },
  emptyStateIcon: {
    fontSize: 60,
    marginBottom: 16,
  },
  emptyStateText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
