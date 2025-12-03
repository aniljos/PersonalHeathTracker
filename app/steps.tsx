import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker, {
  DateTimePickerAndroid,
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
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

type StepEntry = {
  date: string;
  steps: number;
};

export default function Steps() {
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [steps, setSteps] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [showInlinePicker, setShowInlinePicker] = useState(false);

  const formattedDate = useMemo(
    () =>
      selectedDate.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
    [selectedDate]
  );

  const onChange = (_event: DateTimePickerEvent, date?: Date) => {
    if (date) {
      setSelectedDate(date);
    }
  };

  const openPicker = () => {
    if (Platform.OS === "android") {
      DateTimePickerAndroid.open({
        value: selectedDate,
        onChange,
        mode: "date",
      });
    } else {
      setShowInlinePicker((prev) => !prev);
    }
  };

  async function saveSteps(numericSteps: number){
     try {
      const key = "stepsEntries";
      const existingRaw = await AsyncStorage.getItem(key);
      const existing: StepEntry[] = existingRaw ? JSON.parse(existingRaw) : [];
      const newEntry: StepEntry = {
        date: selectedDate.toISOString(),
        steps: numericSteps,
      };

      await AsyncStorage.setItem(key, JSON.stringify([newEntry, ...existing]));
      setStatus(
        `Saved ${numericSteps} steps for ${selectedDate.toLocaleDateString()}`
      );
      setSteps("");
    } catch (err) {
      console.warn("Failed to save steps", err);
      setError("Could not save steps. Please try again.");
    }
  }
  const handleSave = async () => {
    setError("");
    setStatus("");

  

    const numericSteps = Number(steps);
    if (!steps.trim() || Number.isNaN(numericSteps) || numericSteps <= 0) {
      setError("Enter a valid number of steps.");
      return;
    }
    await saveSteps(numericSteps);
   
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.container}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.title}>Add steps</Text>
            <Text style={styles.subtitle}>
              Log walking or running steps with a quick date selection.
            </Text>
            <Pressable
              onPress={() => router.back()}
              style={({ pressed }) => [
                styles.closeButton,
                pressed && styles.closeButtonPressed,
              ]}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </Pressable>

            <View style={styles.card}>
              <Text style={styles.label}>Date</Text>
              <Pressable
                onPress={openPicker}
                style={({ pressed }) => [
                  styles.dateButton,
                  pressed && styles.dateButtonPressed,
                ]}
              >
                <Text style={styles.dateText}>{formattedDate}</Text>
                <Text style={styles.dateHint}>
                  {Platform.OS === "android" ? "Tap to pick" : "Tap to toggle"}
                </Text>
              </Pressable>

              {Platform.OS !== "android" && showInlinePicker && (
                <View style={styles.inlinePicker}>
                  <DateTimePicker
                    value={selectedDate}
                    onChange={onChange}
                    mode="date"
                  />
                </View>
              )}

              <View style={styles.field}>
                <Text style={styles.label}>Steps</Text>
                <TextInput
                  value={steps}
                  onChangeText={setSteps}
                  placeholder="e.g., 6500"
                  keyboardType="number-pad"
                  style={styles.input}
                  placeholderTextColor="#9ca3af"
                />
              </View>

              {!!error && <Text style={styles.errorText}>{error}</Text>}
              {!!status && <Text style={styles.statusText}>{status}</Text>}

              <Pressable
                onPress={handleSave}
                style={({ pressed }) => [
                  styles.button,
                  pressed && styles.buttonPressed,
                ]}
              >
                <Text style={styles.buttonText}>Save steps</Text>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#0f172a" },
  flex: { flex: 1 },
  container: {
    flexGrow: 1,
    padding: 24,
    paddingBottom: 32,
  },
  title: {
    fontSize: 30,
    fontWeight: "800",
    color: "#e2e8f0",
  },
  subtitle: {
    fontSize: 16,
    color: "#cbd5e1",
    marginTop: 6,
    marginBottom: 18,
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
  },
  label: {
    color: "#cbd5e1",
    marginBottom: 8,
    fontSize: 14,
    fontWeight: "600",
  },
  dateButton: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1f2a44",
    backgroundColor: "#0e172d",
  },
  dateButtonPressed: {
    opacity: 0.85,
  },
  dateText: { color: "#e2e8f0", fontSize: 16, fontWeight: "600" },
  dateHint: { color: "#94a3b8", marginTop: 4, fontSize: 13 },
  inlinePicker: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: "#1f2a44",
    borderRadius: 12,
    overflow: "hidden",
  },
  field: {
    marginTop: 16,
    marginBottom: 10,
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
  buttonPressed: { opacity: 0.85 },
  buttonText: {
    color: "#0b1224",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  errorText: {
    color: "#f87171",
    marginBottom: 6,
    fontSize: 13,
  },
  statusText: {
    color: "#4ade80",
    marginBottom: 6,
    fontSize: 13,
  },
  closeButton: {
    alignSelf: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#1f2a44",
    backgroundColor: "#0e172d",
    marginBottom: 12,
  },
  closeButtonPressed: { opacity: 0.85 },
  closeButtonText: {
    color: "#cbd5e1",
    fontSize: 14,
    fontWeight: "600",
  },
});
