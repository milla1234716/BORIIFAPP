import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { DebugMessage } from '../services/BLEService';

interface EnhancedDebugPanelProps {
  messages: DebugMessage[];
  onClear: () => void;
}

const EnhancedDebugPanel: React.FC<EnhancedDebugPanelProps> = ({ messages, onClear }) => {
  const [expanded, setExpanded] = useState(false);
  const [filterType, setFilterType] = useState<'all' | 'error' | 'warning' | 'info'>('all');
  const [searchText, setSearchText] = useState('');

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

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.header}
        onPress={() => setExpanded(!expanded)}
      >
        <View style={styles.headerLeft}>
          <Text style={styles.headerText}>
            Debug Console
          </Text>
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
        <Text style={styles.expandIcon}>
          {expanded ? '▼' : '▶'}
        </Text>
      </TouchableOpacity>
      
      {expanded && (
        <View style={styles.content}>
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

            <View style={styles.searchContainer}>
              <TextInput
                style={styles.searchInput}
                value={searchText}
                onChangeText={setSearchText}
                placeholder="Search messages..."
                placeholderTextColor="#666666"
              />
              <TouchableOpacity style={styles.clearButton} onPress={onClear}>
                <Text style={styles.clearButtonText}>Clear All</Text>
              </TouchableOpacity>
            </View>
          </View>
          
          <View style={styles.messagesHeader}>
            <Text style={styles.messagesHeaderText}>
              Showing {filteredMessages.length} of {messages.length} messages
            </Text>
          </View>
          
          <ScrollView 
            style={styles.messagesContainer}
            showsVerticalScrollIndicator={true}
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
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1E1E1E',
    borderRadius: 8,
    marginTop: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#333333',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#2C2C2C',
  },
  headerLeft: {
    flex: 1,
  },
  headerText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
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
  expandIcon: {
    color: '#FFFFFF',
    fontSize: 14,
  },
  content: {
    maxHeight: 400,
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#1E1E1E',
    color: '#FFFFFF',
    fontSize: 14,
    padding: 8,
    borderRadius: 4,
    marginRight: 8,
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
    backgroundColor: '#1E1E1E',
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

export default EnhancedDebugPanel;