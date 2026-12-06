import { router } from 'expo-router';
import { X } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton } from '@/components/IconButton';
import { Text } from '@/components/Text';
import { cx } from '@/lib/cx';

type Props = {
  title?: string;
  sub?: string;
  children: ReactNode;
  // Pinned under the scrolling content: status line + main button
  footer?: ReactNode;
  className?: string;
};

// Content of a form-sheet route (the native sheet gives the 32 radius and the drag).
// iOS draws its own grabber; Android and web get this one. The close button is for everyone
export function Sheet({ title, sub, children, footer, className }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView className="flex-1 bg-bg" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View className="w-full max-w-[560px] flex-1 self-center">
        {Platform.OS !== 'ios' ? (
          <View aria-hidden className="mx-auto mt-2 h-[5px] w-9 rounded-full bg-line-strong" />
        ) : null}
        {title ? (
          <View className="flex-row items-start gap-2 px-5 pb-2 pt-4">
            <View className="min-w-0 flex-1">
              <Text variant="sheet" accessibilityRole="header">
                {title}
              </Text>
              {sub ? (
                <Text variant="caption" tone="ink2">
                  {sub}
                </Text>
              ) : null}
            </View>
            <IconButton icon={X} label="Close" onPress={() => router.back()} className="-mr-2" />
          </View>
        ) : (
          <View className="flex-row justify-end px-3 pt-2">
            <IconButton icon={X} label="Close" onPress={() => router.back()} />
          </View>
        )}
        <ScrollView
          className="flex-1"
          contentContainerClassName={cx('px-5 pb-6', className)}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
        {footer ? (
          <View className="border-t border-line px-5 pt-3" style={{ paddingBottom: Math.max(insets.bottom, 16) }}>
            {footer}
          </View>
        ) : null}
      </View>
    </KeyboardAvoidingView>
  );
}
