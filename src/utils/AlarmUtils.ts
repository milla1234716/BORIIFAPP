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

    // Enhanced alarm number extraction - handles various formats
    const alarmCode = this.extractAlarmCode(normalizedMessage);

    // Determine severity based on alarm number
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
   * Extracts and validates alarm code from message
   * @param message Normalized alarm message
   * @returns Validated alarm code
   */
  private static extractAlarmCode(message: string): string {
    // Try to match various alarm formats: alarm1, alarm01, alarm001, etc.
    const alarmCodeMatch = message.match(/alarm(\d+)/);

    if (alarmCodeMatch) {
      const alarmNumber = parseInt(alarmCodeMatch[1], 10);

      // Validate alarm number is within expected range
      if (alarmNumber >= 0 && alarmNumber <= 999) {
        return `alarm${alarmNumber}`;
      }
    }

    // Fallback for non-standard formats
    return message || 'unknown_alarm';
  }

  /**
   * Determines the severity level of an alarm based on alarm number
   * @param message Normalized alarm message
   * @returns Severity level
   */
  private static determineSeverity(message: string): 'info' | 'warning' | 'critical' {
    // Extract alarm number from the message
    const alarmCodeMatch = message.match(/alarm(\d+)/);

    if (alarmCodeMatch) {
      const alarmNumber = parseInt(alarmCodeMatch[1], 10);

      // Number-based severity determination
      if (alarmNumber >= 1 && alarmNumber <= 50) {
        return 'critical'; // Red alarms (1-50)
      } else if (alarmNumber >= 51 && alarmNumber <= 100) {
        return 'warning'; // Yellow alarms (51-100)
      }
    }

    // Fallback: Check for emergency conditions in message text
    if (message.includes('emergency') ||
        message.includes('shutdown') ||
        message.includes('fault')) {
      return 'critical';
    }

    // Default to info for any other active alarms
    return 'info';
  }


  /**
   * Gets simple alarm display format
   * @param alarmCode Extracted alarm code
   * @param originalMessage Original alarm message
   * @returns Simple alarm format for UI
   */
  private static getDisplayMessage(alarmCode: string, originalMessage: string): string {
    // Extract alarm number from alarm code
    const alarmNumber = alarmCode.replace('alarm', '');

    // Return simple format: "Alarm: {number}"
    if (alarmNumber && !isNaN(parseInt(alarmNumber))) {
      return `Alarm: ${alarmNumber}`;
    }

    // Fallback for non-standard alarm formats
    return originalMessage || 'System alert';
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