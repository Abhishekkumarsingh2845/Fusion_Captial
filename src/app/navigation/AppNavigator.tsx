import React from 'react';
import {
  NavigationContainer,
  DefaultTheme,
  Theme,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LaunchListScreen from '../screens/LaunchListScreen';
import LaunchDetailScreen from '../screens/LaunchDetailScreen';
import SplashScreen from '../screens/SplashScreen';
import BookmarksScreen from '../screens/BookmarksScreen';
import { Text, TouchableOpacity } from 'react-native';
import { scaleHeight, scaleWidth } from '../../utlis/responsive';
import Color from '../../utlis/Color';

export type RootStackParamList = {
  Launches: undefined;
  LaunchDetail: { id: string; missionName?: string };
  Splash: undefined;
  Bookmarks: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const navTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
   background: Color.background,
    text: Color.text,
    primary: Color.primary,
    card: Color.card,
    border: Color.border,
    notification: Color.notification,
  },
};

export default function AppNavigator() {
  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator>
        <Stack.Screen
          name="Splash"
          component={SplashScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Launches"
          component={LaunchListScreen}
          options={({ navigation }) => ({
            title: 'SpaceX Launches',
            headerRight: () => (
              <TouchableOpacity
                style={{
                  marginRight: scaleWidth(12),
                  paddingHorizontal: scaleWidth(10),
                  paddingVertical: scaleHeight(6),
                  backgroundColor: '#1f2833',
                  borderRadius: scaleWidth(6),
                }}
                onPress={() => navigation.navigate('Bookmarks')}
              >
                <Text
                  style={{
                    color: '#fff',
                    fontWeight: '600',
                    fontSize: scaleWidth(14),
                  }}
                >
                  ⭐ Bookmarks
                </Text>
              </TouchableOpacity>
            ),
          })}
        />

        <Stack.Screen
          name="LaunchDetail"
          component={LaunchDetailScreen}
          options={({ route }) => ({
            title: route.params?.missionName ?? 'Launch',
          })}
        />
        <Stack.Screen
          name="Bookmarks"
          component={BookmarksScreen}
          options={{ title: 'Bookmarks' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
