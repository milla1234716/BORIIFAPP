import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, SafeAreaView, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DebugMessage, SensorData } from '../services/BLEService';
import { isSmallScreen, isTablet } from '../utils/responsive';

interface LogsScreenProps {
  messages: DebugMessage[];
  sensorData: SensorData;
  onClear: () => void;
}

const LogsScreen: React.FC<LogsScreenProps> = ({ messages, sensorData, onClear }) => {
  const insets = useSafeAreaInsets();
  const [filterType, setFilterType] = useState<'all' | 'error' | 'warning' | 'info'>('all');
  const [searchText, setSearchText] = useState('');
  const [autoScroll, setAutoScroll] = useState(true);
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());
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

  const toggleRowExpansion = (index: number) => {
    const newExpandedRows = new Set(expandedRows);
    if (expandedRows.has(index)) {
      newExpandedRows.delete(index);
    } else {
      newExpandedRows.add(index);
    }
    setExpandedRows(newExpandedRows);
  };

  const renderSensorData = () => (
    <View style={styles.sensorDataContainer}>
      <Text style={styles.sensorDataTitle}>Current Sensor Data:</Text>

      <View style={[
        styles.sensorDataGrid,
        isTablet() ? styles.tabletGrid : styles.phoneGrid
      ]}>
        <View style={[
          styles.sensorGroup,
          isTablet() && { width: '48%', marginRight: 8 }
        ]}>
          <Text style={styles.sensorGroupTitle}>Pressures (bars)</Text>
          <Text style={styles.sensorItem}>Jacket: {(sensorData.evaporatorPressure || 0).toFixed(1)}</Text>
          <Text style={styles.sensorItem}>Motor: {(sensorData.compressorPressure || 0).toFixed(1)}</Text>
          <Text style={styles.sensorItem}>Box: {(sensorData.condenserPressure || 0).toFixed(1)}</Text>
          <Text style={styles.sensorItem}>TXV: {(sensorData.expansionPressure || 0).toFixed(1)}</Text>
        </View>

        <View style={[
          styles.sensorGroup,
          isTablet() && { width: '48%', marginRight: 8 }
        ]}>
          <Text style={styles.sensorGroupTitle}>Temperatures (°F)</Text>
          <Text style={styles.sensorItem}>Jacket: {(sensorData.temp1 || 0).toFixed(1)}</Text>
          <Text style={styles.sensorItem}>Motor: {(sensorData.temp2 || 0).toFixed(1)}</Text>
          <Text style={styles.sensorItem}>Box: {(sensorData.temp3 || 0).toFixed(1)}</Text>
          <Text style={styles.sensorItem}>TXV: {(sensorData.temp4 || 0).toFixed(1)}</Text>
        </View>

        <View style={[
          styles.sensorGroup,
          isTablet() && { width: '48%', marginRight: 8 }
        ]}>
          <Text style={styles.sensorGroupTitle}>System Status</Text>
          <Text style={styles.sensorItem}>Battery: {(sensorData.battery || 0).toFixed(0)}%</Text>
          <Text style={styles.sensorItem}>Motor RPM: {(sensorData.motorRPM || 0).toFixed(0)}</Text>
          <Text style={styles.sensorItem}>System State: {sensorData.systemState || 'unknown'}</Text>
          <Text style={styles.sensorItem}>Valve Position: {(sensorData.valvePosition || 0).toFixed(0)}</Text>
          <Text style={styles.sensorItem}>Sensor OK: {sensorData.sensorOk ? 'Yes' : 'No'}</Text>
          <Text style={styles.sensorItem}>Condenser Fan: {sensorData.condenserFanOn ? 'On' : 'Off'}</Text>
          <Text style={styles.sensorItem}>System Started: {sensorData.systemStarted ? 'Yes' : 'No'}</Text>
          <Text style={styles.sensorItem}>System Complete: {sensorData.systemComplete ? 'Yes' : 'No'}</Text>
        </View>

        {sensorData.alarmMessage && (
          <View style={[
            styles.sensorGroup,
            isTablet() && { width: '48%', marginRight: 8 }
          ]}>
            <Text style={styles.sensorGroupTitle}>Alarms</Text>
            <Text style={styles.sensorItem}>Alarm: {sensorData.alarmMessage}</Text>
            <Text style={styles.sensorItem}>Shutting Down: {sensorData.isShuttingDown ? 'Yes' : 'No'}</Text>
          </View>
        )}
      </View>
    </View>
  );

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
            <TouchableOpacity
              key={index}
              style={[
                styles.messageRow,
                expandedRows.has(index) && styles.messageRowExpanded
              ]}
              onPress={() => toggleRowExpansion(index)}
              activeOpacity={0.7}
            >
              <View style={styles.messageHeader}>
                <Text style={styles.timestamp}>
                  {formatDate(message.timestamp)} {formatTime(message.timestamp)}
                </Text>
                <View style={styles.messageHeaderRight}>
                  <View style={[
                    styles.typeBadge,
                    { backgroundColor: getMessageColor(message.type) }
                  ]}>
                    <Text style={styles.typeBadgeText}>
                      {message.type.toUpperCase()}
                    </Text>
                  </View>
                  <Text style={styles.expandIndicator}>
                    {expandedRows.has(index) ? '▼' : '▶'}
                  </Text>
                </View>
              </View>
              <Text style={styles.messageText}>
                {message.message}
              </Text>
              {expandedRows.has(index) && (
                <View style={styles.expandedContent}>
                  {renderSensorData()}
                </View>
              )}
            </TouchableOpacity>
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
    borderRadius: 4,
  },
  messageRowExpanded: {
    backgroundColor: '#2A2A2A',
    padding: 8,
    marginBottom: 16,
  },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  messageHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  expandIndicator: {
    color: '#FFFFFF',
    fontSize: 12,
    marginLeft: 8,
    fontWeight: 'bold',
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
  expandedContent: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#444444',
  },
  sensorDataContainer: {
    backgroundColor: '#1A1A1A',
    borderRadius: 6,
    padding: 12,
  },
  sensorDataTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  sensorDataGrid: {
    // Container for sensor groups
  },
  phoneGrid: {
    flexDirection: 'column',
  },
  tabletGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  sensorGroup: {
    marginBottom: 12,
  },
  sensorGroupTitle: {
    color: '#FF6B35',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#333333',
    paddingBottom: 2,
  },
  sensorItem: {
    color: '#FFFFFF',
    fontSize: 11,
    lineHeight: 16,
    paddingLeft: 8,
    fontFamily: 'monospace',
  },
});

export default LogsScreen;