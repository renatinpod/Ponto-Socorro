import { Stack } from 'expo-router';
import { AuthProvider } from '@/contexts/AuthContext';
import { MunicipioProvider } from '@/contexts/MunicipioContext';

export default function RootLayout() {
  return (
    <AuthProvider>
      <MunicipioProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="signup" />
          <Stack.Screen name="login" />
        </Stack>
      </MunicipioProvider>
    </AuthProvider>
  );
}