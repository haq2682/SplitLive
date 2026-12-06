import type { LucideIcon } from 'lucide-react-native';
import { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Avatar, type AvatarPerson } from '@/components/Avatar';
import { Text } from '@/components/Text';
import { project, rubberband, spring, springBounce } from '@/lib/motion';
import { useColors, type ColorName } from '@/theme/colors';

export type ToastData = {
  id: string;
  title: string;
  body?: string;
  avatar?: AvatarPerson;
  icon?: LucideIcon;
  iconColor?: ColorName;
  actionLabel?: string;
};

type Props = {
  toast: ToastData | null;
  duration?: number;
  onDismiss?: (id: string) => void;
  onPress?: (id: string) => void;
  onAction?: (id: string) => void;
};

// One banner at a time. Keyed by id, so a new toast replaces the old one and springs in fresh
export function ToastHost({ toast, ...props }: Props) {
  if (!toast) return null;
  return <Toast key={toast.id} toast={toast} {...props} />;
}

// Looks like a push notification: springs down from the top, follows the finger when swiped up,
// rubber-bands if pulled down, and leaves the way it came. Reduce motion = a short fade
function Toast({ toast, duration = 5000, onDismiss, onPress, onAction }: Props & { toast: ToastData }) {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const reduced = useReducedMotion();
  const hidden = -(insets.top + 160);
  const y = useSharedValue(reduced ? 0 : hidden);
  const opacity = useSharedValue(reduced ? 0 : 1);
  const start = useSharedValue(0);
  const dragging = useSharedValue(false);
  const id = toast.id;

  const finish = () => onDismiss?.(id);

  const hide = () => {
    if (reduced) {
      opacity.set(withTiming(0, { duration: 160 }, (done) => done && scheduleOnRN(finish)));
    } else {
      y.set(withSpring(hidden, { ...spring, overshootClamping: true }, (done) => done && scheduleOnRN(finish)));
    }
  };

  useEffect(() => {
    if (reduced) opacity.set(withTiming(1, { duration: 160 }));
    else y.set(withSpring(0, spring));

    // Auto-hide, but never out from under a finger that is holding it
    const timer = setInterval(() => {
      if (!dragging.get()) {
        clearInterval(timer);
        hide();
      }
    }, duration);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pan = usePanGesture({
    activeOffsetY: [-8, 8],
    onActivate: () => {
      'worklet';
      start.set(y.get());
      dragging.set(true);
    },
    onUpdate: (e) => {
      'worklet';
      const next = start.get() + e.translationY;
      y.set(next <= 0 ? next : rubberband(next, 120));
    },
    onDeactivate: (e) => {
      'worklet';
      dragging.set(false);
      // A quick flick up is enough; distance alone is not required
      if (y.get() + project(e.velocityY) < -40) {
        y.set(
          withSpring(hidden, { ...springBounce, velocity: e.velocityY, overshootClamping: true }, (done) => {
            if (done) scheduleOnRN(finish);
          }),
        );
      } else {
        y.set(withSpring(0, { ...springBounce, velocity: e.velocityY }));
      }
    },
  });

  const style = useAnimatedStyle(() => ({ opacity: opacity.get(), transform: [{ translateY: y.get() }] }));
  const Icon = toast.icon;

  return (
    <View pointerEvents="box-none" className="absolute left-0 right-0 px-3" style={{ top: insets.top + 8 }}>
      <GestureDetector gesture={pan}>
        <Animated.View style={[{ width: '100%', maxWidth: 560, alignSelf: 'center' }, style]}>
          <Pressable
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
            onPress={() => onPress?.(id)}
            className="min-h-16 flex-row items-center gap-3 rounded-[22px] bg-card px-4 py-3 shadow-float"
            style={{ borderCurve: 'continuous' }}
          >
            {toast.avatar ? (
              <Avatar {...toast.avatar} />
            ) : Icon ? (
              <View className="h-9 w-9 items-center justify-center rounded-full bg-sel">
                <Icon size={18} strokeWidth={1.5} color={colors[toast.iconColor ?? 'ink2']} />
              </View>
            ) : null}
            <View className="min-w-0 flex-1">
              <Text variant="strong" numberOfLines={1}>
                {toast.title}
              </Text>
              {toast.body ? (
                <Text variant="caption" tone="ink2" numberOfLines={2}>
                  {toast.body}
                </Text>
              ) : null}
            </View>
            {toast.actionLabel ? (
              <Pressable
                accessibilityRole="button"
                hitSlop={10}
                onPress={() => onAction?.(id)}
                className="min-h-11 justify-center px-1"
              >
                <Text variant="strong" tone="accent" className="text-sm">
                  {toast.actionLabel}
                </Text>
              </Pressable>
            ) : null}
          </Pressable>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}
