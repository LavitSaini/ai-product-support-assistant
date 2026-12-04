import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { adminLoginUser } from "../../services/authService";
import { useAuth } from "../../context/AuthContext";

const AdminLoginScreen = () => {
  const { signIn } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [key, setKey] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAdminLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Validation Error", "Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await adminLoginUser({
        email: email.trim(),
        password,
        key
      });

      // Update authentication state
      await signIn(response.token, response.user);

      Alert.alert("Success", "Admin login successful!");
    } catch (error) {
      console.log("Admin login error:", error.response?.data || error.message);

      const message =
        error.response?.data?.message ||
        error.message ||
        "Unable to login. Please try again.";

      Alert.alert("Login Failed", message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-slate-50"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />

      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          paddingHorizontal: 24,
          paddingVertical: 32,
        }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View className="items-center mb-10">
          <View className="w-20 h-20 rounded-2xl bg-blue-600 items-center justify-center mb-5">
            <Ionicons name="shield-checkmark" size={42} color="#ffffff" />
          </View>

          <Text className="text-3xl font-bold text-slate-900">
            Admin Portal
          </Text>

          <Text className="text-slate-500 text-base mt-2 text-center">
            Sign in to manage your AI Product Support Assistant
          </Text>
        </View>

        {/* Login Card */}
        <View className="bg-white rounded-3xl p-6 border border-slate-200">
          <Text className="text-xl font-bold text-slate-900 mb-2">
            Welcome Back
          </Text>

          <Text className="text-slate-500 mb-7">
            Enter your administrator credentials.
          </Text>

          {/* Email */}
          <Text className="text-sm font-semibold text-slate-700 mb-2">
            Email Address
          </Text>

          <View className="flex-row items-center border border-slate-200 rounded-xl px-4 mb-5 bg-slate-50">
            <Ionicons name="mail-outline" size={20} color="#64748b" />

            <TextInput
              className="flex-1 py-4 px-3 text-slate-900"
              placeholder="Enter admin email"
              placeholderTextColor="#94a3b8"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!loading}
              returnKeyType="next"
            />
          </View>

          {/* Password */}
          <Text className="text-sm font-semibold text-slate-700 mb-2">
            Password
          </Text>

          <View className="flex-row items-center border border-slate-200 rounded-xl px-4 mb-7 bg-slate-50">
            <Ionicons name="lock-closed-outline" size={20} color="#64748b" />

            <TextInput
              className="flex-1 py-4 px-3 text-slate-900"
              placeholder="Enter admin password"
              placeholderTextColor="#94a3b8"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              editable={!loading}
              returnKeyType="done"
              onSubmitEditing={handleAdminLogin}
            />

            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              disabled={loading}
            >
              <Ionicons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={21}
                color="#64748b"
              />
            </TouchableOpacity>
          </View>

          {/* SECRET KEY */}
          <Text className="text-sm font-semibold text-slate-700 mb-2">
            Admin Secret Key
          </Text>

          <View className="flex-row items-center border border-slate-200 rounded-xl px-4 mb-5 bg-slate-50">
            <Ionicons name="key-outline" size={20} color="#64748b" />

            <TextInput
              className="flex-1 py-4 px-3 text-slate-900"
              placeholder="Enter admin secret key"
              placeholderTextColor="#94a3b8"
              value={key}
              onChangeText={setKey}
              autoCapitalize="none"
              autoCorrect={false}
              editable={!loading}
              returnKeyType="next"
            />
          </View>

          {/* Login Button */}
          <TouchableOpacity
            onPress={handleAdminLogin}
            disabled={loading}
            activeOpacity={0.8}
            className={`rounded-xl py-4 items-center justify-center ${
              loading ? "bg-blue-400" : "bg-blue-600"
            }`}
          >
            {loading ? (
              <View className="flex-row items-center">
                <ActivityIndicator color="#ffffff" />
                <Text className="text-white font-bold ml-3">Signing In...</Text>
              </View>
            ) : (
              <Text className="text-white font-bold text-base">
                Admin Login
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View className="mt-8 items-center">
          <View className="flex-row items-center">
            <Ionicons
              name="shield-checkmark-outline"
              size={15}
              color="#64748b"
            />
            <Text className="text-slate-500 text-xs ml-2">
              Restricted access for authorized administrators only
            </Text>
          </View>

          <Text className="text-slate-400 text-xs mt-4">
            AI Product Support Assistant
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default AdminLoginScreen;
