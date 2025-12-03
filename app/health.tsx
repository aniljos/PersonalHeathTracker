import DateTimePicker, {
  DateTimePickerAndroid,
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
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
import { SafeAreaView } from "react-native-safe-area-context";
import { initHealthTable } from "../db/healthDb";

export default function Health() {
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [calories, setCalories] = useState("");
  const [sleep, setSleep] = useState("");
  const [workout, setWorkout] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [showInlinePicker, setShowInlinePicker] = useState(false);
  const [saving, setSaving] = useState(false);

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

  useEffect(() => {
    let isMounted = true;
    initHealthTable().catch((err) => {
      if (isMounted) {
        console.warn("Failed to initialize health table", err);
        setError("Could not prepare storage. Please reopen the app.");
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSave = () => {
    setError("");
    setMessage("");

    const caloriesNum = Number(calories);
    const sleepNum = Number(sleep);
    const workoutNum = Number(workout);

    const invalid =
      !calories ||
      !sleep ||
      !workout ||
      Number.isNaN(caloriesNum) ||
      Number.isNaN(sleepNum) ||
      Number.isNaN(workoutNum) ||
      caloriesNum <= 0 ||
      sleepNum < 0 ||
      workoutNum < 0;

    if (invalid) {
      setError("Enter valid numbers for all fields.");
      return;
    }

        setMessage(
          `Saved entry for ${selectedDate.toLocaleDateString()}: ${caloriesNum} kcal, ${sleepNum} hrs sleep, ${workoutNum} hrs workout.`
        );
    //setSaving(true);

    // insertHealthEntry({
    //   date: selectedDate.toISOString(),
    //   calories: caloriesNum,
    //   sleep: sleepNum,
    //   workout: workoutNum,
    // })
    //   .then(() => {
    //     setMessage(
    //       `Saved entry for ${selectedDate.toLocaleDateString()}: ${caloriesNum} kcal, ${sleepNum} hrs sleep, ${workoutNum} hrs workout.`
    //     );
    //     setCalories("");
    //     setSleep("");
    //     setWorkout("");
    //   })
    //   .catch((err) => {
    //     console.warn("Failed to save health entry", err);
    //     setError("Could not save entry. Please try again.");
    //   })
    //   .finally(() => setSaving(false));
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>Add health entry</Text>
          <Text style={styles.subtitle}>
            Track calories, sleep duration, and workout time for the day.
          </Text>

          <View style={styles.row}>
            <Pressable
              onPress={() => router.back()}
              style={({ pressed }) => [
                styles.secondaryButton,
                pressed && styles.secondaryPressed,
              ]}
            >
              <Text style={styles.secondaryText}>Close</Text>
            </Pressable>
            <Pressable
              onPress={handleSave}
              disabled={saving}
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.primaryPressed,
                saving && styles.primaryDisabled,
              ]}
            >
              <Text style={styles.primaryText}>{saving ? "Saving..." : "Save"}</Text>
            </Pressable>
          </View>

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
              <Text style={styles.label}>Calories (kcal)</Text>
              <TextInput
                value={calories}
                onChangeText={setCalories}
                placeholder="e.g., 2100"
                keyboardType="numeric"
                style={styles.input}
                placeholderTextColor="#9ca3af"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Sleep time (hours)</Text>
              <TextInput
                value={sleep}
                onChangeText={setSleep}
                placeholder="e.g., 7.5"
                keyboardType="numeric"
                style={styles.input}
                placeholderTextColor="#9ca3af"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Workout time (hours)</Text>
              <TextInput
                value={workout}
                onChangeText={setWorkout}
                placeholder="e.g., 1"
                keyboardType="numeric"
                style={styles.input}
                placeholderTextColor="#9ca3af"
              />
            </View>

            {!!error && <Text style={styles.errorText}>{error}</Text>}
            {!!message && <Text style={styles.statusText}>{message}</Text>}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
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
  dateButtonPressed: { opacity: 0.85 },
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
  errorText: {
    color: "#f87171",
    marginTop: 4,
    fontSize: 13,
  },
  statusText: {
    color: "#4ade80",
    marginTop: 4,
    fontSize: 13,
  },
  row: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 12,
  },
  secondaryButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1f2a44",
    backgroundColor: "#0e172d",
  },
  secondaryPressed: { opacity: 0.85 },
  secondaryText: { color: "#cbd5e1", fontWeight: "600" },
  primaryButton: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "#22d3ee",
    shadowColor: "#22d3ee",
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  primaryPressed: { opacity: 0.85 },
  primaryDisabled: { opacity: 0.7 },
  primaryText: {
    color: "#0b1224",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
});
