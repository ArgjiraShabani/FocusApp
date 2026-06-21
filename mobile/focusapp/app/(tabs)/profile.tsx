import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API from "../../src/services/api";

export default function ProfileScreen() {
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const fetchProfile = async () => {
    try {
      const res = await API.get("/user/profile");
      setUser(res.data);
    } catch (err: any) {
      console.log("PROFILE ERROR:", err.response?.data || err.message);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const changePassword = async () => {
    if (!currentPassword || !newPassword) {
      Alert.alert("Missing fields", "Please fill in both password fields");
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert("Weak password", "Password must be at least 6 characters");
      return;
    }

    try {
      await API.put("/user/change-password", {
        currentPassword,
        newPassword,
      });

      Alert.alert("Success", "Password changed successfully");
      setCurrentPassword("");
      setNewPassword("");
    } catch (err: any) {
      Alert.alert("Error", err.response?.data?.message || "Could not change password");
    }
  };

  const logout = async () => {
    await AsyncStorage.removeItem("token");
    router.replace("/auth/login");
  };

  const deleteAccount = () => {
    Alert.alert("Delete account", "This will permanently delete your account.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await API.delete("/user/delete-account");
            await AsyncStorage.removeItem("token");
            router.replace("/auth/register");
          } catch (err: any) {
            Alert.alert("Error", err.response?.data?.message || "Could not delete account");
          }
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Profile</Text>
          <Text style={styles.subtitle}>Manage your account settings</Text>
        </View>

        <View style={styles.avatar}>
          <Ionicons name="person-outline" size={28} color="#5F7F5C" />
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.infoRow}>
          <View style={styles.smallIconCircle}>
            <Ionicons name="person-outline" size={20} color="#5F7F5C" />
          </View>

          <View>
            <Text style={styles.label}>Name</Text>
            <Text style={styles.value}>{user?.name || "Loading..."}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <View style={styles.smallIconCircle}>
            <Ionicons name="mail-outline" size={20} color="#5F7F5C" />
          </View>

          <View>
            <Text style={styles.label}>Email</Text>
            <Text style={styles.value}>{user?.email || "Loading..."}</Text>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Change Password</Text>

        <View style={styles.inputWrapper}>
          <Ionicons name="lock-closed-outline" size={20} color="#6B7280" />

          <TextInput
            placeholder="Current password"
            placeholderTextColor="#9CA3AF"
            secureTextEntry={!showCurrentPassword}
            value={currentPassword}
            onChangeText={setCurrentPassword}
            style={styles.input}
          />

          <TouchableOpacity onPress={() => setShowCurrentPassword(!showCurrentPassword)}>
            <Ionicons
              name={showCurrentPassword ? "eye-off-outline" : "eye-outline"}
              size={20}
              color="#6B7280"
            />
          </TouchableOpacity>
        </View>

        <View style={styles.inputWrapper}>
          <Ionicons name="key-outline" size={20} color="#6B7280" />

          <TextInput
            placeholder="New password"
            placeholderTextColor="#9CA3AF"
            secureTextEntry={!showNewPassword}
            value={newPassword}
            onChangeText={setNewPassword}
            style={styles.input}
          />

          <TouchableOpacity onPress={() => setShowNewPassword(!showNewPassword)}>
            <Ionicons
              name={showNewPassword ? "eye-off-outline" : "eye-outline"}
              size={20}
              color="#6B7280"
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={changePassword} style={styles.primaryButton}>
          <Text style={styles.primaryText}>Change Password</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity onPress={logout} style={styles.secondaryButton}>
        <Ionicons name="log-out-outline" size={20} color="#1F2933" />
        <Text style={styles.secondaryText}>Logout</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={deleteAccount} style={styles.dangerButton}>
        <Ionicons name="trash-outline" size={20} color="#FFFFFF" />
        <Text style={styles.dangerText}>Delete Account</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F8F4",
  },

  content: {
    padding: 20,
    paddingTop: 56,
    paddingBottom: 34,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },

  title: {
    fontSize: 30,
    fontWeight: "800",
    color: "#1F2933",
  },

  subtitle: {
    marginTop: 6,
    fontSize: 15,
    color: "#6B7280",
  },

  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "#E3EBDD",
    alignItems: "center",
    justifyContent: "center",
  },

  card: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#D8E0D2",
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  smallIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#E3EBDD",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  divider: {
    height: 1,
    backgroundColor: "#E5EAE1",
    marginVertical: 16,
  },

  label: {
    color: "#6B7280",
    fontSize: 13,
    marginBottom: 3,
  },

  value: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1F2933",
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 14,
    color: "#1F2933",
  },

  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAF7",
    borderWidth: 1,
    borderColor: "#D8E0D2",
    borderRadius: 14,
    paddingHorizontal: 14,
    marginBottom: 12,
  },

  input: {
    flex: 1,
    paddingVertical: 14,
    marginLeft: 10,
    fontSize: 16,
    color: "#1F2933",
  },

  primaryButton: {
    backgroundColor: "#5F7F5C",
    padding: 15,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 4,
  },

  primaryText: {
    color: "#FFFFFF",
    fontWeight: "800",
  },

  secondaryButton: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: "#E3EBDD",
    padding: 15,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },

  secondaryText: {
    color: "#1F2933",
    fontWeight: "800",
  },

  dangerButton: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: "#B84A3A",
    padding: 15,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
  },

  dangerText: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
});