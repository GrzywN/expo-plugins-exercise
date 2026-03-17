import { Tabs } from 'expo-router';

import { HapticTab } from '@/components/haptic-tab';
import { BrixLineRoundedIcon } from '@/components/brix-icons/BrixLineRoundedIcon';
import { BrixLineSquareIcon } from '@/components/brix-icons/BrixLineSquareIcon';
import { BrixFilledIcon } from '@/components/brix-icons/BrixFilledIcon';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

function LineRoundedTabIcon({ color }: { color: string }) {
  return <BrixLineRoundedIcon name="circle-check" size={26} color={color} />;
}

function LineSquareTabIcon({ color }: { color: string }) {
  return <BrixLineSquareIcon name="circle-check" size={26} color={color} />;
}

function FilledTabIcon({ color }: { color: string }) {
  return <BrixFilledIcon name="check-circle" size={26} color={color} />;
}

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const tint = Colors[colorScheme ?? 'light'].tint;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: tint,
        headerShown: true,
        tabBarButton: HapticTab,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Line Rounded', tabBarIcon: LineRoundedTabIcon }}
      />
      <Tabs.Screen
        name="explore"
        options={{ title: 'Line Square', tabBarIcon: LineSquareTabIcon }}
      />
      <Tabs.Screen
        name="brix-icons"
        options={{ title: 'Filled', tabBarIcon: FilledTabIcon }}
      />
    </Tabs>
  );
}
