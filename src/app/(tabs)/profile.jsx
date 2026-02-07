import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { User, Building2, LogOut } from "lucide-react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

export default function ProfilePage() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [currentCompany, setCurrentCompany] = useState(null);
  const [userName, setUserName] = useState("");
  const [tempUserName, setTempUserName] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [companyData, nameData] = await Promise.all([
        AsyncStorage.getItem("current_company"),
        AsyncStorage.getItem("user_name"),
      ]);

      if (companyData) {
        setCurrentCompany(JSON.parse(companyData));
      }

      if (nameData) {
        setUserName(nameData);
        setTempUserName(nameData);
      }
    } catch (err) {
      console.error("Load error:", err);
    }
  };

  const handleSaveName = async () => {
    if (tempUserName.trim()) {
      await AsyncStorage.setItem("user_name", tempUserName.trim());
      setUserName(tempUserName.trim());
      Alert.alert("Success", "Your name has been updated");
    }
  };

  const handleLeaveCompany = () => {
    Alert.alert(
      "Leave Company",
      "Are you sure you want to leave this company? You can rejoin with the joining code.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Leave",
          style: "destructive",
          onPress: async () => {
            await AsyncStorage.removeItem("current_company");
            setCurrentCompany(null);
            router.push("/(tabs)");
          },
        },
      ],
    );
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#F3F4F6" }}
      contentContainerStyle={{
        paddingTop: insets.top + 20,
        paddingHorizontal: 20,
        paddingBottom: 40,
      }}
    >
      <StatusBar style="dark" />
      <Text
        style={{
          fontSize: 28,
          fontWeight: "800",
          color: "#111827",
          marginBottom: 8,
        }}
      >
        Profile
      </Text>
      <Text style={{ fontSize: 14, color: "#6B7280", marginBottom: 32 }}>
        Manage your account settings
      </Text>

      {/* User Info */}
      <View
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 16,
          padding: 24,
          marginBottom: 20,
          borderWidth: 2,
          borderColor: "#E5E7EB",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 20,
          }}
        >
          <View
            style={{
              width: 64,
              height: 64,
              borderRadius: 32,
              backgroundColor: "#2563EB",
              alignItems: "center",
              justifyContent: "center",
              marginRight: 16,
            }}
          >
            <User size={32} color="#FFFFFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 20,
                fontWeight: "700",
                color: "#111827",
                marginBottom: 4,
              }}
            >
              {userName || "Set your name"}
            </Text>
            <Text style={{ fontSize: 14, color: "#6B7280" }}>Team Member</Text>
          </View>
        </View>

        <Text
          style={{
            fontSize: 14,
            fontWeight: "600",
            color: "#374151",
            marginBottom: 8,
          }}
        >
          Your Name
        </Text>
        <TextInput
          value={tempUserName}
          onChangeText={setTempUserName}
          placeholder="Enter your name"
          style={{
            backgroundColor: "#F9FAFB",
            borderWidth: 2,
            borderColor: "#E5E7EB",
            borderRadius: 12,
            paddingHorizontal: 16,
            paddingVertical: 14,
            fontSize: 16,
            marginBottom: 16,
          }}
        />

        <TouchableOpacity
          onPress={handleSaveName}
          style={{
            backgroundColor: "#2563EB",
            paddingVertical: 14,
            borderRadius: 12,
            alignItems: "center",
          }}
        >
          <Text style={{ color: "#FFFFFF", fontSize: 16, fontWeight: "700" }}>
            Save Name
          </Text>
        </TouchableOpacity>
      </View>

      {/* Company Info */}
      {currentCompany && (
        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 16,
            padding: 24,
            marginBottom: 20,
            borderWidth: 2,
            borderColor: "#E5E7EB",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <Building2 size={24} color="#2563EB" />
            <Text
              style={{
                fontSize: 18,
                fontWeight: "700",
                color: "#111827",
                marginLeft: 12,
              }}
            >
              Company Info
            </Text>
          </View>

          <View style={{ marginBottom: 12 }}>
            <Text
              style={{
                fontSize: 12,
                fontWeight: "600",
                color: "#6B7280",
                marginBottom: 4,
              }}
            >
              Company Name
            </Text>
            <Text style={{ fontSize: 16, color: "#111827" }}>
              {currentCompany.name}
            </Text>
          </View>

          <View style={{ marginBottom: 20 }}>
            <Text
              style={{
                fontSize: 12,
                fontWeight: "600",
                color: "#6B7280",
                marginBottom: 4,
              }}
            >
              Joining Code
            </Text>
            <Text
              style={{
                fontSize: 20,
                fontWeight: "700",
                color: "#2563EB",
                letterSpacing: 2,
              }}
            >
              {currentCompany.joining_code}
            </Text>
          </View>

          <TouchableOpacity
            onPress={handleLeaveCompany}
            style={{
              backgroundColor: "#FEE2E2",
              paddingVertical: 14,
              borderRadius: 12,
              alignItems: "center",
              flexDirection: "row",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <LogOut size={18} color="#DC2626" />
            <Text style={{ color: "#DC2626", fontSize: 16, fontWeight: "700" }}>
              Leave Company
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* App Info */}
      <View
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 16,
          padding: 24,
          borderWidth: 2,
          borderColor: "#E5E7EB",
        }}
      >
        <Text
          style={{
            fontSize: 16,
            fontWeight: "700",
            color: "#111827",
            marginBottom: 12,
          }}
        >
          About
        </Text>
        <Text style={{ fontSize: 14, color: "#6B7280", lineHeight: 22 }}>
          Stock Manager helps teams track inventory in real-time. Adjust stock
          levels and view transaction history instantly across all devices.
        </Text>
      </View>
    </ScrollView>
  );
}
