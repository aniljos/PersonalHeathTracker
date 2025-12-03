import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
// import StepsList from "./StepsList";
// import HealthList from "./HealthList";

export default function Dashboard() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>Dashboard</Text>
        <Text style={styles.subtitle}>
          You are logged in. Add your health metrics and goals here.
        </Text>
        <View style={styles.buttonRow}>
          <Pressable
            onPress={() => router.push("/steps")}
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={styles.buttonText}>Add steps</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push("/health")}
            style={({ pressed }) => [
              styles.secondary,
              pressed && styles.secondaryPressed,
            ]}
          >
            <Text style={styles.secondaryText}>Add health entry</Text>
          </Pressable>
        </View>

        {/* <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent steps</Text>
          <StepsList />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Health entries</Text>
          <HealthList />
        </View> */}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#0f172a" },
  container: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
  },
  title: {
    fontSize: 30,
    fontWeight: "800",
    color: "#e2e8f0",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: "#cbd5e1",
    lineHeight: 22,
  },
  button: {
    marginTop: 22,
    height: 50,
    borderRadius: 14,
    backgroundColor: "#22d3ee",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#22d3ee",
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    paddingHorizontal: 18,
    alignSelf: "flex-start",
  },
  buttonRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 18,
  },
  buttonPressed: { opacity: 0.85 },
  buttonText: {
    color: "#0b1224",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  secondary: {
    marginTop: 22,
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#1f2a44",
    backgroundColor: "#0e172d",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    alignSelf: "flex-start",
  },
  secondaryPressed: { opacity: 0.85 },
  secondaryText: {
    color: "#cbd5e1",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  section: {
    marginTop: 26,
  },
  sectionTitle: {
    color: "#e2e8f0",
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 12,
  },
});
