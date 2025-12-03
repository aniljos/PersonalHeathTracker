import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,

  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

export default function Index() {
  const router = useRouter();
  const [email, setEmail] = useState("abc@gmail.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  const validateEmail = (value: string) =>
    /^\S+@\S+\.\S+$/.test(value.trim());

  useEffect(() => {
    let isMounted = true;

    const checkExistingSession = async () => {
      try {
        const [storedToken, storedValidity] = await Promise.all([
          SecureStore.getItemAsync("userToken"),
          SecureStore.getItemAsync("validityTime"),
        ]);

        const expiresAt = storedValidity ? Number(storedValidity) : undefined;
        const nowSeconds = Math.floor(Date.now() / 1000);

        if (
          storedToken &&
          expiresAt &&
          !Number.isNaN(expiresAt) &&
          expiresAt > nowSeconds
        ) {
          console.log("Session check:", { storedToken, expiresAt, nowSeconds });
          router.replace("/(drawer)/dashboard");
          return;
        }

        if (storedToken || storedValidity) {
          await Promise.all([
            SecureStore.deleteItemAsync("userToken"),
            SecureStore.deleteItemAsync("validityTime"),
          ]);
        }
      } catch (err) {
        console.warn("Session check failed", err);
      } finally {
        if (isMounted) {
          setCheckingSession(false);
        }
      }
    };

    checkExistingSession();

    return () => {
      isMounted = false;
    };
  }, [router]);

  const handleLogin = () => {
    setError("");

    if (!validateEmail(email)) {
      setError("Enter a valid email address.");
      return;
    }

    if (password.trim().length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    async function generteToken() {
      const userToken = "dummy-auth-token";
      const validityWindowSeconds = 30; // short window to make testing easier
      const expiresAtSeconds = Math.floor(Date.now() / 1000) + validityWindowSeconds;

      await SecureStore.setItemAsync("userToken", userToken);
      await SecureStore.setItemAsync("validityTime", expiresAtSeconds.toString());
      console.log("Login successful, token stored:", userToken);
    }

    // Fake async login to mimic a network call
    setTimeout(async () => {
      await generteToken();


      setLoading(false);
      router.replace("/(drawer)/dashboard");
    }, 900);
  };

  if (checkingSession) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={[styles.safeArea, styles.centered]}>
          <ActivityIndicator color="#22d3ee" />
          <Text style={styles.checkingText}>Checking session...</Text>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.backgroundAccent} />
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.container}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.header}>
              <Text style={styles.title}>Personal Health Tracker</Text>
              <Text style={styles.subtitle}>
                Track your wellbeing, set goals, and stay consistent.
              </Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Welcome back</Text>
              <Text style={styles.cardSubtitle}>
                Sign in to continue where you left off.
              </Text>

              <View style={styles.field}>
                <Text style={styles.label}>Email</Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="you@example.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={styles.input}
                  placeholderTextColor="#9ca3af"
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Password</Text>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Enter your password"
                  secureTextEntry
                  style={styles.input}
                  placeholderTextColor="#9ca3af"
                />
              </View>

              {!!error && <Text style={styles.errorText}>{error}</Text>}

              <Pressable
                onPress={handleLogin}
                style={({ pressed }) => [
                  styles.button,
                  pressed && styles.buttonPressed,
                ]}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>Login</Text>
                )}
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0f172a",
  },
  flex: { flex: 1 },
  container: {
    flexGrow: 1,
    padding: 24,
    paddingBottom: 32,
    justifyContent: "center",
  },
  backgroundAccent: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "#22d3ee33",
    top: -60,
    right: -60,
  },
  header: {
    marginBottom: 28,
  },
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: "#e2e8f0",
    letterSpacing: 0.2,
  },
  subtitle: {
    marginTop: 8,
    fontSize: 16,
    color: "#cbd5e1",
    lineHeight: 22,
  },
  card: {
    backgroundColor: "#0b1224",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#1e293b",
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#e2e8f0",
  },
  cardSubtitle: {
    fontSize: 14,
    color: "#94a3b8",
    marginTop: 4,
    marginBottom: 16,
  },
  field: {
    marginBottom: 14,
  },
  label: {
    color: "#cbd5e1",
    marginBottom: 6,
    fontSize: 14,
    fontWeight: "600",
  },
  input: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1f2a44",
    paddingHorizontal: 14,
    color: "#e2e8f0",
    backgroundColor: "#0e172d",
  },
  errorText: {
    color: "#f87171",
    marginBottom: 10,
    fontSize: 13,
  },
  button: {
    marginTop: 6,
    height: 52,
    borderRadius: 14,
    backgroundColor: "#22d3ee",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#22d3ee",
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonText: {
    color: "#0b1224",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  centered: {
    alignItems: "center",
    justifyContent: "center",
  },
  checkingText: {
    marginTop: 10,
    color: "#cbd5e1",
    fontSize: 14,
  },
});
