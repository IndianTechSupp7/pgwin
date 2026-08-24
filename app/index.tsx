// app/index.tsx
import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { databases, APPWRITE_CONFIG } from "../lib/appwrite";
import { useRouter } from "expo-router";
import {
  Package,
  Layers,
  CircleDollarSign,
  ArrowRight,
  RefreshCw,
} from "lucide-react-native";

export default function DashboardScreen() {
  const router = useRouter();
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalQuantity: 0,
    totalValue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = async () => {
    try {
      const [prodRes, invRes] = await Promise.all([
        databases.listDocuments(APPWRITE_CONFIG.databaseId, APPWRITE_CONFIG.productsTableId),
        databases.listDocuments(APPWRITE_CONFIG.databaseId, APPWRITE_CONFIG.inventoryTableId),
      ]);

      const products = prodRes.documents;
      const inventory = invRes.documents;

      // Create a lookup map for instant product lookup by ID
      const productMap = new Map<string, any>();
      products.forEach((p) => productMap.set(p.$id, p));

      let totalQty = 0;
      let totalVal = 0;

      inventory.forEach((item: any) => {
        const qty = Number(item.quantity) || 0;
        totalQty += qty;

        // Resolve product object either directly or via ID lookup
        let prod: any = null;
        if (item.termek && typeof item.termek === "object") {
          prod = item.termek;
        } else if (typeof item.termek === "string") {
          prod = productMap.get(item.termek);
        } else if (item.termekek) {
          const raw = Array.isArray(item.termekek) ? item.termekek[0] : item.termekek;
          prod = typeof raw === "object" ? raw : productMap.get(raw);
        }

        if (prod && typeof prod.price === "number") {
          totalVal += prod.price * qty;
        }
      });

      setStats({
        totalProducts: products.length,
        totalQuantity: totalQty,
        totalValue: totalVal,
      });
    } catch (err) {
      console.error("Error fetching dashboard stats:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchStats();
  }, []);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-zinc-950">
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-zinc-950 px-4 pt-4"
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#3b82f6" />
      }
    >
      {/* Dashboard Header */}
      <View className="mb-6 flex-row items-center justify-between">
        <View>
          <Text className="text-2xl font-bold tracking-tight text-white">Áttekintés</Text>
          <Text className="text-xs text-zinc-400">Rendszer statisztikák</Text>
        </View>

        <Pressable
          onPress={onRefresh}
          disabled={refreshing}
          className="items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 p-2.5 active:bg-zinc-800"
        >
          <RefreshCw size={18} color="#3b82f6" />
        </Pressable>
      </View>

      {/* KPI Cards */}
      <View className="gap-3">
        {/* Total Value */}
        <View className="rounded-2xl border border-blue-500/20 bg-blue-500/10 p-5">
          <View className="flex-row items-center justify-between">
            <Text className="text-xs font-semibold uppercase tracking-wider text-blue-400">
              Teljes Raktárkészlet Érték
            </Text>
            <CircleDollarSign size={22} color="#60a5fa" />
          </View>
          <Text className="mt-2 text-3xl font-extrabold text-white">
            {stats.totalValue.toLocaleString("hu-HU")} Ft
          </Text>
        </View>

        <View className="flex-row gap-3">
          {/* Total Products */}
          <View className="flex-1 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4">
            <View className="flex-row items-center justify-between">
              <Text className="text-xs font-medium text-zinc-400">Termékek</Text>
              <Package size={18} color="#10b981" />
            </View>
            <Text className="mt-2 text-2xl font-bold text-white">{stats.totalProducts} db</Text>
          </View>

          {/* Total Quantity */}
          <View className="flex-1 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4">
            <View className="flex-row items-center justify-between">
              <Text className="text-xs font-medium text-zinc-400">Összes darab</Text>
              <Layers size={18} color="#f59e0b" />
            </View>
            <Text className="mt-2 text-2xl font-bold text-white">{stats.totalQuantity} db</Text>
          </View>
        </View>
      </View>

      {/* Navigation shortcuts */}
      <Text className="mb-3 mt-8 text-base font-bold text-white">Gyorsműveletek</Text>
      <View className="gap-3 pb-8">
        <Pressable
          onPress={() => router.push("/termekek" as any)}
          className="flex-row items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-900 p-4 active:bg-zinc-850"
        >
          <View className="flex-row items-center gap-3">
            <View className="rounded-xl bg-blue-500/10 p-2.5">
              <Package size={20} color="#3b82f6" />
            </View>
            <View>
              <Text className="text-sm font-semibold text-white">Termékek Kezelése</Text>
              <Text className="text-xs text-zinc-400">Új termék felvétele, árak módosítása</Text>
            </View>
          </View>
          <ArrowRight size={18} color="#71717a" />
        </Pressable>

        <Pressable
          onPress={() => router.push("/keszletek" as any)}
          className="flex-row items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-900 p-4 active:bg-zinc-850"
        >
          <View className="flex-row items-center gap-3">
            <View className="rounded-xl bg-amber-500/10 p-2.5">
              <Layers size={20} color="#f59e0b" />
            </View>
            <View>
              <Text className="text-sm font-semibold text-white">Készletek Kezelése</Text>
              <Text className="text-xs text-zinc-400">Darabszámok nyilvántartása és frissítése</Text>
            </View>
          </View>
          <ArrowRight size={18} color="#71717a" />
        </Pressable>
      </View>
    </ScrollView>
  );
}