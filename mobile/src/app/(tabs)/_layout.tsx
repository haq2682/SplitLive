import { Tabs } from 'expo-router/js-tabs';

import { GlassTabBar } from '@/components/GlassTabBar';

// Badge counts are static for now: settle = suggested payments + incoming requests,
// groups = pending invitations, friends = incoming friend requests. Wire them to your queries
export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <GlassTabBar {...props} />}>
      <Tabs.Screen name="expenses" />
      <Tabs.Screen name="balances" />
      <Tabs.Screen name="settle" options={{ tabBarBadge: 3 }} />
      <Tabs.Screen name="groups" options={{ tabBarBadge: 1 }} />
      <Tabs.Screen name="friends" options={{ tabBarBadge: 1 }} />
    </Tabs>
  );
}
