// app/_layout.tsx
import "../global.css";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Drawer } from "expo-router/drawer";
import CustomDrawer from "../components/CustomDrawer";

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Drawer
        drawerContent={() => <CustomDrawer />}
        screenOptions={{
          headerStyle: { backgroundColor: "#09090b" },
          headerTintColor: "#fafafa",
          headerTitleStyle: { fontWeight: "600" },
          drawerStyle: { width: 280, backgroundColor: "#09090b" },
          sceneStyle: { backgroundColor: "#09090b" },
        }}
      >
        <Drawer.Screen name="index" options={{ title: "Kezdőlap" }} />
        <Drawer.Screen name="termekek" options={{ title: "Termékek" }} />
        <Drawer.Screen name="keszletek" options={{ title: "Készletek" }} />
      </Drawer>
    </GestureHandlerRootView>
  );
}