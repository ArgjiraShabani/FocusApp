import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import API from "../../src/services/api";

export default function ResetPasswordScreen() {
  const params = useLocalSearchParams<{ email?: string }>();

  const [email, setEmail] = useState(params.email || "");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const handleResetPassword = async () => {
    if (!email.trim() || !resetCode.trim() || !newPassword.trim()) {
      Alert.alert("Missing fields", "Please fill in all fields");
      return;
    }

    try {
      await API.post("/auth/reset-password", {
        email: email.trim(),
        resetCode: resetCode.trim(),
        newPassword,
      });

      Alert.alert("Success", "Password reset successful");
      router.replace("/auth/login");
    } catch (err: any) {
      Alert.alert("Error", err.response?.data?.message || "Could not reset password");
    }
  };

  return (
    <View style={{ flex: 1, padding: 20, justifyContent: "center", backgroundColor: "#F8FAFC" }}>
      <Text style={{ fontSize: 28, fontWeight: "800", marginBottom: 10 }}>
        Reset Password
      </Text>

      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        style={inputStyle}
      />

      <TextInput
        placeholder="Reset code"
        value={resetCode}
        onChangeText={setResetCode}
        keyboardType="number-pad"
        style={inputStyle}
      />

      <TextInput
        placeholder="New password"
        value={newPassword}
        onChangeText={setNewPassword}
        secureTextEntry
        style={inputStyle}
      />

      <TouchableOpacity onPress={handleResetPassword} style={buttonStyle}>
        <Text style={{ color: "#fff", fontWeight: "800" }}>Reset Password</Text>
      </TouchableOpacity>
    </View>
  );
}

const inputStyle = {
  backgroundColor: "#fff",
  borderWidth: 1,
  borderColor: "#D1D5DB",
  borderRadius: 12,
  padding: 14,
  marginBottom: 14,
  fontSize: 16,
};

const buttonStyle = {
  backgroundColor: "#5F7F5C",
  padding: 15,
  borderRadius: 12,
  alignItems: "center" as const,
};