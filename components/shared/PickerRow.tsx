import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useThemeColor } from '@/components/Themed';
import { G } from '@/constants/Gradients';

// Selected pill: deep teal, so white text has at least 4.5:1 contrast in both themes
const SELECTED = G.tealCyan[0];

interface Option<T> {
  label: string;
  value: T;
}

interface Props<T> {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
}

export default function PickerRow<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: Props<T>) {
  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: muted }]}>{label}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
        accessibilityRole="radiogroup"
        accessibilityLabel={label}>
        {options.map((opt) => {
          const selected = opt.value === value;
          return (
            <Pressable
              key={String(opt.value)}
              onPress={() => onChange(opt.value)}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              style={[
                styles.pill,
                // Unselected outline uses the muted text colour so it's visible (3:1+) in both themes
                { borderColor: selected ? SELECTED : muted },
                selected && { backgroundColor: SELECTED },
              ]}>
              <Text style={[styles.pillText, { color: selected ? '#fff' : text }]}>
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  row: { flexDirection: 'row', gap: 8 },
  pill: { paddingHorizontal: 16, minHeight: 44, justifyContent: 'center', borderRadius: 22, borderWidth: 1.5 },
  pillText: { fontSize: 14, fontWeight: '600' },
});
