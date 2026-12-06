import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { BlurView } from 'expo-blur';
import { ArrowLeftRight, ChartNoAxesColumn, Receipt, UserPlus, Users, type LucideIcon } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { useColorScheme, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CountBadge } from '@/components/AppChrome';
import { PressScale } from '@/components/PressScale';
import { Text } from '@/components/Text';
import { spring } from '@/lib/motion';
import { useReduceTransparency } from '@/lib/useReduceTransparency';
import { useColors } from '@/theme/colors';

const tabs: Record<string, { label: string; icon: LucideIcon }> = {
  expenses: { label: 'Expenses', icon: Receipt },
  balances: { label: 'Balances', icon: ChartNoAxesColumn },
  settle: { label: 'Settle up', icon: ArrowLeftRight },
  groups: { label: 'Groups', icon: Users },
  friends: { label: 'Friends', icon: UserPlus },
};

// Floating glass capsule, 12 from the sides and 14 from the bottom. Badges come from options.tabBarBadge.
// Android shows the translucent glass colour without blur (blur there needs a BlurTargetView)
export function GlassTabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const isDark = useColorScheme() === 'dark';
  const solid = useReduceTransparency();
  const [width, setWidth] = useState(0);
  const tabWidth = width > 0 ? (width - 12) / state.routes.length : 0;
  const x = useSharedValue(0);
  const placed = useRef(false);

  // The sel capsule slides to the active tab with a spring (lands in place on first layout)
  useEffect(() => {
    if (tabWidth === 0) return;
    const to = state.index * tabWidth;
    if (!placed.current) {
      placed.current = true;
      x.set(to);
      return;
    }
    x.set(withSpring(to, spring));
  }, [state.index, tabWidth, x]);

  const pill = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));

  return (
    <View pointerEvents="box-none" className="absolute left-0 right-0 px-3" style={{ bottom: insets.bottom + 14 }}>
      <View
        className="w-full max-w-[560px] self-center overflow-hidden rounded-[30px] shadow-float"
        style={{ borderCurve: 'continuous' }}
      >
        {solid ? (
          <View className="absolute inset-0 rounded-[30px] bg-card" />
        ) : (
          <>
            <BlurView intensity={40} tint={isDark ? 'dark' : 'light'} style={{ position: 'absolute', inset: 0 }} />
            <View className="absolute inset-0 rounded-[30px] border border-glass-edge bg-glass" />
          </>
        )}
        <View className="flex-row p-1.5" accessibilityRole="tablist" onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
          {tabWidth > 0 ? (
            <Animated.View style={[{ position: 'absolute', top: 6, bottom: 6, left: 6, width: tabWidth }, pill]}>
              <View className="flex-1 rounded-3xl bg-sel" />
            </Animated.View>
          ) : null}
          {state.routes.map((route, index) => {
            const tab = tabs[route.name];
            if (!tab) return null;
            const focused = state.index === index;
            const badge = Number(descriptors[route.key].options.tabBarBadge ?? 0);
            const Icon = tab.icon;

            const onPress = () => {
              const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!focused && !event.defaultPrevented) navigateToTab(route.key);
            };

            return (
              <PressScale
                key={route.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: focused }}
                accessibilityLabel={badge > 0 ? `${tab.label}, ${badge} new` : tab.label}
                onPress={onPress}
                className="min-w-0 flex-1"
                boxClassName="min-h-12 items-center justify-center gap-0.5 rounded-3xl py-1.5"
              >
                <Icon size={22} strokeWidth={1.5} color={focused ? colors.ink : colors.muted} />
                <Text variant="tab" tone={focused ? 'ink' : 'muted'} numberOfLines={1} className={focused ? '' : 'font-body'}>
                  {tab.label}
                </Text>
                <CountBadge count={badge} className="absolute left-1/2 top-0.5 ml-1.5" />
              </PressScale>
            );
          })}
        </View>
      </View>
    </View>
  );
}
