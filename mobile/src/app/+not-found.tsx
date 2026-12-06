import { Link } from 'expo-router';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';

// Unknown link or deep link. Says nothing about what does or does not exist on the server
export default function NotFound() {
  return (
    <Screen>
      <View className="flex-1 items-center justify-center py-12">
        <Card className="w-full max-w-[400px] items-center p-6">
          <Text variant="title" className="text-center">
            Page not found
          </Text>
          <Text variant="body" tone="ink2" className="mt-1.5 text-center">
            This link does not go anywhere in SplitLive.
          </Text>
          <Link href="/" replace asChild>
            <Button label="Go home" kind="secondary" size="sm" className="mt-4 self-center" />
          </Link>
        </Card>
      </View>
    </Screen>
  );
}
