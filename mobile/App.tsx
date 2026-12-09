import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { RootNavigator } from './src/navigation/RootNavigator';
import { initPurchases } from './src/services/purchases';

export default function App() {
  useEffect(() => {
    initPurchases().catch(() => {});
  }, []);

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="dark" backgroundColor="#FFF9FA" />
        <RootNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
