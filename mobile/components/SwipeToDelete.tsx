import { Trash2 } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';

import { Text } from '@/components/Text';
import { useColors } from '@/theme/colors';

type Props = {
  children: ReactNode;
  label: string;
  enabled?: boolean;
  onDelete?: () => void;
};

// Swipe a row left to reveal the action; swiping past it commits. Then the screen shows the Undo banner
export function SwipeToDelete({ children, label, enabled = true, onDelete }: Props) {
  const colors = useColors();

  return (
    <Swipeable
      enabled={enabled}
      friction={1}
      rightThreshold={56}
      overshootRight={false}
      onSwipeableOpen={() => onDelete?.()}
      renderRightActions={() => (
        <View className="w-24 justify-center pl-2">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={label}
            onPress={onDelete}
            className="h-12 flex-row items-center justify-center gap-1.5 rounded-2xl bg-neg-soft"
          >
            <Trash2 size={18} strokeWidth={1.5} color={colors.neg} />
            <Text variant="strong" tone="neg" className="text-sm">
              {label}
            </Text>
          </Pressable>
        </View>
      )}
    >
      {/* Solid bg so the action stays hidden until the row moves */}
      <View className="bg-bg">{children}</View>
    </Swipeable>
  );
}
