import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

// iOS "Reduce transparency": glass falls back to the solid card colour. Not available on web/Android
export function useReduceTransparency() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'ios') return;
    AccessibilityInfo.isReduceTransparencyEnabled().then(setReduced);
    const sub = AccessibilityInfo.addEventListener('reduceTransparencyChanged', setReduced);
    return () => sub.remove();
  }, []);

  return reduced;
}
