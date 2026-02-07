import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Share,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Plus, Copy, LogIn } from "lucide-react-native";
import { useRouter } from "expo-router";

// Firebase Imports
import { db } from "../../firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

export default function HomePage() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [joiningCode, setJoiningCode] = useState("");
  const [currentCompany, setCurrentCompany] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    loadCompany();
  }, []);

  const loadCompany = async () => {
    try {
      const stored = await AsyncStorage.getItem("current_company");
      if (stored) {
        setCurrentCompany(JSON.parse(stored));
      }
    } catch (err) {
      console.error("Load error:", err);
    }
  };

  const handleCreateCompany = async () => {
    if (!companyName.trim()) {
      setError("Company name is required");
      return;
    }

    try {
      console.log("Attempting to create company in Firebase...");

      // Create document in Firestore
      const docRef = await addDoc(collection(db, "companies"), {
        name: companyName,
        createdAt: serverTimestamp(),
        // Adding a simple 6-char joining code logic for your UI
        joining_code: Math.random().toString(36).substring(2, 8).toUpperCase(),
      });

      console.log("Firebase Success! New ID: ", docRef.id);

      const newCompany = { 
        id: docRef.id, 
        name: companyName,
        joining_code: Math.random().toString(36).substring(2, 8).toUpperCase() 
      };

      await AsyncStorage.setItem("current_company", JSON.stringify(newCompany));
      
      setCurrentCompany(newCompany);
      setCompanyName("");
      setShowCreateModal(false);
      setError("");
    } catch (err) {
      console.log("ACTUAL ERROR: ", err.message);
      setError("Failed to create company: " + err.message);
    }
  }; // Fixed missing closing bracket here

  const handleJoinCompany = async () => {
    if (!joiningCode.trim()) {
      setError("Joining code is required");
      return;
    }
    // Note: You will eventually need to update this to search Firestore
    // instead of using a fetch() to a non-existent API.
    setError("Join functionality coming soon via Firestore search.");
  };

  const shareJoiningCode = async () => {
    try {
      await Share.share({
        message: `Join my company "${currentCompany.name}" on Stock Manager!\n\nJoining Code: ${currentCompany.joining_code}`,
      });
    } catch (err) {
      console.error("Share error:", err);
    }
  };

  if (!currentCompany) {
    return (
      <View style={{ flex: 1, backgroundColor: "#F3F4F6" }}>
        <StatusBar style="dark" />
        <View style={{ paddingTop: insets.top + 20, paddingHorizontal: 20 }}>
          <Text style={{ fontSize: 32, fontWeight: "800", color: "#111827", marginBottom: 8 }}>
            Stock Manager
          </Text>
          <Text style={{ fontSize: 16, color: "#6B7280", marginBottom: 40 }}>
            Manage inventory in real-time
          </Text>

          <View style={{ backgroundColor: "#FFFFFF", borderRadius: 16, padding: 24, marginBottom: 16, borderWidth: 2, borderColor: "#E5E7EB" }}>
            <Plus size={48} color="#2563EB" style={{ marginBottom: 16 }} />
            <Text style={{ fontSize: 20, fontWeight: "700", color: "#111827", marginBottom: 8 }}>
              Create Company
            </Text>
            <Text style={{ fontSize: 14, color: "#6B7280", marginBottom: 20 }}>
              Start tracking your inventory
            </Text>
            <TouchableOpacity
              onPress={() => setShowCreateModal(true)}
              style={{ backgroundColor: "#2563EB", paddingVertical: 16, borderRadius: 12, alignItems: "center" }}
            >
              <Text style={{ color: "#FFFFFF", fontSize: 16, fontWeight: "700" }}>
                Create New Company
              </Text>
            </TouchableOpacity>
          </View>

          <View style={{ backgroundColor: "#FFFFFF", borderRadius: 16, padding: 24, borderWidth: 2, borderColor: "#E5E7EB" }}>
            <LogIn size={48} color="#2563EB" style={{ marginBottom: 16 }} />
            <Text style={{ fontSize: 20, fontWeight: "700", color: "#111827", marginBottom: 8 }}>
              Join Company
            </Text>
            <Text style={{ fontSize: 14, color: "#6B7280", marginBottom: 20 }}>
              Have a joining code? Join existing company
            </Text>
            <TouchableOpacity
              onPress={() => setShowJoinModal(true)}
              style={{ backgroundColor: "#FFFFFF", paddingVertical: 16, borderRadius: 12, alignItems: "center", borderWidth: 2, borderColor: "#2563EB" }}
            >
              <Text style={{ color: "#2563EB", fontSize: 16, fontWeight: "700" }}>
                Join with Code
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {showCreateModal && (
          <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", alignItems: "center", padding: 20 }}>
            <View style={{ backgroundColor: "#FFFFFF", borderRadius: 16, padding: 24, width: "100%", maxWidth: 400 }}>
              <Text style={{ fontSize: 22, fontWeight: "700", color: "#111827", marginBottom: 20 }}>
                Create Company
              </Text>
              <Text style={{ fontSize: 14, fontWeight: "600", color: "#374151", marginBottom: 8 }}>
                Company Name
              </Text>
              <TextInput
                value={companyName}
                onChangeText={setCompanyName}
                placeholder="Enter company name"
                style={{ backgroundColor: "#F9FAFB", borderWidth: 2, borderColor: "#E5E7EB", borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16, marginBottom: 16 }}
              />
              {error ? <Text style={{ color: "#DC2626", fontSize: 14, marginBottom: 16 }}>{error}</Text> : null}
              <View style={{ flexDirection: "row", gap: 12 }}>
                <TouchableOpacity
                  onPress={() => { setShowCreateModal(false); setError(""); setCompanyName(""); }}
                  style={{ flex: 1, backgroundColor: "#F3F4F6", paddingVertical: 14, borderRadius: 12, alignItems: "center" }}
                >
                  <Text style={{ color: "#374151", fontSize: 16, fontWeight: "600" }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleCreateCompany}
                  style={{ flex: 1, backgroundColor: "#2563EB", paddingVertical: 14, borderRadius: 12, alignItems: "center" }}
                >
                  <Text style={{ color: "#FFFFFF", fontSize: 16, fontWeight: "700" }}>Create</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        {showJoinModal && (
          <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", alignItems: "center", padding: 20 }}>
            <View style={{ backgroundColor: "#FFFFFF", borderRadius: 16, padding: 24, width: "100%", maxWidth: 400 }}>
              <Text style={{ fontSize: 22, fontWeight: "700", color: "#111827", marginBottom: 20 }}>
                Join Company
              </Text>
              <Text style={{ fontSize: 14, fontWeight: "600", color: "#374151", marginBottom: 8 }}>
                Joining Code
              </Text>
              <TextInput
                value={joiningCode}
                onChangeText={setJoiningCode}
                placeholder="Enter 6-character code"
                autoCapitalize="characters"
                maxLength={6}
                style={{ backgroundColor: "#F9FAFB", borderWidth: 2, borderColor: "#E5E7EB", borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16, marginBottom: 16 }}
              />
              {error ? <Text style={{ color: "#DC2626", fontSize: 14, marginBottom: 16 }}>{error}</Text> : null}
              <View style={{ flexDirection: "row", gap: 12 }}>
                <TouchableOpacity
                  onPress={() => { setShowJoinModal(false); setError(""); setJoiningCode(""); }}
                  style={{ flex: 1, backgroundColor: "#F3F4F6", paddingVertical: 14, borderRadius: 12, alignItems: "center" }}
                >
                  <Text style={{ color: "#374151", fontSize: 16, fontWeight: "600" }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleJoinCompany}
                  style={{ flex: 1, backgroundColor: "#2563EB", paddingVertical: 14, borderRadius: 12, alignItems: "center" }}
                >
                  <Text style={{ color: "#FFFFFF", fontSize: 16, fontWeight: "700" }}>Join</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#F3F4F6" }} contentContainerStyle={{ paddingTop: insets.top + 20, paddingHorizontal: 20, paddingBottom: 20 }}>
      <StatusBar style="dark" />
      <Text style={{ fontSize: 32, fontWeight: "800", color: "#111827", marginBottom: 8 }}>
        {currentCompany.name}
      </Text>
      <Text style={{ fontSize: 16, color: "#6B7280", marginBottom: 32 }}>
        Welcome to your company
      </Text>

      <View style={{ backgroundColor: "#FFFFFF", borderRadius: 16, padding: 24, marginBottom: 20, borderWidth: 2, borderColor: "#2563EB" }}>
        <Text style={{ fontSize: 16, fontWeight: "700", color: "#111827", marginBottom: 12 }}>
          Joining Code
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#EFF6FF", borderRadius: 12, padding: 16 }}>
          <Text style={{ fontSize: 28, fontWeight: "800", color: "#2563EB", letterSpacing: 4 }}>
            {currentCompany.joining_code}
          </Text>
          <TouchableOpacity onPress={shareJoiningCode}>
            <Copy size={24} color="#2563EB" />
          </TouchableOpacity>
        </View>
        <Text style={{ fontSize: 13, color: "#6B7280", marginTop: 12 }}>
          Share this code with team members to let them join
        </Text>
      </View>

      <View style={{ backgroundColor: "#FFFFFF", borderRadius: 16, padding: 24, borderWidth: 2, borderColor: "#E5E7EB" }}>
        <Text style={{ fontSize: 18, fontWeight: "700", color: "#111827", marginBottom: 12 }}>
          Quick Actions
        </Text>
        <TouchableOpacity
          onPress={() => router.push("/(tabs)/stock")}
          style={{ backgroundColor: "#2563EB", paddingVertical: 16, borderRadius: 12, alignItems: "center", marginBottom: 12 }}
        >
          <Text style={{ color: "#FFFFFF", fontSize: 16, fontWeight: "700" }}>View Stock Items</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => router.push("/(tabs)/history")}
          style={{ backgroundColor: "#FFFFFF", paddingVertical: 16, borderRadius: 12, alignItems: "center", borderWidth: 2, borderColor: "#2563EB" }}
        >
          <Text style={{ color: "#2563EB", fontSize: 16, fontWeight: "700" }}>View History</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
} 