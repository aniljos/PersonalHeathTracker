import { Directory, File, Paths } from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

const profileDir = new Directory(Paths.document, "profile");
const avatarFile = new File(profileDir, "avatar.jpg");
const cacheBuster = () => `?t=${Date.now()}`;

export default function ProfileImage() {
  const [uri, setUri] = useState<string | null>(null);
  const [status, requestPermission] = ImagePicker.useMediaLibraryPermissions();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    try {
      if (avatarFile.exists) {
        setUri(avatarFile.uri);
      }
    } catch (err) {
      console.warn("Failed to load profile image", err);
    }
  }, []);

  const ensurePermission = async () => {
    if (status?.granted) return true;
    const res = await requestPermission();
    return res.granted;
  };

  const pickImage = async () => {
    const allowed = await ensurePermission();
    if (!allowed) {
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled || !result.assets?.length) return;

    const asset = result.assets[0];
    if (!asset.uri) return;

    try {
      setSaving(true);

      if (!profileDir.exists) {
        profileDir.create({ intermediates: true, overwrite: true });
      }

      const source = new File(asset.uri);
      if (avatarFile.exists) {
        avatarFile.delete();
      }
      source.copy(avatarFile);
      setUri(`${avatarFile.uri}${cacheBuster()}`);
      console.log("Profile image saved to", avatarFile.uri);
    } catch (err) {
      console.warn("Failed to save profile image", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.avatarWrap}>
        {uri ? (
          <Image source={{ uri }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.placeholder]}>
            <Text style={styles.placeholderText}>Add photo</Text>
          </View>
        )}
      </View>
      <Pressable
        onPress={pickImage}
        style={({ pressed }) => [
          styles.button,
          pressed && styles.buttonPressed,
          saving && styles.buttonDisabled,
        ]}
        disabled={saving}
      >
        <Text style={styles.buttonText}>{saving ? "Saving..." : "Upload"}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  avatarWrap: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 2,
    borderColor: "#1f2a44",
    overflow: "hidden",
    backgroundColor: "#0b1224",
  },
  avatar: {
    width: "100%",
    height: "100%",
  },
  placeholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderText: {
    color: "#94a3b8",
    fontSize: 12,
  },
  button: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#1f2a44",
    backgroundColor: "#0e172d",
  },
  buttonPressed: { opacity: 0.85 },
  buttonDisabled: { opacity: 0.7 },
  buttonText: {
    color: "#22d3ee",
    fontSize: 14,
    fontWeight: "700",
  },
});
