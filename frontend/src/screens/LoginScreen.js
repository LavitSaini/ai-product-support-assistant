import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  StatusBar,
} from "react-native";

import { Alert } from "react-native";
import { loginUser } from "../services/authService.js";
import { useAuth } from "../context/AuthContext";

const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  const { signIn } = useAuth();

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Error", "Please enter email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await loginUser({
        email: email.trim(),
        password,
      });

      // Update global authentication state
      signIn(response.token, response.user);

      Alert.alert("Success", response.message);
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Something went wrong!";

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
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />

      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1 justify-center px-7 py-12">
          {/* Logo and App Name */}
          <View className="items-center mb-12">
            <View className="w-20 h-20 bg-teal-700 rounded-3xl items-center justify-center shadow-lg shadow-teal-900/20">
              <Text className="text-white text-3xl font-extrabold">AI</Text>
            </View>

            <Text className="text-2xl font-extrabold text-slate-900 mt-5">
              AI Product Support
            </Text>

            <Text className="text-slate-500 text-sm mt-2 text-center">
              Smart help for the products you rely on
            </Text>
          </View>

          {/* Welcome Heading */}
          <View className="mb-8">
            <Text className="text-3xl font-bold text-slate-900">
              Welcome back
            </Text>

            <Text className="text-slate-500 text-base mt-2">
              Sign in to continue to your support assistant.
            </Text>
          </View>

          {/* Email Input */}
          <View className="mb-5">
            <Text className="text-slate-700 font-semibold mb-2">
              Email address
            </Text>

            <View className="flex-row items-center bg-white border border-slate-200 rounded-2xl px-4 h-14">
              <Text className="text-slate-400 text-lg mr-3">@</Text>

              <TextInput
                className="flex-1 text-slate-900 text-base"
                placeholder="you@example.com"
                placeholderTextColor="#94A3B8"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={email}
                onChangeText={setEmail}
              />
            </View>
          </View>

          {/* Password Input */}
          <View>
            <Text className="text-slate-700 font-semibold mb-2">Password</Text>

            <View className="flex-row items-center bg-white border border-slate-200 rounded-2xl px-4 h-14">
              <Text className="text-slate-400 text-lg mr-3">●</Text>

              <TextInput
                className="flex-1 text-slate-900 text-base"
                placeholder="Enter your password"
                placeholderTextColor="#94A3B8"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
              />

              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Text className="text-teal-700 font-semibold text-sm">
                  {showPassword ? "Hide" : "Show"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Login Button */}
          <TouchableOpacity
            onPress={handleLogin}
            disabled={loading}
            className="bg-teal-600 py-4 rounded-xl mt-8"
          >
            <Text className="text-white text-center font-bold">
              {loading ? "Signing in..." : "Sign In"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.navigate("AdminLogin")}
            className="bg-teal-600 py-4 rounded-xl mt-5"
          >
            <Text className="text-white text-center font-bold">
              Login as Administrator
            </Text>
          </TouchableOpacity>

          {/* Signup Navigation */}
          <View className="flex-row justify-center mt-8">
            <Text className="text-slate-500">New to AI Product Support?</Text>

            <TouchableOpacity onPress={() => navigation.navigate("Register")}>
              <Text className="text-teal-700 font-bold ml-1">
                Create account
              </Text>
            </TouchableOpacity>
          </View>

          {/* Security Note */}
          <View className="flex-row items-center justify-center mt-12">
            <Text className="text-slate-400 text-xs">
              Your product information stays secure
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default LoginScreen;
