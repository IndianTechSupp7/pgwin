// components/CustomDrawer.tsx
import { View, Text, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { usePathname, useRouter } from "expo-router";
import { Home, Package, Layers } from "lucide-react-native";

const NAV_ITEMS = [
  { name: "Home", path: "/", icon: Home },
  { name: "Termékek", path: "/termekek", icon: Package },
  { name: "Készletek", path: "/keszletek", icon: Layers },
];

export default function CustomDrawer() {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <SafeAreaView className="flex-1 bg-zinc-950">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="p-4">
        {/* Header */}
        <View className="mb-6 mt-2 border-b border-zinc-800 pb-4">
          <Text className="text-xl font-bold tracking-tight text-white">Napló App</Text>
          <Text className="text-xs text-zinc-400">Kezelőfelület</Text>
        </View>

        {/* Navigation Items */}
        <View className="flex-1 gap-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.path;

            return (
              <Pressable
                key={item.path}
                onPress={() => router.push(item.path as any)}
                className={`flex-row items-center gap-3 rounded-xl px-4 py-3 ${
                  isActive ? "bg-blue-600/20 border border-blue-500/30" : "active:bg-zinc-900"
                }`}
              >
                <Icon
                  size={20}
                  color={isActive ? "#3b82f6" : "#a1a1aa"}
                />
                <Text
                  className={`text-base font-medium ${
                    isActive ? "text-blue-400 font-semibold" : "text-zinc-400"
                  }`}
                >
                  {item.name}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Footer */}
        <View className="border-t border-zinc-800 pt-4 pb-2">
          <Text className="text-center text-xs text-zinc-600">v1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}