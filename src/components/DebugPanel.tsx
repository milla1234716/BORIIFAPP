import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { DebugMessage } from '../services/BLEService';

interface DebugPanelProps {
  messages: DebugMessage[];
  onClear: () => void;
}

const DebugPanel: React.FC<DebugPanelProps> = ({ messages, onClear }) => {
  const [expanded, setExpanded] = useState(false);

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

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.header}
        onPress={() => setExpanded(!expanded)}
      >
        <Text style={styles.headerText}>
          Debug Messages ({messages.length})
        </Text>
        <Text style={styles.expandIcon}>
          {expanded ? '▼' : '▶'}
        </Text>
      </TouchableOpacity>
      
      {expanded && (
        <View style={styles.content}>
          <View style={styles.controls}>
            <TouchableOpacity style={styles.clearButton} onPress={onClear}>
              <Text style={styles.clearButtonText}>Clear</Text>
            </TouchableOpacity>
          </View>
          
          <ScrollView 
            style={styles.messagesContainer}
            showsVerticalScrollIndicator={true}
          >
            {messages.length === 0 ? (
              <Text style={styles.noMessages}>No debug messages</Text>
            ) : (
              messages.map((message, index) => (
                <View key={index} style={styles.messageRow}>
                  <Text style={styles.timestamp}>
                    {formatTime(message.timestamp)}
                  </Text>
                  <Text 
                    style={[
                      styles.messageText,
                      { color: getMessageColor(message.type) }
                    ]}
                  >
                    [{message.type.toUpperCase()}] {message.message}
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
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#2C2C2C',
  },
  headerText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  expandIcon: {
    color: '#FFFFFF',
    fontSize: 14,
  },
  content: {
    maxHeight: 300,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 8,
    backgroundColor: '#2C2C2C',
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#FF6B35',
    borderRadius: 4,
  },
  clearButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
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
    marginBottom: 8,
  },
  timestamp: {
    color: '#888888',
    fontSize: 10,
    marginBottom: 2,
  },
  messageText: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'monospace',
  },
});

export default DebugPanel;