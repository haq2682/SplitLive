import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { cx } from '@/lib/cx';
import { spring } from '@/lib/motion';

const friendBg = ['bg-f1', 'bg-f2', 'bg-f3', 'bg-f4', 'bg-f5', 'bg-f6', 'bg-f7', 'bg-f8', 'bg-f9', 'bg-f10'];
const GAP = 3;

export type SplitSegment = { cents: number; color: number };

type Props = {
  segments: SplitSegment[];
  large?: boolean;
  className?: string;
};

// The signature: one capsule per person, sized by their share, 3px gaps.
// Segments are absolute and childless, so springing their width costs no layout pass for anything else
export function SplitBar({ segments, large = false, className }: Props) {
  const [width, setWidth] = useState(0);
  const total = segments.reduce((sum, s) => sum + Math.max(0, s.cents), 0);
  const visible = segments.filter((s) => s.cents > 0).length;
  const free = Math.max(0, width - GAP * Math.max(0, visible - 1));

  let x = 0;
  const boxes = segments.map((s) => {
    const w = total > 0 && s.cents > 0 ? (free * s.cents) / total : 0;
    const box = { x, w };
    if (w > 0) x += w + GAP;
    return box;
  });

  return (
    <View
      aria-hidden
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      className={cx('w-full overflow-hidden rounded-full', large ? 'h-3' : 'h-2.5', total === 0 && 'bg-raised', className)}
    >
      {width > 0
        ? segments.map((s, i) => <Segment key={i} x={boxes[i].x} w={boxes[i].w} color={s.color} />)
        : null}
    </View>
  );
}

function Segment({ x, w, color }: { x: number; w: number; color: number }) {
  const left = useSharedValue(x);
  const width = useSharedValue(w);
  const mounted = useRef(false);

  // First layout lands in place; later share changes spring to the new width
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    left.set(withSpring(x, spring));
    width.set(withSpring(w, spring));
  }, [x, w, left, width]);

  const style = useAnimatedStyle(() => ({ left: left.get(), width: width.get() }));

  // Reanimated views take no className on native, so the colour lives on a plain View inside
  return (
    <Animated.View style={[{ position: 'absolute', top: 0, bottom: 0 }, style]}>
      <View className={cx('flex-1 rounded-full', friendBg[color % friendBg.length])} />
    </Animated.View>
  );
}
