import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface SystemStatusCardProps {
  systemState: string;
  systemStarted: boolean;
  systemComplete: boolean;
  isShuttingDown: boolean;
}

const SystemStatusCard: React.FC<SystemStatusCardProps> = ({
  systemState,
  systemStarted,
  systemComplete,
  isShuttingDown,
}) => {
  const getStateDisplayName = (state: string): string => {
    switch (state) {
      case 'state1': return 'Initialization';
      case 'state2': return 'Startup';
      case 'state3': return 'Operation';
      case 'state4': return 'Running';
      case 'shutdown': return 'Shutdown';
      default: return 'Unknown';
    }
  };

  const getStateColor = (state: string): string => {
    if (isShuttingDown) return '#F44336'; // Red for shutdown
    switch (state) {
      case 'state1': return '#FF9800'; // Orange for initialization
      case 'state2': return '#2196F3'; // Blue for startup
      case 'state3': return '#4CAF50'; // Green for operation
      case 'state4': return '#4CAF50'; // Green for running
      case 'shutdown': return '#F44336'; // Red for shutdown
      default: return '#9E9E9E'; // Gray for unknown
    }
  };

  const getStateProgress = (state: string): number => {
    switch (state) {
      case 'state1': return 25;
      case 'state2': return 50;
      case 'state3': return 75;
      case 'state4': return 100;
      case 'shutdown': return 0;
      default: return 0;
    }
  };

  const states = [
    { key: 'state1', name: 'Init', active: systemState === 'state1' },
    { key: 'state2', name: 'Start', active: systemState === 'state2' },
    { key: 'state3', name: 'Op', active: systemState === 'state3' },
    { key: 'state4', name: 'Run', active: systemState === 'state4' },
  ];

  return (
    <View style={styles.card}>
      <Text style={styles.title}>System Status</Text>
      
      <View style={styles.statusContainer}>
        <View style={styles.stateInfo}>
          <Text style={[styles.stateName, { color: getStateColor(systemState) }]}>
            {getStateDisplayName(systemState)}
          </Text>
          <Text style={styles.stateDescription}>
            {systemComplete ? 'Complete' : systemStarted ? 'In Progress' : 'Waiting'}
          </Text>
        </View>
        
        <View style={[styles.statusIndicator, { backgroundColor: getStateColor(systemState) }]} />
      </View>

      {/* Progress Timeline */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View 
            style={[
              styles.progressFill, 
              { 
                width: `${getStateProgress(systemState)}%`,
                backgroundColor: getStateColor(systemState)
              }
            ]} 
          />
        </View>
        
        <View style={styles.stateSteps}>
          {states.map((state, index) => (
            <View key={state.key} style={styles.stepContainer}>
              <View style={[
                styles.stepDot,
                { 
                  backgroundColor: state.active 
                    ? getStateColor(systemState) 
                    : '#444444'
                }
              ]} />
              <Text style={[
                styles.stepLabel,
                { 
                  color: state.active ? '#FFFFFF' : '#888888'
                }
              ]}>
                {state.name}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {isShuttingDown && (
        <View style={styles.shutdownBanner}>
          <Text style={styles.shutdownText}>⚠️ System Shutdown In Progress</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#2C2C2C',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  stateInfo: {
    flex: 1,
  },
  stateName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  stateDescription: {
    fontSize: 14,
    color: '#B0B0B0',
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  progressContainer: {
    marginTop: 8,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#444444',
    borderRadius: 2,
    marginBottom: 12,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  stateSteps: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stepContainer: {
    alignItems: 'center',
  },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: 4,
  },
  stepLabel: {
    fontSize: 10,
    fontWeight: '500',
  },
  shutdownBanner: {
    backgroundColor: '#F44336',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 4,
    marginTop: 12,
  },
  shutdownText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default SystemStatusCard;