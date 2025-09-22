export interface AlarmState {
  isActive: boolean;
  severity: 'normal' | 'info' | 'warning' | 'critical';
  alarmCode: string;
  displayMessage: string;
  shouldPlaySound: boolean;
}

export interface AlarmTransition {
  previousState: AlarmState;
  currentState: AlarmState;
  isNewAlarm: boolean;
  shouldTriggerSound: boolean;
}

export class AlarmUtils {
  private static previousAlarmCode: string = '';

  /**
   * Parses alarm message and determines alarm state
   * @param alarmMessage Raw alarm message from BLE device
   * @returns AlarmState object with parsed information
   */
  static parseAlarmMessage(alarmMessage: string): AlarmState {
    const normalizedMessage = (alarmMessage || '').trim().toLowerCase();
    
    // Check for "alarm0" which indicates normal state
    if (normalizedMessage === 'alarm0' || normalizedMessage === '' || normalizedMessage === 'ok') {
      return {
        isActive: false,
        severity: 'normal',
        alarmCode: 'alarm0',
        displayMessage: 'All systems normal',
        shouldPlaySound: false,
      };
    }

    // Extract alarm code (alarm1, alarm2, etc.)
    const alarmCodeMatch = normalizedMessage.match(/alarm(\d+)/);
    const alarmCode = alarmCodeMatch ? `alarm${alarmCodeMatch[1]}` : normalizedMessage;
    
    // Determine severity based on alarm code or content
    const severity = this.determineSeverity(normalizedMessage);
    
    return {
      isActive: true,
      severity,
      alarmCode,
      displayMessage: this.getDisplayMessage(alarmCode, normalizedMessage),
      shouldPlaySound: severity === 'critical' || severity === 'warning',
    };
  }

  /**
   * Determines the severity level of an alarm
   * @param message Normalized alarm message
   * @returns Severity level
   */
  private static determineSeverity(message: string): 'info' | 'warning' | 'critical' {
    // Critical conditions
    if (message.includes('emergency') || 
        message.includes('fault') || 
        message.includes('error') ||
        message.includes('critical') ||
        message.includes('shutdown') ||
        this.isCriticalAlarmCode(message)) {
      return 'critical';
    }

    // Warning conditions
    if (message.includes('warning') || 
        message.includes('caution') || 
        message.includes('high') || 
        message.includes('low') ||
        message.includes('pressure') ||
        message.includes('temperature') ||
        this.isWarningAlarmCode(message)) {
      return 'warning';
    }

    // Default to info for any other active alarms
    return 'info';
  }

  /**
   * Checks if alarm code represents a critical condition
   * @param message Alarm message
   * @returns true if critical alarm code
   */
  private static isCriticalAlarmCode(message: string): boolean {
    // Define critical alarm codes based on your system
    const criticalCodes = ['alarm1', 'alarm5', 'alarm9', 'alarm10'];
    return criticalCodes.some(code => message.includes(code));
  }

  /**
   * Checks if alarm code represents a warning condition
   * @param message Alarm message
   * @returns true if warning alarm code
   */
  private static isWarningAlarmCode(message: string): boolean {
    // Define warning alarm codes based on your system
    const warningCodes = ['alarm2', 'alarm3', 'alarm4', 'alarm6', 'alarm7', 'alarm8'];
    return warningCodes.some(code => message.includes(code));
  }

  /**
   * Gets user-friendly display message for alarm
   * @param alarmCode Extracted alarm code
   * @param originalMessage Original alarm message
   * @returns Display message for UI
   */
  private static getDisplayMessage(alarmCode: string, originalMessage: string): string {
    // Map common alarm codes to user-friendly messages
    const alarmMessages: { [key: string]: string } = {
      'alarm1': 'System pressure fault detected',
      'alarm2': 'Temperature warning - check cooling system',
      'alarm3': 'Motor performance warning',
      'alarm4': 'Battery level warning',
      'alarm5': 'Critical system error - immediate attention required',
      'alarm6': 'Sensor calibration warning',
      'alarm7': 'Valve position warning',
      'alarm8': 'Fan operation warning',
      'alarm9': 'Emergency shutdown initiated',
      'alarm10': 'Communication error detected',
    };

    // Return mapped message or original message as fallback
    return alarmMessages[alarmCode] || `System alert: ${originalMessage}`;
  }

  /**
   * Analyzes alarm transition to determine if sound should be triggered
   * @param newAlarmMessage Current alarm message
   * @returns AlarmTransition object with transition details
   */
  static analyzeAlarmTransition(newAlarmMessage: string): AlarmTransition {
    const currentState = this.parseAlarmMessage(newAlarmMessage);
    const previousState = this.parseAlarmMessage(this.previousAlarmCode);
    
    const isNewAlarm = this.previousAlarmCode !== currentState.alarmCode;
    const shouldTriggerSound = isNewAlarm && 
                               currentState.isActive && 
                               currentState.shouldPlaySound &&
                               !previousState.isActive; // Only trigger sound when going from normal to alarm
    
    const transition: AlarmTransition = {
      previousState,
      currentState,
      isNewAlarm,
      shouldTriggerSound,
    };

    // Update previous alarm code for next comparison
    this.previousAlarmCode = currentState.alarmCode;
    
    return transition;
  }

  /**
   * Gets the URL for alarm reference documentation
   * @param alarmCode Alarm code to look up
   * @returns URL string for alarm documentation
   */
  static getAlarmReferenceUrl(alarmCode?: string): string {
    const baseUrl = 'https://www.boriiftech.com/alarm-references';
    return alarmCode ? `${baseUrl}#${alarmCode}` : baseUrl;
  }

  /**
   * Gets appropriate icon for alarm severity
   * @param severity Alarm severity level
   * @returns Emoji icon for UI display
   */
  static getAlarmIcon(severity: 'normal' | 'info' | 'warning' | 'critical'): string {
    switch (severity) {
      case 'critical': return '🚨';
      case 'warning': return '⚠️';
      case 'info': return 'ℹ️';
      case 'normal': return '✅';
      default: return 'ℹ️';
    }
  }

  /**
   * Gets color for alarm severity
   * @param severity Alarm severity level
   * @returns Hex color code
   */
  static getAlarmColor(severity: 'normal' | 'info' | 'warning' | 'critical'): string {
    switch (severity) {
      case 'critical': return '#F44336';
      case 'warning': return '#FF9800';
      case 'info': return '#2196F3';
      case 'normal': return '#4CAF50';
      default: return '#9E9E9E';
    }
  }

  /**
   * Resets the alarm state tracking (useful for testing or app restart)
   */
  static resetAlarmState(): void {
    this.previousAlarmCode = '';
  }
}

export default AlarmUtils;