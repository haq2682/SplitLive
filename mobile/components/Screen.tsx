import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { cx } from '@/lib/cx';

type Props = {
  children: ReactNode;
  scroll?: boolean;
  keyboard?: boolean;
  edges?: Edge[];
  padded?: boolean;
  className?: string;
};

// Page shell: safe areas, bg colour, and a centred column (max 560) on tablets and web
export function Screen({
  children,
  scroll = false,
  keyboard = false,
  edges = ['top', 'bottom'],
  padded = true,
  className,
}: Props) {
  const column = cx('w-full max-w-[560px] self-center', padded && 'px-4', className);

  const body = scroll ? (
    <ScrollView
      className="flex-1"
      contentContainerClassName="grow"
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View className={cx(column, 'grow')}>{children}</View>
    </ScrollView>
  ) : (
    <View className={cx(column, 'flex-1')}>{children}</View>
  );

  // SafeAreaView is not a core component, so it takes style; the bg lives on the View around it
  return (
    <View className="flex-1 bg-bg">
      <SafeAreaView edges={edges} style={{ flex: 1 }}>
        {keyboard ? (
          <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            {body}
          </KeyboardAvoidingView>
        ) : (
          body
        )}
      </SafeAreaView>
    </View>
  );
}
