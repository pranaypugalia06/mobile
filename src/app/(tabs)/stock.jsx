import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Plus, Minus, Package } from "lucide-react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  collection,
  addDoc,
  doc,
  updateDoc,
  onSnapshot,
  serverTimestamp,
  query,
  where,
} from "firebase/firestore";
import { db } from "../../firebase"; // ⚠️ adjust path if needed

export default function StockPage() {
  const insets = useSafeAreaInsets();

  const [currentCompany, setCurrentCompany] = useState(null);
  const [stockItems, setStockItems] = useState([]);
  const [userName, setUserName] = useState("");

  const [showAddModal, setShowAddModal] = useState(false);
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [error, setError] = useState("");

  const [category, setCategory] = useState("");
  const [name, setName] = useState("");
  const [size, setSize] = useState("");
  const [quantity, setQuantity] = useState("");

  const [adjustQuantity, setAdjustQuantity] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    const companyData = await AsyncStorage.getItem("current_company");
    const nameData = await AsyncStorage.getItem("user_name");

    if (companyData) {
      const company = JSON.parse(companyData);
      setCurrentCompany(company);
      subscribeToStock(company.id);
    }

    if (nameData) setUserName(nameData);
  };

  // 🔥 REALTIME FIRESTORE SYNC
  const subscribeToStock = (companyId) => {
    const q = query(
      collection(db, "stockItems"),
      where("companyId", "==", companyId)
    );

    return onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setStockItems(items);
    });
  };

  // ➕ ADD ITEM
  const handleAddItem = async () => {
    if (!category.trim() || !name.trim()) {
      setError("Category and name required");
      return;
    }

    await addDoc(collection(db, "stockItems"), {
      companyId: currentCompany.id,
      category: category.trim(),
      name: name.trim(),
      size: size.trim() || null,
      quantity: parseInt(quantity) || 0,
      createdAt: serverTimestamp(),
    });

    setCategory("");
    setName("");
    setSize("");
    setQuantity("");
    setShowAddModal(false);
    setError("");
  };

  // 🔄 ADJUST STOCK
  const handleAdjustStock = async () => {
    if (!adjustQuantity || !userName.trim()) {
      setError("Quantity & name required");
      return;
    }

    const ref = doc(db, "stockItems", selectedItem.id);

    await updateDoc(ref, {
      quantity:
        selectedItem.quantity + parseInt(adjustQuantity),
      lastUpdatedBy: userName,
      note: note || null,
      updatedAt: serverTimestamp(),
    });

    setShowAdjustModal(false);
    setSelectedItem(null);
    setAdjustQuantity("");
    setNote("");
    setError("");
  };

  if (!currentCompany) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Package size={48} />
        <Text>No company selected</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#F3F4F6" }}>
      <StatusBar style="dark" />

      <View
        style={{
          paddingTop: insets.top + 16,
          padding: 16,
          backgroundColor: "#fff",
        }}
      >
        <Text style={{ fontSize: 26, fontWeight: "800" }}>
          Stock Items
        </Text>

        <TouchableOpacity
          onPress={() => setShowAddModal(true)}
          style={{
            backgroundColor: "#2563EB",
            padding: 12,
            borderRadius: 10,
            marginTop: 12,
            alignItems: "center",
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "700" }}>
            Add Item
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {stockItems.map((item) => (
          <View
            key={item.id}
            style={{
              backgroundColor: "#fff",
              borderRadius: 12,
              padding: 16,
              marginBottom: 12,
            }}
          >
            <Text style={{ fontWeight: "700" }}>{item.name}</Text>
            <Text>Qty: {item.quantity}</Text>

            <View style={{ flexDirection: "row", marginTop: 8 }}>
              <TouchableOpacity
                onPress={() => {
                  setSelectedItem(item);
                  setAdjustQuantity("1");
                  setShowAdjustModal(true);
                }}
              >
                <Plus />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  setSelectedItem(item);
                  setAdjustQuantity("-1");
                  setShowAdjustModal(true);
                }}
                style={{ marginLeft: 12 }}
              >
                <Minus />
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
