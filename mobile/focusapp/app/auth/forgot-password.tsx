import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert } from "react-native";
import { router } from "expo-router";
import API from "../../src/services/api";

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      Alert.alert("Missing email", "Please enter your email");
      return;
    }

    try {
      await API.post("/auth/forgot-password", {
  email: email.trim(),
});

Alert.alert(
  "Check your email",
  "A password reset code was sent to your email."
);

      router.push({
        pathname: "/auth/reset-password",
        params: { email: email.trim() },
      });
    } catch (err: any) {
      Alert.alert("Error", err.response?.data?.message || "Could not create reset code");
    }
  };

  return (
    <View style={{ flex: 1, padding: 20, justifyContent: "center", backgroundColor: "#F8FAFC" }}>
      <Text style={{ fontSize: 28, fontWeight: "800", marginBottom: 10 }}>
        Forgot Password
      </Text>

      <Text style={{ color: "#6B7280", marginBottom: 24 }}>
        Enter your email and we will send you a reset code.
      </Text>

      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        style={inputStyle}
      />

      <TouchableOpacity onPress={handleForgotPassword} style={buttonStyle}>
        <Text style={{ color: "#fff", fontWeight: "800" }}>Send Reset Code</Text>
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