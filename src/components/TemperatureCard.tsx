import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface TemperatureCardProps {
  title: string;
  value: number;
  status: 'normal' | 'warning' | 'critical';
}

const TemperatureCard: React.FC<TemperatureCardProps> = ({ title, value }) => {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.valueContainer}>
        <Text style={styles.value}>{(value || 0).toFixed(1)}</Text>
        <Text style={styles.unit}>°F</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#2C2C2C',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#9E9E9E',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  valueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  value: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginRight: 4,
  },
  unit: {
    fontSize: 14,
    color: '#B0B0B0',
  },
});

export default TemperatureCard;