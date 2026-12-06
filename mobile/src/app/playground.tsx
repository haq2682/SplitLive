import { Redirect } from 'expo-router';
import { Trash2, Wifi } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ProgressBar } from '@/components/ExpenseForm';
import { AnimatedAmount, BalanceBar, SegmentedControl } from '@/components/Motion';
import { ExpenseRow } from '@/components/Rows';
import { Screen } from '@/components/Screen';
import { SplitBar } from '@/components/SplitBar';
import { SwipeToDelete } from '@/components/SwipeToDelete';
import { Text } from '@/components/Text';
import { ToastHost, type ToastData } from '@/components/Toast';
import { people } from '@/mocks/seed';

// Dev-only: try every motion by hand (open /playground on web or in Expo Go). Not linked from the app.
// The useState here is demo wiring only; the real app state is yours to write
const splits = [
  [3200, 2860, 2400, 3000],
  [2865, 2865, 2865, 2865],
  [6000, 0, 2400, 3060],
];

const toasts: ToastData[] = [
  { id: 'a', title: 'Expense added', body: 'Coffee · €11.80', avatar: people.hamza },
  { id: 'b', title: 'Expense deleted', body: 'Coffee · €11.80', icon: Trash2, actionLabel: 'Undo' },
  { id: 'c', title: 'You are offline', body: 'You can keep adding expenses and messages. They sync when you reconnect.', icon: Wifi, iconColor: 'neg' },
];

export default function Playground() {
  const [split, setSplit] = useState(0);
  const [seg, setSeg] = useState<'equal' | 'exact' | 'percent' | 'shares'>('equal');
  const [net, setNet] = useState(-16660);
  const [step, setStep] = useState(0);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [flash, setFlash] = useState(0);

  if (!__DEV__) return <Redirect href="/" />;

  return (
    <Screen edges={['top']}>
      <ScrollView contentContainerClassName="gap-4 pb-16 pt-4" showsVerticalScrollIndicator={false}>
        <Text variant="header">Motion playground</Text>

        <Card className="gap-3">
          <Text variant="strong">Split bar springs to new widths</Text>
          <SplitBar segments={splits[split].map((cents, i) => ({ cents, color: [0, 3, 2, 5][i] }))} />
          <Button label="Change split" kind="secondary" size="sm" onPress={() => setSplit((split + 1) % splits.length)} />
        </Card>

        <Card className="gap-3">
          <Text variant="strong">Segmented control slides</Text>
          <SegmentedControl
            value={seg}
            onChange={setSeg}
            options={[
              { value: 'equal', label: 'Equal' },
              { value: 'exact', label: 'Exact' },
              { value: 'percent', label: 'Percent' },
              { value: 'shares', label: 'Shares' },
            ]}
          />
        </Card>

        <Card className="gap-2">
          <Text variant="strong">Balance counts and its bar springs</Text>
          <AnimatedAmount cents={net} currency="EUR" signed size="big" tone={net >= 0 ? 'pos' : 'neg'} />
          <BalanceBar netCents={net} maxAbsCents={17005} />
          <Button label="Live update" kind="secondary" size="sm" onPress={() => setNet(net === -16660 ? 4320 : -16660)} />
        </Card>

        <Card className="gap-2">
          <Text variant="strong">Scan progress fills</Text>
          <ProgressBar percent={[10, 30, 52, 73, 95, 100][step]} />
          <Button label="Next step" kind="secondary" size="sm" onPress={() => setStep((step + 1) % 6)} />
        </Card>

        <Card className="gap-2">
          <Text variant="strong">Row flash and swipe to delete</Text>
          <SwipeToDelete label="Delete">
            <ExpenseRow
              key={flash}
              first
              payer={people.hamza}
              title="Coffee"
              sub="Hamza paid €11.80 · 18:16"
              caption="you owe"
              amount="€2.95"
              flash={flash > 0}
            />
          </SwipeToDelete>
          <Button label="Flash again" kind="secondary" size="sm" onPress={() => setFlash(flash + 1)} />
        </Card>

        <Card className="gap-2">
          <Text variant="strong">Toasts (swipe up to dismiss)</Text>
          <View className="flex-row flex-wrap gap-2">
            {toasts.map((t) => (
              <Button key={t.id} label={t.title} kind="secondary" size="sm" onPress={() => setToast({ ...t, id: `${t.id}${Date.now()}` })} />
            ))}
          </View>
        </Card>
      </ScrollView>
      <ToastHost toast={toast} onDismiss={() => setToast(null)} onAction={() => setToast(null)} />
    </Screen>
  );
}
