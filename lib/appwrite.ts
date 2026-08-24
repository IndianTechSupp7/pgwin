// lib/appwrite.ts
import 'react-native-url-polyfill/auto';
import { Client, Databases, Account, ID, Query } from 'react-native-appwrite';

export const APPWRITE_CONFIG = {
  endpoint: process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT,
  projectId: process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!,
  databaseId: process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID!,
  productsTableId: process.env.EXPO_PUBLIC_APPWRITE_PRODUCTS_TABLE_ID!,
  inventoryTableId: process.env.EXPO_PUBLIC_APPWRITE_INVENTORY_TABLE_ID!,
};

const client = new Client()
  .setEndpoint(APPWRITE_CONFIG.endpoint)
  .setProject(APPWRITE_CONFIG.projectId)
  .setPlatform('com.vasasvencel.gyartasinaplo'); // Matches your app.json package

export const databases = new Databases(client);
export const account = new Account(client);
export { ID, Query };
