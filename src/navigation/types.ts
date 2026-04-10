import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';

export type HomeStackParamList = {
  MovieList: undefined;
  MovieDetail: { movieId: string };
  Booking: { movieId: string; showtimeId: string; movieTitle: string };
};

export type MainTabParamList = {
  HomeTab: undefined;
  MyTicketsTab: undefined;
  ProfileTab: undefined;
};

export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  Register: undefined;
  Main: undefined;
};

export type HomeStackNavProp = NativeStackNavigationProp<HomeStackParamList>;
export type MainTabNavProp = BottomTabNavigationProp<MainTabParamList>;
export type RootNavProp = NativeStackNavigationProp<RootStackParamList>;

export type MovieListScreenNavProp = CompositeNavigationProp<
  NativeStackNavigationProp<HomeStackParamList, 'MovieList'>,
  NativeStackNavigationProp<RootStackParamList>
>;
