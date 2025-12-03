import {
  DrawerContentComponentProps,
  DrawerContentScrollView
} from "@react-navigation/drawer";
import Constants from "expo-constants";
import { useRouter } from "expo-router";
import { Drawer } from "expo-router/drawer";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
// import ProfileImage from "./ProfileImage";

function CustomDrawerContent(props: DrawerContentComponentProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const version =
    Constants.expoConfig?.version || Constants.expoConfig?.sdkVersion || "1.0.0";

  const handleLogout = () => {
    props.navigation.closeDrawer();
    router.replace("/");
  };

  return (
    <DrawerContentScrollView
      {...props}
      contentContainerStyle={[
        styles.drawerContainer,
        { paddingTop: Math.max(insets.top, 10), paddingBottom: Math.max(insets.bottom, 12) },
      ]}
    >
      <View style={styles.header}>
        {/* <ProfileImage /> */}
        <Text style={styles.appTitle}>Personal Health Tracker</Text>
        <Text style={styles.appSubtitle}>Wellness that meets you where you are</Text>
      </View>

      {/* <DrawerItemList {...props} /> */}

      <View style={styles.aboutCard}>
        <Text style={styles.sectionTitle}>About</Text>
        <Text style={styles.aboutText}>
          Track daily steps, log nutrition, and keep your habits visible. Version {version}
        </Text>
      </View>

      <Pressable
        onPress={handleLogout}
        style={({ pressed }) => [
          styles.logoutButton,
          pressed && styles.logoutButtonPressed,
        ]}
      >
        <Text style={styles.logoutText}>Logout</Text>
      </Pressable>
    </DrawerContentScrollView>
  );
}

export default function DrawerLayout() {
  return (
    <Drawer
      screenOptions={{
        headerStyle: { backgroundColor: "#0b1224" },
        headerTintColor: "#e2e8f0",
        headerTitleStyle: { fontWeight: "700", fontSize: 18 },
        drawerStyle: { backgroundColor: "#0f172a" },
        drawerActiveTintColor: "#22d3ee",
        drawerInactiveTintColor: "#cbd5e1",
      }}
      drawerContent={(props) => <CustomDrawerContent {...props} />}
    />
  );
}

const styles = StyleSheet.create({
  drawerContainer: {
    flex: 1,
    paddingTop: 10,
    paddingBottom: 20,
    backgroundColor: "#0f172a",
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#1e293b",
    marginBottom: 10,
  },
  appTitle: {
    color: "#e2e8f0",
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 0.2,
  },
  appSubtitle: {
    marginTop: 4,
    color: "#94a3b8",
    fontSize: 13,
    lineHeight: 18,
  },
  aboutCard: {
    marginTop: 16,
    marginHorizontal: 16,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1f2a44",
    backgroundColor: "#0b1224",
  },
  sectionTitle: {
    color: "#cbd5e1",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 6,
  },
  aboutText: {
    color: "#94a3b8",
    fontSize: 13,
    lineHeight: 18,
  },
  logoutButton: {
    marginTop: 18,
    marginHorizontal: 16,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: "#0e172d",
    borderWidth: 1,
    borderColor: "#1f2a44",
    alignItems: "center",
  },
  logoutButtonPressed: { opacity: 0.85 },
  logoutText: {
    color: "#f87171",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
});
