import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View } from 'react-native';
import { COLORS, FONTS } from '../theme';
import { LoginScreen, SignupScreen, ResetPasswordScreen } from '../screens/AuthScreens';
import { DashboardScreen, TodoScreen, ChatScreen, JournalScreen, ProfileScreen } from '../screens/MainScreens';
import { useStore } from '../store';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const TABS = [
  { name: 'Home',    component: DashboardScreen, emoji: '🏠' },
  { name: 'Tasks',   component: TodoScreen,      emoji: '✅' },
  { name: 'Coach',   component: ChatScreen,      emoji: '🌿' },
  { name: 'Journal', component: JournalScreen,   emoji: '📖' },
  { name: 'Profile', component: ProfileScreen,   emoji: '👤' },
];

export function MainTabs() {
  const { isPro } = useStore();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: COLORS.bg2,
          borderTopColor: 'rgba(255,255,255,0.07)',
          borderTopWidth: 1,
          paddingBottom: 10,
          paddingTop: 8,
          height: 68,
        },
        tabBarActiveTintColor: isPro ? COLORS.gold : COLORS.em,
        tabBarInactiveTintColor: COLORS.sub,
        tabBarLabelStyle: { fontSize: 10, fontFamily: FONTS.bodyM, marginTop: 2 },
      }}
    >
      {TABS.map(tab => (
        <Tab.Screen key={tab.name} name={tab.name} component={tab.component}
          options={{
            tabBarIcon: ({ focused }) => (
              <View>
                <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.4 }}>{tab.emoji}</Text>
              </View>
            ),
          }}
        />
      ))}
    </Tab.Navigator>
  );
}

export function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, cardStyle: { backgroundColor: COLORS.bg } }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />
      <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
    </Stack.Navigator>
  );
}
