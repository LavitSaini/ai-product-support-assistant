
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

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();

  const firstName = user?.name
    ? user.name.split(" ")[0]
    : "there";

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
        <View className="flex-row justify-between items-center mt-6">
          <View>
            <Text className="text-sm font-medium text-teal-700">
              AI PRODUCT SUPPORT
            </Text>

            <Text className="text-2xl font-bold text-slate-900 mt-2">
              Hello, {firstName} 👋
            </Text>

            <Text className="text-sm text-slate-500 mt-1">
              How can we help you today?
            </Text>
          </View>

          <View className="w-12 h-12 rounded-2xl bg-teal-100 items-center justify-center">
            <Ionicons
              name="hardware-chip-outline"
              size={27}
              color="#0F766E"
            />
          </View>
        </View>

        {/* Hero Card */}
        <View className="bg-teal-800 rounded-3xl p-6 mt-8">
          <View className="flex-row items-center">
            <Ionicons
              name="sparkles"
              size={16}
              color="#99F6E4"
            />

            <Text className="text-teal-100 text-xs font-semibold ml-2">
              SMART ASSISTANCE
            </Text>
          </View>

          <Text className="text-white text-3xl font-bold mt-5 leading-10 capitalize">
            Better support.{"\n"}Smarter solutions.
          </Text>

          <Text className="text-teal-100 text-sm leading-6 mt-3">
            Find product manuals, troubleshoot issues and
            get helpful guidance with AI-powered assistance.
          </Text>

          <TouchableOpacity
            onPress={() => navigation.navigate("Products")}
            activeOpacity={0.8}
            className="bg-white rounded-xl self-start px-5 py-3 mt-6 flex-row items-center"
          >
            <Text className="text-teal-800 font-bold mr-2">
              Explore Products
            </Text>

            <Ionicons
              name="arrow-forward"
              size={17}
              color="#115E59"
            />
          </TouchableOpacity>
        </View>

        {/* Categories */}
        <View className="flex-row justify-between items-center mt-9 mb-4">
          <Text className="text-lg font-bold text-slate-900">
            Explore Categories
          </Text>

          <TouchableOpacity
            onPress={() => navigation.navigate("Products")}
          >
            <Text className="text-sm font-semibold text-teal-700">
              View all
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={() => navigation.navigate("Products")}
          activeOpacity={0.8}
          className="bg-white border border-slate-200 rounded-2xl p-4 flex-row items-center"
        >
          <View className="w-14 h-14 bg-teal-50 rounded-2xl items-center justify-center">
            <Ionicons
              name="water-outline"
              size={29}
              color="#0F766E"
            />
          </View>

          <View className="flex-1 ml-4">
            <Text className="text-base font-bold text-slate-900">
              Washing Machines
            </Text>

            <Text className="text-xs text-slate-500 mt-1">
              Explore products and manuals
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={21}
            color="#64748B"
          />
        </TouchableOpacity>

        {/* Quick access */}
        <Text className="text-lg font-bold text-slate-900 mt-9 mb-4">
          Quick Access
        </Text>

        <TouchableOpacity
          onPress={() => navigation.navigate("Conversations")}
          activeOpacity={0.8}
          className="bg-white border border-slate-200 rounded-2xl p-4 flex-row items-center"
        >
          <View className="w-12 h-12 bg-blue-50 rounded-xl items-center justify-center">
            <Ionicons
              name="chatbubble-ellipses-outline"
              size={24}
              color="#2563EB"
            />
          </View>

          <View className="flex-1 ml-4">
            <Text className="font-bold text-slate-900">
              AI Support Conversations
            </Text>

            <Text className="text-xs text-slate-500 mt-1">
              Get help with your products
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={20}
            color="#64748B"
          />
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}
