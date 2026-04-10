import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { HomeStackParamList } from './types';
import { HomeScreen } from '../screens/HomeScreen';
import { MovieDetailScreen } from '../screens/MovieDetailScreen';
import { BookingScreen } from '../screens/BookingScreen';
import { colors } from '../utils/theme';

const Stack = createNativeStackNavigator<HomeStackParamList>();

export function HomeStackNavigator(): React.JSX.Element {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.onSurface,
        headerTitleStyle: { fontWeight: '600' },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="MovieList" component={HomeScreen} options={{ title: 'Movies' }} />
      <Stack.Screen name="MovieDetail" component={MovieDetailScreen} options={{ title: 'Details' }} />
      <Stack.Screen name="Booking" component={BookingScreen} options={{ title: 'Book seats' }} />
    </Stack.Navigator>
  );
}
