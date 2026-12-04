import { createNativeStackNavigator } from "@react-navigation/native-stack";

import AdminDashboardScreen from "../screens/admin/AdminDashboardScreen";
import ManageProductsScreen from "../screens/admin/ManageProductsScreen";
import ManageManualsScreen from "../screens/admin/ManageManualsScreen";
import AdminProductDetailsScreen from "../screens/admin/AdminProductDetailsScreen";

const Stack = createNativeStackNavigator();

const AdminNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="AdminDashboard"
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
      }}
    >
      <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />

      <Stack.Screen name="ManageProducts" component={ManageProductsScreen} />

      <Stack.Screen
        name="AdminProductDetails"
        component={AdminProductDetailsScreen}
      />

      <Stack.Screen name="ManageManuals" component={ManageManualsScreen} />
    </Stack.Navigator>
  );
};

export default AdminNavigator;
