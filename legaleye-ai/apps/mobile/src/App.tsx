import React from 'react'
import { View, Text, SafeAreaView, StyleSheet } from 'react-native'

export default function App() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>LegalEye AI Mobile</Text>
      <Text style={styles.subtitle}>Mobile contract review coming soon.</Text>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0f172a',
  },
  subtitle: {
    marginTop: 12,
    fontSize: 16,
    color: '#475569',
  },
})
