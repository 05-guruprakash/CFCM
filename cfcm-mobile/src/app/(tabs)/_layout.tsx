import type { ComponentProps } from 'react'
import { Tabs } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '../../src/auth'
import { C } from '../../src/ui'

type IconName = ComponentProps<typeof Ionicons>['name']
const icon = (name: IconName) => ({ tabBarIcon: ({ color, size }: { color: string; size: number }) => <Ionicons name={name} size={size} color={color} /> })

export default function TabsLayout() {
  const { user } = useAuth()
  const only = (roles: string[]) => (roles.includes(user?.role ?? '') ? undefined : (null as any))
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarStyle: { backgroundColor: '#000', borderTopColor: C.line }, tabBarActiveTintColor: '#fff', tabBarInactiveTintColor: '#666' }}>
      <Tabs.Screen name="home" options={{ title: 'Home', ...icon('home-outline') }} />
      <Tabs.Screen name="book" options={{ title: 'Book', href: only(['REPRESENTATIVE']), ...icon('calendar-outline') }} />
      <Tabs.Screen name="explore" options={{ title: '3D Campus', ...icon('cube-outline') }} />
      <Tabs.Screen name="report" options={{ title: 'Report', href: only(['REPRESENTATIVE']), ...icon('construct-outline') }} />
      <Tabs.Screen name="tasks" options={{ title: 'Tasks', href: only(['STAFF']), ...icon('clipboard-outline') }} />
      <Tabs.Screen name="assistant" options={{ title: 'Assistant', ...icon('sparkles-outline') }} />
      <Tabs.Screen name="alerts" options={{ href: null }} />
    </Tabs>
  )
}
