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
import { registerUser } from "../services/authService";
import { useAuth } from "../context/AuthContext";

const RegisterScreen = ({ navigation }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  const { signIn } = useAuth();

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      Alert.alert("Error", "Please fill all fields.");
      return;
    }

    if (password.length < 8) {
      Alert.alert("Error", "Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await registerUser({
        name: name.trim(),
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

      Alert.alert("Registration Failed", message);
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
        <View className="flex-1 justify-center px-7 py-10">
          {/* Back Button */}
          <TouchableOpacity
            onPress={() => navigation.navigate("Login")}
            className="mb-8 self-start"
          >
            <Text className="text-teal-700 font-semibold text-base">
              ← Back to Login
            </Text>
          </TouchableOpacity>

          {/* Logo */}
          <View className="items-center mb-9">
            <View className="w-20 h-20 bg-teal-700 rounded-3xl items-center justify-center shadow-lg shadow-teal-900/20">
              <Text className="text-white text-3xl font-extrabold">AI</Text>
            </View>

            <Text className="text-2xl font-extrabold text-slate-900 mt-5">
              AI Product Support
            </Text>

            <Text className="text-slate-500 text-sm mt-2 text-center">
              Create your account and get smarter support
            </Text>
          </View>

          {/* Heading */}
          <View className="mb-7">
            <Text className="text-3xl font-bold text-slate-900">
              Create account
            </Text>

            <Text className="text-slate-500 text-base mt-2">
              Join us to get personalized product assistance.
            </Text>
          </View>

          {/* Full Name */}
          <View className="mb-5">
            <Text className="text-slate-700 font-semibold mb-2">Full Name</Text>

            <TextInput
              className="h-14 bg-white border border-slate-200 rounded-2xl px-4 text-slate-900 text-base"
              placeholder="Enter your full name"
              placeholderTextColor="#94A3B8"
              autoCapitalize="words"
              value={name}
              onChangeText={setName}
            />
          </View>

          {/* Email */}
          <View className="mb-5">
            <Text className="text-slate-700 font-semibold mb-2">
              Email Address
            </Text>

            <TextInput
              className="h-14 bg-white border border-slate-200 rounded-2xl px-4 text-slate-900 text-base"
              placeholder="you@example.com"
              placeholderTextColor="#94A3B8"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={email}
              onChangeText={setEmail}
            />
          </View>

          {/* Password */}
          <View className="mb-5">
            <Text className="text-slate-700 font-semibold mb-2">Password</Text>

            <View className="flex-row items-center h-14 bg-white border border-slate-200 rounded-2xl px-4">
              <TextInput
                className="flex-1 text-slate-900 text-base"
                placeholder="Create a password"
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

          {/* Confirm Password */}
          <View className="mb-7">
            <Text className="text-slate-700 font-semibold mb-2">
              Confirm Password
            </Text>

            <View className="flex-row items-center h-14 bg-white border border-slate-200 rounded-2xl px-4">
              <TextInput
                className="flex-1 text-slate-900 text-base"
                placeholder="Confirm your password"
                placeholderTextColor="#94A3B8"
                secureTextEntry={!showConfirmPassword}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />

              <TouchableOpacity
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                <Text className="text-teal-700 font-semibold text-sm">
                  {showConfirmPassword ? "Hide" : "Show"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Register Button */}
          <TouchableOpacity
            onPress={handleRegister}
            disabled={loading}
            className="bg-teal-600 py-4 rounded-xl"
          >
            <Text className="text-white text-center font-bold">
              {loading ? "Creating Account..." : "Create Account"}
            </Text>
          </TouchableOpacity>

          {/* Login Link */}
          <View className="flex-row justify-center mt-8">
            <Text className="text-slate-500">Already have an account?</Text>

            <TouchableOpacity onPress={() => navigation.navigate("Login")}>
              <Text className="text-teal-700 font-bold ml-1">Sign In</Text>
            </TouchableOpacity>
          </View>

          {/* Security Note */}
          <Text className="text-center text-xs text-slate-400 mt-10">
            Your account and product information stay secure.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default RegisterScreen;
