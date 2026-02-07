import { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { History, TrendingUp, TrendingDown, Clock } from "lucide-react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function HistoryPage() {
  const insets = useSafeAreaInsets();
  const [currentCompany, setCurrentCompany] = useState(null);
  const [stockItems, setStockItems] = useState([]);
  const [allTransactions, setAllTransactions] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const companyData = await AsyncStorage.getItem("current_company");
      if (companyData) {
        const company = JSON.parse(companyData);
        setCurrentCompany(company);
        await fetchAllData(company.id);
      }
    } catch (err) {
      console.error("Load error:", err);
    }
  };

  const fetchAllData = async (companyId) => {
    try {
      setLoading(true);
      const stockResponse = await fetch(
        `/api/stock-items?company_id=${companyId}`,
      );
      if (!stockResponse.ok) throw new Error("Failed to fetch stock items");

      const stockData = await stockResponse.json();
      setStockItems(stockData.stockItems || []);

      // Fetch transactions for all stock items
      const transactionsPromises = (stockData.stockItems || []).map(
        async (item) => {
          const txResponse = await fetch(
            `/api/stock-items/${item.id}/transactions`,
          );
          if (txResponse.ok) {
            const txData = await txResponse.json();
            return (txData.transactions || []).map((tx) => ({
              ...tx,
              item_name: item.name,
              item_category: item.category,
            }));
          }
          return [];
        },
      );

      const transactionsArrays = await Promise.all(transactionsPromises);
      const flatTransactions = transactionsArrays.flat();

      // Sort by date, most recent first
      flatTransactions.sort(
        (a, b) => new Date(b.created_at) - new Date(a.created_at),
      );
      setAllTransactions(flatTransactions);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
    if (diffMins < 43200) return `${Math.floor(diffMins / 1440)}d ago`;

    return date.toLocaleDateString();
  };

  if (!currentCompany) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#F3F4F6",
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 20,
        }}
      >
        <StatusBar style="dark" />
        <History size={64} color="#9CA3AF" />
        <Text
          style={{
            fontSize: 18,
            fontWeight: "600",
            color: "#6B7280",
            marginTop: 16,
            textAlign: "center",
          }}
        >
          No company selected
        </Text>
        <Text
          style={{
            fontSize: 14,
            color: "#9CA3AF",
            marginTop: 8,
            textAlign: "center",
          }}
        >
          Create or join a company from the Home tab
        </Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#F3F4F6" }}>
      <StatusBar style="dark" />
      <View
        style={{
          paddingTop: insets.top + 20,
          paddingHorizontal: 20,
          paddingBottom: 16,
          backgroundColor: "#FFFFFF",
          borderBottomWidth: 2,
          borderBottomColor: "#E5E7EB",
        }}
      >
        <Text style={{ fontSize: 28, fontWeight: "800", color: "#111827" }}>
          Transaction History
        </Text>
        <Text style={{ fontSize: 14, color: "#6B7280", marginTop: 4 }}>
          Real-time updates from your team
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 20 }}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={() => fetchAllData(currentCompany.id)}
          />
        }
      >
        {allTransactions.length === 0 ? (
          <View style={{ alignItems: "center", marginTop: 60 }}>
            <Clock size={64} color="#9CA3AF" />
            <Text
              style={{
                fontSize: 18,
                fontWeight: "600",
                color: "#6B7280",
                marginTop: 16,
              }}
            >
              No transactions yet
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: "#9CA3AF",
                marginTop: 8,
                textAlign: "center",
              }}
            >
              History will appear as you adjust stock
            </Text>
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            {allTransactions.map((tx) => (
              <View
                key={tx.id}
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: 16,
                  padding: 20,
                  borderWidth: 2,
                  borderColor: "#E5E7EB",
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: 12,
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: "700",
                        color: "#6B7280",
                        marginBottom: 4,
                      }}
                    >
                      {tx.item_category}
                    </Text>
                    <Text
                      style={{
                        fontSize: 16,
                        fontWeight: "700",
                        color: "#111827",
                        marginBottom: 4,
                      }}
                    >
                      {tx.item_name}
                    </Text>
                    <Text style={{ fontSize: 13, color: "#6B7280" }}>
                      by {tx.user_name}
                    </Text>
                  </View>
                  <View style={{ alignItems: "flex-end" }}>
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      {tx.quantity_change > 0 ? (
                        <TrendingUp size={20} color="#10B981" />
                      ) : (
                        <TrendingDown size={20} color="#EF4444" />
                      )}
                      <Text
                        style={{
                          fontSize: 24,
                          fontWeight: "800",
                          color: tx.quantity_change > 0 ? "#10B981" : "#EF4444",
                        }}
                      >
                        {tx.quantity_change > 0 ? "+" : ""}
                        {tx.quantity_change}
                      </Text>
                    </View>
                    <Text
                      style={{ fontSize: 11, color: "#9CA3AF", marginTop: 4 }}
                    >
                      {formatDate(tx.created_at)}
                    </Text>
                  </View>
                </View>

                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 8,
                    backgroundColor: "#F9FAFB",
                    padding: 12,
                    borderRadius: 10,
                  }}
                >
                  <Text style={{ fontSize: 13, color: "#6B7280" }}>
                    {tx.previous_quantity} → {tx.new_quantity}
                  </Text>
                  {tx.note ? (
                    <>
                      <Text style={{ fontSize: 13, color: "#D1D5DB" }}>•</Text>
                      <Text
                        style={{ fontSize: 13, color: "#6B7280", flex: 1 }}
                        numberOfLines={1}
                      >
                        {tx.note}
                      </Text>
                    </>
                  ) : null}
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
