import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

// Light tap for commits only (expense added, payment confirmed, switch flipped). Fire on the same frame as the visual
export function commitHaptic() {
  if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

// Tick when a selection moves (segmented control, stepper)
export function selectionHaptic() {
  if (Platform.OS !== 'web') Haptics.selectionAsync();
}
