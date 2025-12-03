import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

type StepEntry = {
  date: string;
  steps: number;
};

const STORAGE_KEY = "stepsEntries";

export default function StepsList() {
  const [entries, setEntries] = useState<StepEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [clearing, setClearing] = useState(false);

  const loadSteps = useCallback(async () => {
    setLoading(true);
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      const parsed: StepEntry[] = stored ? JSON.parse(stored) : [];
      setEntries(parsed);
    } catch (err) {
      console.warn("Failed to load steps", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadSteps();
    }, [loadSteps])
  );

  const clearSteps = useCallback(async () => {
    setClearing(true);
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      setEntries([]);
    } catch (err) {
      console.warn("Failed to clear steps", err);
    } finally {
      setClearing(false);
    }
  }, []);

  if (loading) {
    return <Text style={styles.loadingText}>Loading steps...</Text>;
  }

  if (!entries.length) {
    return (
      <View style={styles.emptyCard}>
        <Text style={styles.emptyText}>No steps logged yet. Add your first entry!</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
      <View style={styles.listHeader}>
        <Text style={styles.listHeaderText}>Saved entries</Text>
        <Pressable
          onPress={clearSteps}
          disabled={clearing}
          style={({ pressed }) => [
            styles.clearButton,
            pressed && styles.clearButtonPressed,
            clearing && styles.clearButtonDisabled,
          ]}
        >
          <Text style={styles.clearButtonText}>
            {clearing ? "Clearing..." : "Clear"}
          </Text>
        </Pressable>
      </View>
      {entries.map((entry, index) => {
        const dateLabel = new Date(entry.date).toLocaleDateString(undefined, {
          year: "numeric",
          month: "short",
          day: "numeric",
        });
        return (
          <View key={`${entry.date}-${index}`} style={styles.listItem}>
            <View>
              <Text style={styles.itemDate}>{dateLabel}</Text>
              <Text style={styles.itemCaption}>Saved in AsyncStorage</Text>
            </View>
            <Text style={styles.itemSteps}>{entry.steps.toLocaleString()} steps</Text>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#1e293b",
    backgroundColor: "#0b1224",
  },
  listContent: {
    paddingVertical: 6,
    paddingBottom: 10,
  },
  listHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#1f2a44",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  listHeaderText: {
    color: "#cbd5e1",
    fontSize: 14,
    fontWeight: "700",
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#1f2a44",
    backgroundColor: "#0e172d",
  },
  clearButtonPressed: {
    opacity: 0.85,
  },
  clearButtonDisabled: {
    opacity: 0.6,
  },
  clearButtonText: {
    color: "#f87171",
    fontSize: 13,
    fontWeight: "700",
  },
  listItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#1f2a44",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  itemDate: {
    color: "#e2e8f0",
    fontSize: 15,
    fontWeight: "700",
  },
  itemCaption: {
    color: "#94a3b8",
    fontSize: 12,
    marginTop: 2,
  },
  itemSteps: {
    color: "#22d3ee",
    fontSize: 15,
    fontWeight: "800",
  },
  loadingText: {
    color: "#cbd5e1",
    fontSize: 14,
  },
  emptyCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#1e293b",
    backgroundColor: "#0b1224",
    padding: 16,
  },
  emptyText: {
    color: "#94a3b8",
    fontSize: 14,
  },
});
