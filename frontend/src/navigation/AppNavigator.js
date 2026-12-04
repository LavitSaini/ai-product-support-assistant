
import { View, Text, ActivityIndicator } from "react-native";

import {
  NavigationContainer,
  getFocusedRouteNameFromRoute,
} from "@react-navigation/native";

import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";

import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";

import AdminNavigator from "./AdminNavigator";

import AdminLoginScreen from "../screens/admin/AdminLoginScreen";

import HomeScreen from "../screens/HomeScreen";
import CategoriesScreen from "../screens/CategoriesScreen";
import ProductsScreen from "../screens/ProductsScreen";
import ProductDetailsScreen from "../screens/ProductDetailsScreen";
import ManualViewerScreen from "../screens/ManualViewerScreen";
import ConversationsScreen from "../screens/ConversationsScreen";
import ProfileScreen from "../screens/ProfileScreen";
import ChatScreen from "../screens/ChatScreen";

import { useAuth } from "../context/AuthContext";

const RootStack = createNativeStackNavigator();
const ProductsStack = createNativeStackNavigator();
const ConversationsStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Products Stack
function ProductsNavigator() {
  return (
    <ProductsStack.Navigator
      initialRouteName="Categories"
      screenOptions={{ headerShown: false }}
    >
      <ProductsStack.Screen
        name="Categories"
        component={CategoriesScreen}
      />

      <ProductsStack.Screen
        name="Products"
        component={ProductsScreen}
      />

      <ProductsStack.Screen
        name="ProductDetails"
        component={ProductDetailsScreen}
      />

      <ProductsStack.Screen
        name="ManualViewer"
        component={ManualViewerScreen}
      />
    </ProductsStack.Navigator>
  );
}

// Conversations Stack
function ConversationsNavigator() {
  return (
    <ConversationsStack.Navigator>
      <ConversationsStack.Screen
        name="ConversationsList"
        component={ConversationsScreen}
        options={{ headerShown: false }}
      />

      <ConversationsStack.Screen
        name="Chat"
        component={ChatScreen}
        options={{
          title: "Product Support",
          headerBackTitle: "Conversations",
          headerTintColor: "#0F766E",
        }}
      />
    </ConversationsStack.Navigator>
  );
}

// User Bottom Tab Navigator
function MainTabNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: "#0F766E",
        tabBarInactiveTintColor: "#94A3B8",

        tabBarStyle: {
          height: 68,
          paddingTop: 8,
          paddingBottom: 8,
          backgroundColor: "#FFFFFF",
          borderTopColor: "#E2E8F0",
          borderTopWidth: 1,
          elevation: 10,
        },

        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
          marginTop: 2,
        },

        tabBarIcon: ({ color, size, focused }) => {
          const icons = {
            Home: focused ? "home" : "home-outline",
            Products: focused ? "grid" : "grid-outline",
            Conversations: focused
              ? "chatbubbles"
              : "chatbubbles-outline",
            Profile: focused ? "person" : "person-outline",
          };

          return (
            <Ionicons
              name={icons[route.name]}
              size={size}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />

      <Tab.Screen
        name="Products"
        component={ProductsNavigator}
        options={({ route }) => {
          const routeName =
            getFocusedRouteNameFromRoute(route) || "Categories";

          return {
            tabBarStyle: {
              height: 68,
              paddingTop: 8,
              paddingBottom: 8,
              backgroundColor: "#FFFFFF",
              borderTopColor: "#E2E8F0",
              borderTopWidth: 1,
              elevation: 10,
              display:
                routeName === "Categories" ? "flex" : "none",
            },
          };
        }}
      />

      <Tab.Screen
        name="Conversations"
        component={ConversationsNavigator}
        options={{
          tabBarLabel: "Chat",
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={
                focused
                  ? "chatbubbles"
                  : "chatbubbles-outline"
              }
              size={size}
              color={color}
            />
          ),
        }}
      />

      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

// Root Navigator
export default function AppNavigator() {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50">
        <ActivityIndicator size="large" color="#0D9488" />

        <Text className="mt-4 text-slate-500">
          Checking authentication...
        </Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          user?.role === "admin" ? (
            <RootStack.Screen
              name="AdminDashboard"
              component={AdminNavigator}
            />
          ) : (
            <RootStack.Screen
              name="MainTabs"
              component={MainTabNavigator}
            />
          )
        ) : (
          <>
            <RootStack.Screen
              name="Login"
              component={LoginScreen}
            />

            <RootStack.Screen
              name="Register"
              component={RegisterScreen}
            />

            <RootStack.Screen
              name="AdminLogin"
              component={AdminLoginScreen}
            />
          </>
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
