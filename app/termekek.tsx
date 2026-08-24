// app/termekek.tsx
import React, { useEffect, useState, useCallback } from 'react';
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
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { databases, APPWRITE_CONFIG, ID } from '../lib/appwrite';
import { Models } from 'react-native-appwrite';
import {
  Package,
  Plus,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Check,
  Tag,
  AlertCircle,
} from 'lucide-react-native';

interface Product extends Models.DefaultDocument {
  name: string;
  price: number;
}

export default function TermekekScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchProducts = async () => {
    try {
      setError(null);
      const response = await databases.listDocuments(
        APPWRITE_CONFIG.databaseId,
        APPWRITE_CONFIG.productsTableId
      );
      setProducts(response.documents as unknown as Product[]);
    } catch (err: any) {
      console.error('Fetch products error:', err);
      setError(err?.message || 'Nem sikerült betölteni a termékeket.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchProducts();
  }, []);

  const openAddModal = () => {
    setEditingProduct(null);
    setName('');
    setPrice('');
    setModalVisible(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setName(product.name);
    setPrice(product.price ? product.price.toString() : '0');
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Hiba', 'A termék neve kötelező!');
      return;
    }

    const parsedPrice = parseInt(price, 10);
    const numericPrice = isNaN(parsedPrice) ? 0 : parsedPrice;

    setSubmitting(true);
    try {
      if (editingProduct) {
        // Update
        await databases.updateDocument(
          APPWRITE_CONFIG.databaseId,
          APPWRITE_CONFIG.productsTableId,
          editingProduct.$id,
          {
            name: name.trim(),
            price: numericPrice,
          }
        );
      } else {
        // Create
        await databases.createDocument(
          APPWRITE_CONFIG.databaseId,
          APPWRITE_CONFIG.productsTableId,
          ID.unique(),
          {
            name: name.trim(),
            price: numericPrice,
          }
        );
      }
      setModalVisible(false);
      fetchProducts();
    } catch (err: any) {
      Alert.alert('Mentési hiba', err?.message || 'Nem sikerült menteni a terméket.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (product: Product) => {
    Alert.alert('Termék törlése', `Biztosan törölni szeretnéd a(z) "${product.name}" terméket?`, [
      { text: 'Mégse', style: 'cancel' },
      {
        text: 'Törlés',
        style: 'destructive',
        onPress: async () => {
          try {
            await databases.deleteDocument(
              APPWRITE_CONFIG.databaseId,
              APPWRITE_CONFIG.productsTableId,
              product.$id
            );
            fetchProducts();
          } catch (err: any) {
            Alert.alert('Hiba', 'A termék törlése nem sikerült.');
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-zinc-950">
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text className="mt-3 text-sm text-zinc-400">Termékek betöltése...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-zinc-950 px-4 pt-4">
      {/* Top Header Actions Bar */}
      <View className="mb-4 flex-row items-center justify-between">
        <View>
          <Text className="text-xl font-bold text-white">Termékek Kezelése</Text>
          <Text className="text-xs text-zinc-400">Összesen: {products.length} db</Text>
        </View>

        <View className="flex-row items-center gap-2">
          {/* Icon-only Refresh Button */}
          <Pressable
            onPress={onRefresh}
            disabled={refreshing}
            className="items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 p-2.5 active:bg-zinc-800">
            <RefreshCw size={18} color="#3b82f6" />
          </Pressable>

          {/* Icon-only Add Button */}
          <Pressable
            onPress={openAddModal}
            className="items-center justify-center rounded-xl bg-blue-600 p-2.5 shadow-sm active:bg-blue-700">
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

      {/* Product List */}
      <FlatList
        data={products}
        keyExtractor={(item) => item.$id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#3b82f6" />
        }
        renderItem={({ item }) => (
          <View className="mb-3 flex-row items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4 shadow-sm">
            <View className="flex-1 pr-2">
              <Text className="text-base font-bold text-white">{item.name}</Text>
              <View className="mt-1 flex-row items-center gap-1.5">
                <Tag size={13} color="#71717a" />
                <Text className="text-xs font-medium text-zinc-400">
                  {item.price ? `${item.price.toLocaleString('hu-HU')} Ft` : 'Nincs ár megadva'}
                </Text>
              </View>
            </View>

            {/* Actions: Edit & Delete */}
            <View className="flex-row items-center gap-2">
              <Pressable
                onPress={() => openEditModal(item)}
                className="rounded-lg border border-zinc-700 bg-zinc-800 p-2 active:bg-zinc-700">
                <Pencil size={16} color="#60a5fa" />
              </Pressable>
              <Pressable
                onPress={() => handleDelete(item)}
                className="rounded-lg border border-red-500/30 bg-red-500/10 p-2 active:bg-red-500/20">
                <Trash2 size={16} color="#ef4444" />
              </Pressable>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View className="mt-16 items-center justify-center p-6">
            <Package size={36} color="#52525b" />
            <Text className="mt-2 text-base font-semibold text-zinc-400">Nincsenek termékek</Text>
            <Text className="text-xs text-zinc-600">
              Kattints az "Új termék" gombra a hozzáadáshoz.
            </Text>
          </View>
        }
      />

      {/* Add / Edit Modal */}
      {/* Add / Edit Modal with Dark Dimmed Backdrop */}
      {/* Add / Edit Modal */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        statusBarTranslucent={true}
        onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.75)' }}
          className="justify-center px-4">
          {/* Backdrop dismiss touch area */}
          <Pressable
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
            onPress={() => setModalVisible(false)}
          />

          {/* Modal Card */}
          <View className="z-10 w-full rounded-3xl border border-zinc-800 bg-zinc-900 p-5 shadow-2xl">
            <View className="mb-4 flex-row items-center justify-between border-b border-zinc-800/80 pb-3">
              <Text className="text-lg font-bold text-white">
                {editingProduct ? 'Termék Módosítása' : 'Új Termék Hozzáadása'}
              </Text>
              <Pressable
                onPress={() => setModalVisible(false)}
                className="rounded-full bg-zinc-800 p-1.5 active:bg-zinc-700">
                <X size={18} color="#a1a1aa" />
              </Pressable>
            </View>

            {/* Inputs */}
            <View className="gap-4">
              <View>
                <Text className="mb-1 text-xs font-medium text-zinc-400">Termék neve *</Text>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="pl. Alma pálinka"
                  placeholderTextColor="#71717a"
                  className="rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-3 text-sm text-white"
                />
              </View>

              <View>
                <Text className="mb-1 text-xs font-medium text-zinc-400">Ár (Ft)</Text>
                <TextInput
                  value={price}
                  onChangeText={setPrice}
                  keyboardType="numeric"
                  placeholder="pl. 4500"
                  placeholderTextColor="#71717a"
                  className="rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-3 text-sm text-white"
                />
              </View>
            </View>

            {/* Modal Actions */}
            <View className="mt-6 flex-row items-center justify-end gap-3 border-t border-zinc-800/80 pt-4">
              <Pressable
                onPress={() => setModalVisible(false)}
                className="rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 active:bg-zinc-800">
                <Text className="text-xs font-semibold text-zinc-400">Mégse</Text>
              </Pressable>
              <Pressable
                onPress={handleSave}
                disabled={submitting}
                className="flex-row items-center rounded-xl bg-blue-600 px-5 py-2.5 shadow-md shadow-blue-900/40 active:bg-blue-700">
                {submitting ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Check size={16} color="#fff" />
                    <Text className="ml-1 text-xs font-semibold text-white">
                      {editingProduct ? 'Módosítás' : 'Mentés'}
                    </Text>
                  </>
                )}
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}
