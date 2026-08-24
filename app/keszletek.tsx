// app/keszletek.tsx
import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Pressable,
  Modal,
  TextInput,
  Alert,
  ScrollView,
  Platform,
} from "react-native";
import { databases, APPWRITE_CONFIG, ID } from "../lib/appwrite";
import { Models } from "react-native-appwrite";
import {
  Layers,
  Plus,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Check,
  Tag,
  Calendar,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Search,
} from "lucide-react-native";

interface Product extends Models.DefaultDocument {
  name: string;
  price?: number;
}

interface InventoryItem extends Models.DefaultDocument {
  quantity: number;
  termek?: Product | string | null;
  termekek?: Product | string | null;
}

export default function KeszletekScreen() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [quantity, setQuantity] = useState("1");
  const [submitting, setSubmitting] = useState(false);

  // Dropdown States
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [productSearch, setProductSearch] = useState("");

  const fetchData = async () => {
    try {
      setError(null);
      const [invRes, prodRes] = await Promise.all([
        databases.listDocuments(APPWRITE_CONFIG.databaseId, APPWRITE_CONFIG.inventoryTableId),
        databases.listDocuments(APPWRITE_CONFIG.databaseId, APPWRITE_CONFIG.productsTableId),
      ]);

      setInventory(invRes.documents as unknown as InventoryItem[]);
      setProducts(prodRes.documents as unknown as Product[]);
    } catch (err: any) {
      console.error("Fetch data error:", err);
      setError(err?.message || "Nem sikerült betölteni az adatokat.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchData();
  }, []);

  const getProduct = (item: InventoryItem): Product | null => {
    const raw = item.termek || item.termekek;
    if (!raw) return null;
    if (typeof raw === "object" && !Array.isArray(raw)) return raw as Product;
    if (Array.isArray(raw) && typeof raw[0] === "object") return raw[0];

    const targetId = Array.isArray(raw) ? raw[0] : raw;
    return products.find((p) => p.$id === targetId) || null;
  };

  const formatDate = (isoString?: string) => {
    if (!isoString) return "";
    const date = new Date(isoString);
    return date.toLocaleDateString("hu-HU", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const openAddModal = () => {
    if (products.length === 0) {
      Alert.alert("Nincs termék", "Előbb hozz létre egy terméket a Termékek menüpontban!");
      return;
    }
    setEditingItem(null);
    setSelectedProductId(products[0].$id);
    setQuantity("1");
    setProductSearch("");
    setDropdownOpen(false);
    setModalVisible(true);
  };

  const openEditModal = (item: InventoryItem) => {
    setEditingItem(item);
    const prod = getProduct(item);
    setSelectedProductId(prod?.$id || "");
    setQuantity(item.quantity.toString());
    setProductSearch("");
    setDropdownOpen(false);
    setModalVisible(true);
  };

  const handleSave = async () => {
    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty < 0) {
      Alert.alert("Hiba", "Kérlek érvényes mennyiséget adj meg!");
      return;
    }

    setSubmitting(true);
    try {
      if (editingItem) {
        await databases.updateDocument(
          APPWRITE_CONFIG.databaseId,
          APPWRITE_CONFIG.inventoryTableId,
          editingItem.$id,
          {
            quantity: qty,
          }
        );
      } else {
        if (!selectedProductId) {
          Alert.alert("Hiba", "Válassz ki egy terméket!");
          setSubmitting(false);
          return;
        }

        await databases.createDocument(
          APPWRITE_CONFIG.databaseId,
          APPWRITE_CONFIG.inventoryTableId,
          ID.unique(),
          {
            quantity: qty,
            termek: selectedProductId,
          }
        );
      }
      setModalVisible(false);
      fetchData();
    } catch (err: any) {
      Alert.alert("Hiba", err?.message || "Nem sikerült menteni a készletet.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (item: InventoryItem) => {
    const prod = getProduct(item);
    Alert.alert(
      "Készlet törlése",
      `Biztosan törölni szeretnéd a(z) "${prod?.name || "Készlet"}" tételt?`,
      [
        { text: "Mégse", style: "cancel" },
        {
          text: "Törlés",
          style: "destructive",
          onPress: async () => {
            try {
              await databases.deleteDocument(
                APPWRITE_CONFIG.databaseId,
                APPWRITE_CONFIG.inventoryTableId,
                item.$id
              );
              fetchData();
            } catch (err: any) {
              Alert.alert("Hiba", "Nem sikerült törölni a tételt.");
            }
          },
        },
      ]
    );
  };

  // Filtered products for dropdown search
  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(productSearch.toLowerCase())
  );

  const selectedProduct = products.find((p) => p.$id === selectedProductId);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-zinc-950">
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-zinc-950 px-4 pt-4">
      {/* Header */}
      <View className="mb-4 flex-row items-center justify-between">
        <View>
          <Text className="text-xl font-bold text-white">Készletek Kezelése</Text>
          <Text className="text-xs text-zinc-400">Tételek: {inventory.length} db</Text>
        </View>

        <View className="flex-row items-center gap-2">
          <Pressable
            onPress={onRefresh}
            disabled={refreshing}
            className="items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 p-2.5 active:bg-zinc-800"
          >
            <RefreshCw size={18} color="#3b82f6" />
          </Pressable>

          <Pressable
            onPress={openAddModal}
            className="items-center justify-center rounded-xl bg-blue-600 p-2.5 active:bg-blue-700 shadow-sm"
          >
            <Plus size={18} color="#ffffff" />
          </Pressable>
        </View>
      </View>

      {error && (
        <View className="mb-4 flex-row items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3">
          <AlertCircle size={18} color="#ef4444" />
          <Text className="text-xs text-red-400">{error}</Text>
        </View>
      )}

      {/* Inventory List */}
      <FlatList
        data={inventory}
        keyExtractor={(item) => item.$id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#3b82f6" />
        }
        renderItem={({ item }) => {
          const product = getProduct(item);
          const isLowStock = item.quantity <= 5;
          const createdDate = formatDate(item.$createdAt);

          return (
            <View className="mb-3 rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4 shadow-sm">
              <View className="flex-row items-center justify-between">
                <View className="flex-1 pr-3">
                  <Text className="text-base font-bold text-white">
                    {product ? product.name : "Névtelen / Törölt termék"}
                  </Text>

                  {product?.price !== undefined && (
                    <View className="mt-1 flex-row items-center gap-1">
                      <Tag size={13} color="#71717a" />
                      <Text className="text-xs font-medium text-zinc-400">
                        {product.price.toLocaleString("hu-HU")} Ft / db
                      </Text>
                    </View>
                  )}

                  {createdDate ? (
                    <View className="mt-1.5 flex-row items-center gap-1">
                      <Calendar size={12} color="#71717a" />
                      <Text className="text-[11px] text-zinc-500">{createdDate}</Text>
                    </View>
                  ) : null}
                </View>

                {/* Quantity Badge */}
                <View
                  className={`items-center rounded-xl px-3 py-1.5 border ${
                    isLowStock
                      ? "border-amber-500/30 bg-amber-500/10"
                      : "border-emerald-500/30 bg-emerald-500/10"
                  }`}
                >
                  <Text
                    className={`text-base font-bold ${
                      isLowStock ? "text-amber-400" : "text-emerald-400"
                    }`}
                  >
                    {item.quantity} db
                  </Text>
                </View>
              </View>

              {/* Card Footer */}
              <View className="mt-3 flex-row items-center justify-between border-t border-zinc-800/80 pt-3">
                <Text className="text-xs font-semibold text-zinc-300">
                  {product?.price !== undefined
                    ? `Összérték: ${(product.price * item.quantity).toLocaleString("hu-HU")} Ft`
                    : ""}
                </Text>

                <View className="flex-row items-center gap-2">
                  <Pressable
                    onPress={() => openEditModal(item)}
                    className="rounded-lg border border-zinc-700 bg-zinc-800 p-2 active:bg-zinc-700"
                  >
                    <Pencil size={15} color="#60a5fa" />
                  </Pressable>
                  <Pressable
                    onPress={() => handleDelete(item)}
                    className="rounded-lg border border-red-500/30 bg-red-500/10 p-2 active:bg-red-500/20"
                  >
                    <Trash2 size={15} color="#ef4444" />
                  </Pressable>
                </View>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <View className="mt-16 items-center justify-center p-6">
            <Layers size={36} color="#52525b" />
            <Text className="mt-2 text-base font-semibold text-zinc-400">
              Nincsenek készletadatok
            </Text>
          </View>
        }
      />

      {/* Selector Modal */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        statusBarTranslucent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View
          style={{ flex: 1, backgroundColor: "rgba(0, 0, 0, 0.75)" }}
          className="justify-center px-4"
        >
          {/* Backdrop dismiss */}
          <Pressable
            style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
            onPress={() => setModalVisible(false)}
          />

          {/* Modal Card */}
          <View className="z-10 max-h-[85%] w-full rounded-3xl border border-zinc-800 bg-zinc-900 p-5 shadow-2xl">
            <View className="mb-4 flex-row items-center justify-between border-b border-zinc-800/80 pb-3">
              <Text className="text-lg font-bold text-white">
                {editingItem ? "Mennyiség Módosítása" : "Új Készlet Hozzáadása"}
              </Text>
              <Pressable
                onPress={() => setModalVisible(false)}
                className="rounded-full bg-zinc-800 p-1.5 active:bg-zinc-700"
              >
                <X size={18} color="#a1a1aa" />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              {/* Dropdown Product Selector */}
              {!editingItem && (
                <View className="mb-4">
                  <Text className="mb-1 text-xs font-medium text-zinc-400">Termék kiválasztása *</Text>

                  {/* Dropdown Trigger Header */}
                  <Pressable
                    onPress={() => setDropdownOpen(!dropdownOpen)}
                    className="flex-row items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-3 active:bg-zinc-900"
                  >
                    <View className="flex-1 pr-2">
                      <Text className="text-sm font-semibold text-white">
                        {selectedProduct ? selectedProduct.name : "Válassz terméket..."}
                      </Text>
                      {selectedProduct?.price !== undefined && (
                        <Text className="text-xs text-zinc-400">
                          {selectedProduct.price.toLocaleString("hu-HU")} Ft
                        </Text>
                      )}
                    </View>
                    {dropdownOpen ? (
                      <ChevronUp size={18} color="#a1a1aa" />
                    ) : (
                      <ChevronDown size={18} color="#a1a1aa" />
                    )}
                  </Pressable>

                  {/* Collapsible Dropdown Body */}
                  {dropdownOpen && (
                    <View className="mt-2 rounded-2xl border border-zinc-800 bg-zinc-950 p-2 shadow-lg">
                      {/* Search Bar inside dropdown */}
                      {products.length > 5 && (
                        <View className="mb-2 flex-row items-center rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-1.5">
                          <Search size={14} color="#71717a" />
                          <TextInput
                            value={productSearch}
                            onChangeText={setProductSearch}
                            placeholder="Keresés..."
                            placeholderTextColor="#71717a"
                            className="ml-2 flex-1 text-xs text-white"
                          />
                          {productSearch ? (
                            <Pressable onPress={() => setProductSearch("")}>
                              <X size={14} color="#71717a" />
                            </Pressable>
                          ) : null}
                        </View>
                      )}

                      {/* Scrollable list with fixed max height */}
                      <ScrollView
                        nestedScrollEnabled
                        className="max-h-48"
                        showsVerticalScrollIndicator={true}
                        keyboardShouldPersistTaps="handled"
                      >
                        {filteredProducts.length > 0 ? (
                          filteredProducts.map((prod) => {
                            const isSelected = selectedProductId === prod.$id;
                            return (
                              <Pressable
                                key={prod.$id}
                                onPress={() => {
                                  setSelectedProductId(prod.$id);
                                  setDropdownOpen(false);
                                }}
                                className={`flex-row items-center justify-between rounded-xl px-3 py-2.5 ${
                                  isSelected ? "bg-blue-600/20" : "active:bg-zinc-900"
                                }`}
                              >
                                <View>
                                  <Text
                                    className={`text-xs font-semibold ${
                                      isSelected ? "text-blue-400" : "text-zinc-300"
                                    }`}
                                  >
                                    {prod.name}
                                  </Text>
                                  {prod.price !== undefined && (
                                    <Text className="text-[10px] text-zinc-500">
                                      {prod.price.toLocaleString("hu-HU")} Ft
                                    </Text>
                                  )}
                                </View>
                                {isSelected && <Check size={14} color="#60a5fa" />}
                              </Pressable>
                            );
                          })
                        ) : (
                          <Text className="p-3 text-center text-xs text-zinc-500">
                            Nincs találat
                          </Text>
                        )}
                      </ScrollView>
                    </View>
                  )}
                </View>
              )}

              {/* Quantity Input */}
              <View>
                <Text className="mb-1 text-xs font-medium text-zinc-400">Mennyiség (db) *</Text>
                <TextInput
                  value={quantity}
                  onChangeText={setQuantity}
                  keyboardType="numeric"
                  placeholder="pl. 10"
                  placeholderTextColor="#71717a"
                  className="rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-3 text-sm text-white"
                />
              </View>
            </ScrollView>

            {/* Actions */}
            <View className="mt-5 flex-row items-center justify-end gap-3 border-t border-zinc-800/80 pt-4">
              <Pressable
                onPress={() => setModalVisible(false)}
                className="rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 active:bg-zinc-800"
              >
                <Text className="text-xs font-semibold text-zinc-400">Mégse</Text>
              </Pressable>
              <Pressable
                onPress={handleSave}
                disabled={submitting}
                className="flex-row items-center rounded-xl bg-blue-600 px-5 py-2.5 active:bg-blue-700 shadow-md shadow-blue-900/40"
              >
                {submitting ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Check size={16} color="#fff" />
                    <Text className="ml-1 text-xs font-semibold text-white">Mentés</Text>
                  </>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}