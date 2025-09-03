import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, SafeAreaView, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DebugMessage } from '../services/BLEService';

interface LogsScreenProps {
  messages: DebugMessage[];
  onClear: () => void;
}

const LogsScreen: React.FC<LogsScreenProps> = ({ messages, onClear }) => {
  const insets = useSafeAreaInsets();
  const [filterType, setFilterType] = useState<'all' | 'error' | 'warning' | 'info'>('all');
  const [searchText, setSearchText] = useState('');
  const [autoScroll, setAutoScroll] = useState(true);
  const scrollViewRef = useRef<ScrollView>(null);

  const getMessageColor = (type: string) => {
    switch (type) {
      case 'error': return '#F44336';
      case 'warning': return '#FF9800';
      case 'info': return '#4CAF50';
      default: return '#FFFFFF';
    }
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString();
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString();
  };

  const filteredMessages = messages.filter(message => {
    const matchesType = filterType === 'all' || message.type === filterType;
    const matchesSearch = searchText === '' || 
      message.message.toLowerCase().includes(searchText.toLowerCase());
    return matchesType && matchesSearch;
  });

  const getMessageCountByType = (type: string) => {
    return messages.filter(msg => msg.type === type).length;
  };

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (autoScroll && scrollViewRef.current) {
      scrollViewRef.current.scrollToEnd({ animated: true });
    }
  }, [messages, autoScroll]);

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#1E1E1E" />
      <SafeAreaView style={[styles.container, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 12 }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Debug Logs</Text>
        <View style={styles.messageCounts}>
          <View style={styles.countBadge}>
            <Text style={[styles.countText, { color: '#F44336' }]}>
              {getMessageCountByType('error')} Errors
            </Text>
          </View>
          <View style={styles.countBadge}>
            <Text style={[styles.countText, { color: '#FF9800' }]}>
              {getMessageCountByType('warning')} Warnings
            </Text>
          </View>
          <View style={styles.countBadge}>
            <Text style={[styles.countText, { color: '#4CAF50' }]}>
              {getMessageCountByType('info')} Info
            </Text>
          </View>
        </View>
      </View>
      
      <View style={styles.controls}>
        <View style={styles.filterContainer}>
          <Text style={styles.filterLabel}>Filter:</Text>
          <View style={styles.filterButtons}>
            {['all', 'error', 'warning', 'info'].map(type => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.filterButton,
                  filterType === type && styles.filterButtonActive
                ]}
                onPress={() => setFilterType(type as any)}
              >
                <Text style={[
                  styles.filterButtonText,
                  filterType === type && styles.filterButtonTextActive
                ]}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.actionContainer}>
          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              value={searchText}
              onChangeText={setSearchText}
              placeholder="Search messages..."
              placeholderTextColor="#666666"
            />
          </View>
          
          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={[styles.actionButton, autoScroll && styles.actionButtonActive]} 
              onPress={() => setAutoScroll(!autoScroll)}
            >
              <Text style={[styles.actionButtonText, autoScroll && styles.actionButtonTextActive]}>
                Auto-scroll
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.clearButton} onPress={onClear}>
              <Text style={styles.clearButtonText}>Clear All</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
      
      <View style={styles.messagesHeader}>
        <Text style={styles.messagesHeaderText}>
          Showing {filteredMessages.length} of {messages.length} messages
        </Text>
      </View>
      
      <ScrollView 
        ref={scrollViewRef}
        style={styles.messagesContainer}
        showsVerticalScrollIndicator={true}
        contentContainerStyle={styles.messagesContent}
      >
        {filteredMessages.length === 0 ? (
          <Text style={styles.noMessages}>
            {searchText ? 'No messages match your search' : 'No debug messages'}
          </Text>
        ) : (
          filteredMessages.map((message, index) => (
            <View key={index} style={styles.messageRow}>
              <View style={styles.messageHeader}>
                <Text style={styles.timestamp}>
                  {formatDate(message.timestamp)} {formatTime(message.timestamp)}
                </Text>
                <View style={[
                  styles.typeBadge,
                  { backgroundColor: getMessageColor(message.type) }
                ]}>
                  <Text style={styles.typeBadgeText}>
                    {message.type.toUpperCase()}
                  </Text>
                </View>
              </View>
              <Text style={styles.messageText}>
                {message.message}
              </Text>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E1E1E',
  },
  header: {
    backgroundColor: '#2C2C2C',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333333',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  messageCounts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  countBadge: {
    marginRight: 12,
    marginBottom: 4,
  },
  countText: {
    fontSize: 12,
    fontWeight: '500',
  },
  controls: {
    padding: 16,
    backgroundColor: '#2C2C2C',
    borderBottomWidth: 1,
    borderBottomColor: '#444444',
  },
  filterContainer: {
    marginBottom: 12,
  },
  filterLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    marginBottom: 8,
  },
  filterButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#1E1E1E',
    borderRadius: 4,
    marginRight: 8,
    marginBottom: 4,
  },
  filterButtonActive: {
    backgroundColor: '#FF6B35',
  },
  filterButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
  },
  filterButtonTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  actionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  searchContainer: {
    flex: 1,
    marginRight: 8,
  },
  searchInput: {
    backgroundColor: '#1E1E1E',
    color: '#FFFFFF',
    fontSize: 14,
    padding: 8,
    borderRadius: 4,
  },
  buttonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#1E1E1E',
    borderRadius: 4,
    marginRight: 8,
  },
  actionButtonActive: {
    backgroundColor: '#4CAF50',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  actionButtonTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#F44336',
    borderRadius: 4,
  },
  clearButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  messagesHeader: {
    padding: 12,
    backgroundColor: '#1E1E1E',
    borderBottomWidth: 1,
    borderBottomColor: '#333333',
  },
  messagesHeaderText: {
    color: '#B0B0B0',
    fontSize: 12,
  },
  messagesContainer: {
    flex: 1,
    backgroundColor: '#1E1E1E',
  },
  messagesContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  noMessages: {
    color: '#666666',
    textAlign: 'center',
    fontStyle: 'italic',
    paddingVertical: 20,
  },
  messageRow: {
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#333333',
  },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  timestamp: {
    color: '#888888',
    fontSize: 10,
  },
  typeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
  },
  typeBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: 'bold',
  },
  messageText: {
    color: '#FFFFFF',
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'monospace',
  },
});

export default LogsScreen;