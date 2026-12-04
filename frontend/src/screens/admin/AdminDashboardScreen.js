import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import AdminMenuLayout from "../../components/AdminMenuLayout";

const AdminDashboardScreen = ({ navigation }) => {
  const sections = [
    {
      title: "Manage Products",
      description: "Add and manage products",
      icon: "cube-outline",
      color: "#2563EB",
      background: "#EFF6FF",
      screen: "ManageProducts",
    },
    {
      title: "Manage Manuals",
      description: "Upload and manage product manuals",
      icon: "document-text-outline",
      color: "#7C3AED",
      background: "#F5F3FF",
      screen: "ManageManuals",
    },
  ];

  return (
    <AdminMenuLayout
      title="Dashboard"
      activeScreen="AdminDashboard"
      navigation={navigation}
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 20, paddingBottom: 35 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Welcome */}
        <View className="mb-7">
          <Text className="text-2xl font-bold text-slate-900">
            Welcome Back!
          </Text>

          <Text className="text-slate-500 mt-2">
            Manage your AI Product Support Assistant from here.
          </Text>
        </View>

        {/* Overview Card */}
        <View className="bg-blue-900 rounded-2xl p-5 mb-7">
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <Text className="text-blue-200 text-sm">
                Administration
              </Text>

              <Text className="text-white text-xl font-bold mt-2">
                Application Control Center
              </Text>

              <Text className="text-blue-200 text-xs mt-2">
                Manage products, manuals and support resources.
              </Text>
            </View>

            <Ionicons
              name="analytics-outline"
              size={48}
              color="#BFDBFE"
            />
          </View>
        </View>

        {/* Management */}
        <Text className="text-lg font-bold text-slate-900">
          Management
        </Text>

        <Text className="text-slate-500 text-sm mt-1 mb-4">
          Choose what you want to manage.
        </Text>

        {sections.map((item) => (
          <TouchableOpacity
            key={item.screen}
            activeOpacity={0.75}
            onPress={() => navigation.navigate(item.screen)}
            className="bg-white border border-slate-200 rounded-2xl p-4 mb-4 flex-row items-center"
          >
            <View
              className="w-14 h-14 rounded-xl items-center justify-center"
              style={{ backgroundColor: item.background }}
            >
              <Ionicons
                name={item.icon}
                size={28}
                color={item.color}
              />
            </View>

            <View className="flex-1 ml-4">
              <Text className="text-slate-900 font-bold text-base">
                {item.title}
              </Text>

              <Text className="text-slate-500 text-xs mt-1">
                {item.description}
              </Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={21}
              color="#94A3B8"
            />
          </TouchableOpacity>
        ))}

        {/* Information */}
        <View className="mt-3 bg-amber-50 border border-amber-100 rounded-xl p-4 flex-row">
          <Ionicons
            name="information-circle-outline"
            size={22}
            color="#D97706"
          />

          <Text className="flex-1 text-amber-800 text-xs ml-3 leading-5">
            Use the side menu to navigate between different administration
            sections.
          </Text>
        </View>
      </ScrollView>
    </AdminMenuLayout>
  );
};

export default AdminDashboardScreen;
