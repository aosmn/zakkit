import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useThemeColor } from '@/components/Themed';
import PriceSettings from '@/components/assets/PriceSettings';

export default function PricesScreen() {
  const bg = useThemeColor({}, 'background');

  return (
    // The tab header already pads for the status bar
    <View style={[styles.safe, { backgroundColor: bg }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.inner}>
          <PriceSettings />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flexGrow: 1 },
  inner: {
    padding: 16,
    paddingTop: 12,
    paddingBottom: 90,
    maxWidth: 860,
    width: '100%',
    alignSelf: 'center',
  },
});
