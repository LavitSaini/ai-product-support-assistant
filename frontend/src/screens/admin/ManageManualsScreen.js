import {
  View,
  Text,
  TouchableOpacity,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import AdminMenuLayout from "../../components/AdminMenuLayout";

const ManageManualsScreen = ({ navigation }) => {
  return (
    <AdminMenuLayout
      title="Manage Manuals"
      activeScreen="ManageManuals"
      navigation={navigation}
    >
      <View className="flex-1 px-5 pt-6">
        <View className="flex-row items-center justify-between mb-6">
          <View>
            <Text className="text-2xl font-bold text-slate-900">
              Manuals
            </Text>

            <Text className="text-slate-500 text-sm mt-1">
              Manage product documentation.
            </Text>
          </View>

          <View className="w-12 h-12 rounded-xl bg-purple-50 items-center justify-center">
            <Ionicons
              name="document-text-outline"
              size={27}
              color="#7C3AED"
            />
          </View>
        </View>

        <View className="flex-1 items-center justify-center">
          <View className="w-20 h-20 rounded-2xl bg-purple-50 items-center justify-center">
            <Ionicons
              name="documents-outline"
              size={40}
              color="#7C3AED"
            />
          </View>

          <Text className="text-xl font-bold text-slate-900 mt-5">
            Manual Management
          </Text>

          <Text className="text-slate-500 text-center mt-2 leading-6">
            Here you will be able to upload, view and manage product PDF manuals.
          </Text>

          <TouchableOpacity
            onPress={() => navigation.navigate("AdminDashboard")}
            className="bg-blue-600 rounded-xl px-6 py-3 mt-6"
          >
            <Text className="text-white font-semibold">
              Back to Dashboard
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </AdminMenuLayout>
  );
};

export default ManageManualsScreen;
