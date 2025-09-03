import React, { useState } from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';

interface ControlButtonProps {
  onPress: () => void;
  title: string;
  disabled?: boolean;
  loading?: boolean;
  buttonType?: 'start' | 'debounce' | 'stop';
  remainingTime?: number;
}

const ControlButton: React.FC<ControlButtonProps> = ({ 
  onPress, 
  title, 
  disabled = false, 
  loading = false,
  buttonType = 'start',
  remainingTime = 0
}) => {
  const [pressed, setPressed] = useState(false);

  const getButtonStyle = () => {
    switch (buttonType) {
      case 'start': 
        return { backgroundColor: '#4CAF50' }; // Green
      case 'debounce': 
        return { backgroundColor: '#666666' }; // Gray
      case 'stop': 
        return { backgroundColor: '#F44336' }; // Red
      default: 
        return { backgroundColor: '#FF6B35' }; // Default orange
    }
  };

  const getButtonTitle = () => {
    if (buttonType === 'debounce' && remainingTime > 0) {
      const minutes = Math.floor(remainingTime / 60);
      const seconds = remainingTime % 60;
      return `Please wait... ${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
    return loading ? 'SENDING...' : title;
  };

  const isButtonDisabled = disabled || loading || buttonType === 'debounce';

  const handlePress = () => {
    if (isButtonDisabled) return;
    
    setPressed(true);
    onPress();
    
    // Visual feedback for button press
    setTimeout(() => setPressed(false), 200);
  };

  return (
    <TouchableOpacity
      style={[
        styles.button,
        getButtonStyle(),
        isButtonDisabled && styles.buttonDisabled,
        pressed && styles.buttonPressed
      ]}
      onPress={handlePress}
      disabled={isButtonDisabled}
      activeOpacity={0.7}
    >
      <View style={styles.buttonContent}>
        <Text style={[styles.buttonText, isButtonDisabled && styles.buttonTextDisabled]}>
          {getButtonTitle()}
        </Text>
        {pressed && <View style={styles.pressIndicator} />}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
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
    shadowOpacity: 0.1,
    elevation: 2,
  },
  buttonPressed: {
    transform: [{ scale: 0.95 }],
    opacity: 0.9,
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