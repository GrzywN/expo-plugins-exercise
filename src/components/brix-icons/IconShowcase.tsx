import { ScrollView, StyleSheet, Text, View } from 'react-native';

type Props = {
  glyphs: Record<string, string>;
  fontFamily: string;
  color?: string;
};

export function IconShowcase({ glyphs, fontFamily, color = '#1a1a1a' }: Props) {
  const entries = Object.entries(glyphs);

  return (
    <ScrollView contentContainerStyle={styles.grid}>
      {entries.map(([name, char]) => (
        <View key={name} style={styles.cell}>
          <Text style={[styles.icon, { fontFamily, color }]}>{char}</Text>
          <Text style={styles.label}>{name}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 8,
    paddingVertical: 16,
  },
  cell: {
    width: '25%',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 6,
  },
  icon: {
    fontSize: 28,
  },
  label: {
    fontSize: 9,
    color: '#888',
    textAlign: 'center',
  },
});
