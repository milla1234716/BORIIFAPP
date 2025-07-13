import React, { useState } from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';

interface ControlButtonProps {
  onPress: () => void;
  title: string;
  disabled?: boolean;
  loading?: boolean;
}

const ControlButton: React.FC<ControlButtonProps> = ({ 
  onPress, 
  title, 
  disabled = false, 
  loading = false 
}) => {
  const [pressed, setPressed] = useState(false);

  const handlePress = () => {
    if (disabled || loading) return;
    
    setPressed(true);
    onPress();
    
    // Visual feedback for button press
    setTimeout(() => setPressed(false), 200);
  };

  return (
    <TouchableOpacity
      style={[
        styles.button,
        disabled && styles.buttonDisabled,
        pressed && styles.buttonPressed
      ]}
      onPress={handlePress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      <View style={styles.buttonContent}>
        <Text style={[styles.buttonText, disabled && styles.buttonTextDisabled]}>
          {loading ? 'SENDING...' : title}
        </Text>
        {pressed && <View style={styles.pressIndicator} />}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
    minWidth: 160,
  },
  buttonDisabled: {
    backgroundColor: '#666666',
    shadowOpacity: 0.1,
    elevation: 2,
  },
  buttonPressed: {
    backgroundColor: '#E55A2B',
    transform: [{ scale: 0.95 }],
  },
  buttonContent: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  buttonTextDisabled: {
    color: '#CCCCCC',
  },
  pressIndicator: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4CAF50',
  },
});

export default ControlButton;