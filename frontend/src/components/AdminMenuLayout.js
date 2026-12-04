
import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  Pressable,
  ScrollView,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";

const menuItems = [
  {
    title: "Dashboard",
    icon: "grid-outline",
    screen: "AdminDashboard",
  },
  {
    title: "Manage Products",
    icon: "cube-outline",
    screen: "ManageProducts",
  },
  {
    title: "Manage Manuals",
    icon: "document-text-outline",
    screen: "ManageManuals",
  },
];

const AdminMenuLayout = ({
  title,
  activeScreen,
  navigation,
  children,
}) => {
  const [menuVisible, setMenuVisible] = useState(false);
  const { user, signOut } = useAuth();

  const handleNavigation = (screen) => {
    setMenuVisible(false);

    if (screen !== activeScreen) {
      navigation.navigate(screen);
    }
  };

  const handleLogout = () => {
    setMenuVisible(false);
    signOut();
  };

  return (
    <View className="flex-1 bg-slate-50">
      {/* Header */}
      <View className="bg-blue-950 px-5 pt-12 pb-5 flex-row items-center">
        <TouchableOpacity
          onPress={() => setMenuVisible(true)}
          className="w-11 h-11 rounded-xl bg-white/10 items-center justify-center"
        >
          <Ionicons name="menu" size={27} color="#FFFFFF" />
        </TouchableOpacity>

        <View className="flex-1 ml-4">
          <Text className="text-white text-lg font-bold">
            {title}
          </Text>
          <Text className="text-blue-200 text-xs mt-1">
            Admin Panel
          </Text>
        </View>

        <View className="w-10 h-10 rounded-full bg-blue-800 items-center justify-center">
          <Ionicons
            name="person-outline"
            size={21}
            color="#FFFFFF"
          />
        </View>
      </View>

      {/* Screen Content */}
      <View className="flex-1">
        {children}
      </View>

      {/* Side Menu */}
      <Modal
        visible={menuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <View className="flex-1 flex-row">
          <View className="w-[78%] max-w-[320px] bg-white h-full">
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ flexGrow: 1 }}
            >
              {/* Menu Header */}
              <View className="bg-blue-950 px-5 pt-14 pb-7">
                <View className="flex-row items-center justify-between">
                  <View className="w-12 h-12 rounded-xl bg-blue-800 items-center justify-center">
                    <Ionicons
                      name="shield-checkmark"
                      size={27}
                      color="#FFFFFF"
                    />
                  </View>

                  <TouchableOpacity
                    onPress={() => setMenuVisible(false)}
                    className="w-9 h-9 rounded-lg bg-white/10 items-center justify-center"
                  >
                    <Ionicons
                      name="close"
                      size={22}
                      color="#FFFFFF"
                    />
                  </TouchableOpacity>
                </View>

                <Text className="text-white text-xl font-bold mt-5">
                  Admin Panel
                </Text>

                <Text className="text-blue-200 text-sm mt-2">
                  {user?.name || "Administrator"}
                </Text>

                <Text className="text-blue-300 text-xs mt-1">
                  {user?.email || ""}
                </Text>
              </View>

              {/* Navigation Items */}
              <View className="px-4 pt-6">
                <Text className="text-slate-400 text-xs font-bold uppercase mb-3 ml-3">
                  Main Menu
                </Text>

                {menuItems.map((item) => {
                  const isActive = activeScreen === item.screen;

                  return (
                    <TouchableOpacity
                      key={item.screen}
                      onPress={() => handleNavigation(item.screen)}
                      activeOpacity={0.75}
                      className={`flex-row items-center px-4 py-4 rounded-xl mb-2 ${
                        isActive ? "bg-blue-50" : "bg-white"
                      }`}
                    >
                      <Ionicons
                        name={item.icon}
                        size={22}
                        color={isActive ? "#2563EB" : "#64748B"}
                      />

                      <Text
                        className={`ml-4 flex-1 font-semibold ${
                          isActive
                            ? "text-blue-700"
                            : "text-slate-700"
                        }`}
                      >
                        {item.title}
                      </Text>

                      {isActive && (
                        <View className="w-2 h-2 rounded-full bg-blue-600" />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Bottom Account Menu */}
              <View className="mt-auto px-4 pt-8 pb-8">
                <View className="border-t border-slate-200 pt-5">
                  <TouchableOpacity
                    onPress={handleLogout}
                    className="flex-row items-center px-4 py-4 rounded-xl"
                  >
                    <Ionicons
                      name="log-out-outline"
                      size={22}
                      color="#DC2626"
                    />

                    <Text className="ml-4 text-red-600 font-semibold">
                      Logout
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>
          </View>

          {/* Close menu by tapping outside */}
          <Pressable
            className="flex-1 bg-black/50"
            onPress={() => setMenuVisible(false)}
          />
        </View>
      </Modal>
    </View>
  );
};

export default AdminMenuLayout;
