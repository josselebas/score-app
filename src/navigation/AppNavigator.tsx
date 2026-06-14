import React, { useMemo } from 'react';
import { Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import HomeScreen             from '../screens/HomeScreen';
import FavoritesScreen        from '../screens/FavoritesScreen';
import SearchScreen           from '../screens/SearchScreen';
import CalendarScreen         from '../screens/CalendarScreen';
import SettingsScreen         from '../screens/SettingsScreen';
import MatchDetailScreen      from '../screens/MatchDetailScreen';
import ManageFavoritesScreen  from '../screens/ManageFavoritesScreen';

import { RootTabParamList, RootStackParamList } from '../types';
import { useColors } from '../context/ThemeContext';

const Tab   = createBottomTabNavigator<RootTabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

const TAB_ICONS: Record<string, { active: IoniconsName; inactive: IoniconsName }> = {
  Home:      { active: 'home',     inactive: 'home-outline' },
  Favorites: { active: 'star',     inactive: 'star-outline' },
  Search:    { active: 'search',   inactive: 'search-outline' },
  Calendar:  { active: 'calendar', inactive: 'calendar-outline' },
};

const TAB_LABELS: Record<string, string> = {
  Home:      'Accueil',
  Favorites: 'Favoris',
  Search:    'Recherche',
  Calendar:  'Calendrier',
};

function MainTabs() {
  const colors = useColors();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 82 : 64,
          paddingBottom: Platform.OS === 'ios' ? 24 : 10,
          paddingTop: 8,
        },
        tabBarActiveTintColor:   colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarLabel: TAB_LABELS[route.name] ?? route.name,
        tabBarIcon: ({ focused, color, size }) => {
          const icons = TAB_ICONS[route.name];
          return <Ionicons name={focused ? icons.active : icons.inactive} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home"      component={HomeScreen} />
      <Tab.Screen name="Favorites" component={FavoritesScreen} />
      <Tab.Screen name="Search"    component={SearchScreen} />
      <Tab.Screen name="Calendar"  component={CalendarScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const colors = useColors();
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="MainTabs"   component={MainTabs} />
        <Stack.Screen name="Settings"        component={SettingsScreen}       options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="ManageFavorites" component={ManageFavoritesScreen} options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="MatchDetail"     component={MatchDetailScreen} />
        <Stack.Screen name="EntityDetail"    component={HomeScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
