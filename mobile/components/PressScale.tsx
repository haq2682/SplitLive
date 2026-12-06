import type { ReactNode } from 'react';
import { Pressable, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';

import { spring } from '@/lib/motion';

type Props = Omit<PressableProps, 'children' | 'style'> & {
  children: ReactNode;
  className?: string;
  // Classes for the visible box (fill, radius, padding). className stays on the touch target for layout
  boxClassName?: string;
  boxStyle?: StyleProp<ViewStyle>;
};

// Press feedback: scale to 0.97 at once on press-in, spring back on release. Off with reduce motion
export function PressScale({ children, className, boxClassName, boxStyle, onPressIn, onPressOut, ...props }: Props) {
  const reduced = useReducedMotion();
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  return (
    <Pressable
      className={className}
      pressRetentionOffset={16}
      onPressIn={(e) => {
        if (!reduced) scale.set(0.97);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.set(withSpring(1, spring));
        onPressOut?.(e);
      }}
      {...props}
    >
      <Animated.View style={[{ flexGrow: 1 }, style]}>
        <View className={boxClassName} style={[{ borderCurve: 'continuous', flexGrow: 1 }, boxStyle]}>
          {children}
        </View>
      </Animated.View>
    </Pressable>
  );
}
