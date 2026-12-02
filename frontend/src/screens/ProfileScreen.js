
import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";

export default function ProfileScreen() {
  const { user, signOut } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      console.log("Logout error:", error);
    }
  };

  return (
    <View className="flex-1 bg-slate-50">
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#F8FAFC"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 30 }}
      >
        {/* Header */}
        <View className="mt-7">
          <Text className="text-2xl font-bold text-slate-900">
            My Profile
          </Text>

          <Text className="text-sm text-slate-500 mt-2">
            Manage your account information.
          </Text>
        </View>

        {/* User Card */}
        <View className="bg-white border border-slate-200 rounded-3xl p-6 mt-7 items-center">
          <View className="w-24 h-24 bg-teal-100 rounded-full items-center justify-center">
            <Ionicons
              name="person-outline"
              size={48}
              color="#0F766E"
            />
          </View>

          <Text className="text-xl font-bold text-slate-900 mt-4">
            {user?.name || "User"}
          </Text>

          <Text className="text-sm text-slate-500 mt-2">
            {user?.email || "No email available"}
          </Text>

          <View className="bg-teal-50 rounded-full px-4 py-2 mt-4">
            <Text className="text-xs font-semibold text-teal-700 capitalize">
              {user?.role || "Registered User"}
            </Text>
          </View>
        </View>

        {/* Account Information */}
        <Text className="text-lg font-bold text-slate-900 mt-8 mb-4">
          Account Information
        </Text>

        <View className="bg-white border border-slate-200 rounded-2xl p-4">
          <View className="flex-row items-center">
            <Ionicons
              name="person-outline"
              size={21}
              color="#64748B"
            />

            <View className="ml-4 flex-1">
              <Text className="text-xs text-slate-500">
                Full Name
              </Text>

              <Text className="text-sm font-semibold text-slate-900 mt-1">
                {user?.name || "Not available"}
              </Text>
            </View>
          </View>

          <View className="h-px bg-slate-100 my-4" />

          <View className="flex-row items-center">
            <Ionicons
              name="mail-outline"
              size={21}
              color="#64748B"
            />

            <View className="ml-4 flex-1">
              <Text className="text-xs text-slate-500">
                Email Address
              </Text>

              <Text className="text-sm font-semibold text-slate-900 mt-1">
                {user?.email || "Not available"}
              </Text>
            </View>
          </View>
        </View>

        {/* Logout */}
        <TouchableOpacity
          onPress={handleLogout}
          activeOpacity={0.8}
          className="bg-red-50 border border-red-100 rounded-2xl p-4 mt-7 flex-row items-center justify-center"
        >
          <Ionicons
            name="log-out-outline"
            size={21}
            color="#DC2626"
          />

          <Text className="text-red-600 font-bold ml-2">
            Log Out
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}
