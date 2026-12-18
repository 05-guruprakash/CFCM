import { Platform, Pressable, RefreshControl, ScrollView, Text, TextInput, View, type TextInputProps, type TextStyle } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { ReactNode } from 'react'

export const C = { bg: '#050505', fg: '#ffffff', mut: '#8a8a8a', line: '#262626', card: '#0d0d0d' }
export const mono = Platform.select({ ios: 'Menlo', default: 'monospace' })

export function Screen({ children, onRefresh, refreshing = false }: { children: ReactNode; onRefresh?: () => void; refreshing?: boolean }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 48, gap: 12 }}
        keyboardShouldPersistTaps="handled"
        refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" /> : undefined}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  )
}

export const H = ({ children }: { children: ReactNode }) => (
  <Text style={{ color: C.fg, fontWeight: '800', fontSize: 20, letterSpacing: 3, textTransform: 'uppercase' }}>{children}</Text>
)

export function Tx({ children, dim, small, bold, style }: { children: ReactNode; dim?: boolean; small?: boolean; bold?: boolean; style?: TextStyle }) {
  return (
    <Text style={[{ color: dim ? C.mut : C.fg, fontSize: small ? 11 : 14, fontFamily: small ? mono : undefined, fontWeight: bold ? '700' : '400' }, style]}>
      {children}
    </Text>
  )
}

export function Btn({ title, onPress, outline, disabled, small }: { title: string; onPress: () => void; outline?: boolean; disabled?: boolean; small?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={{
        backgroundColor: outline ? 'transparent' : C.fg, borderWidth: 1, borderColor: C.fg,
        paddingVertical: small ? 8 : 13, paddingHorizontal: small ? 12 : 18, alignItems: 'center', opacity: disabled ? 0.4 : 1,
      }}
    >
      <Text style={{ color: outline ? C.fg : '#000', fontWeight: '700', letterSpacing: 1.5, fontSize: small ? 11 : 13, textTransform: 'uppercase' }}>{title}</Text>
    </Pressable>
  )
}

export function Chip({ label, on, onPress }: { label: string; on?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={{ borderWidth: 1, borderColor: on ? C.fg : C.line, backgroundColor: on ? C.fg : 'transparent', paddingHorizontal: 10, paddingVertical: 6 }}>
      <Text style={{ color: on ? '#000' : C.fg, fontFamily: mono, fontSize: 11, textTransform: 'uppercase' }}>{label}</Text>
    </Pressable>
  )
}

export const Row = ({ children }: { children: ReactNode }) => <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View>
export const Card = ({ children, on }: { children: ReactNode; on?: boolean }) => (
  <View style={{ borderWidth: 1, borderColor: on ? C.fg : C.line, backgroundColor: C.card, padding: 14, gap: 6 }}>{children}</View>
)
export const Field = (p: TextInputProps) => (
  <TextInput placeholderTextColor="#555" {...p} style={[{ borderWidth: 1, borderColor: C.line, color: C.fg, paddingHorizontal: 12, paddingVertical: 11, fontSize: 14, backgroundColor: '#0a0a0a' }, p.style]} />
)
export const Err = ({ e }: { e: unknown }) => <Text style={{ color: '#ff6b6b', fontSize: 13 }}>{(e as any)?.response?.data?.message ?? (e as any)?.message ?? 'Error'}</Text>
