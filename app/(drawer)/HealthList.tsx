import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import {
  deleteHealthEntry,
  getHealthEntries,
  HealthEntry,
} from "../../db/healthDb";

export default function HealthList() {
  const [entries, setEntries] = useState<HealthEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const loadEntries = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getHealthEntries();
      setEntries(data);
    } catch (err) {
      console.warn("Failed to load health entries", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadEntries();
    }, [loadEntries])
  );

  if (loading) {
    return <Text style={styles.loadingText}>Loading health entries...</Text>;
  }

  if (!entries.length) {
    return (
      <View style={styles.emptyCard}>
        <Text style={styles.emptyText}>No health entries yet. Log your first one!</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
      {entries.map((entry) => {
        const dateLabel = new Date(entry.date).toLocaleDateString(undefined, {
          year: "numeric",
          month: "short",
          day: "numeric",
        });

        return (
          <View key={entry.id} style={styles.listItem}>
            <View style={styles.headerRow}>
              <Text style={styles.itemDate}>{dateLabel}</Text>
              <Pressable
                onPress={async () => {
                  setDeletingId(entry.id);
                  try {
                    await deleteHealthEntry(entry.id);
                    setEntries((prev) => prev.filter((i) => i.id !== entry.id));
                  } catch (err) {
                    console.warn("Failed to delete health entry", err);
                  } finally {
                    setDeletingId(null);
                  }
                }}
                disabled={deletingId === entry.id}
                style={({ pressed }) => [
                  styles.deleteButton,
                  pressed && styles.deleteButtonPressed,
                  deletingId === entry.id && styles.deleteButtonDisabled,
                ]}
              >
                <Text style={styles.deleteButtonText}>
                  {deletingId === entry.id ? "Deleting..." : "Delete"}
                </Text>
              </Pressable>
            </View>
            <View style={styles.row}>
              <Text style={styles.itemCaption}>Calories</Text>
              <Text style={styles.itemValue}>{entry.calories}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.itemCaption}>Sleep</Text>
              <Text style={styles.itemValue}>{entry.sleep} hrs</Text>
              <Text style={styles.itemCaption}>Workout</Text>
              <Text style={styles.itemValue}>{entry.workout} hrs</Text>
            </View>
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
  listItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#1f2a44",
    gap: 6,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  itemDate: {
    color: "#e2e8f0",
    fontSize: 15,
    fontWeight: "800",
  },
  itemCaption: {
    color: "#94a3b8",
    fontSize: 12,
  },
  itemValue: {
    color: "#22d3ee",
    fontSize: 13,
    fontWeight: "700",
  },
  deleteButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#1f2a44",
    backgroundColor: "#0e172d",
  },
  deleteButtonPressed: { opacity: 0.85 },
  deleteButtonDisabled: { opacity: 0.6 },
  deleteButtonText: {
    color: "#f87171",
    fontSize: 12,
    fontWeight: "700",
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
