import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { argonTheme } from "../constants";

const formatPrice = (value) => {
  if (value == null || value === "") return "Chưa rõ";
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "Chưa rõ";
  return `${amount.toLocaleString("vi-VN")} ₫`;
};

const InfoRow = ({ label, value, highlight }) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>{label}</Text>
    <Text
      numberOfLines={1}
      style={[styles.infoValue, highlight && styles.highlightValue]}
    >
      {value || "Chưa rõ"}
    </Text>
  </View>
);

const AgentSimCard = ({
  sim,
  actionLabel,
  actionIcon = "eye-outline",
  onAction,
  accessibilityLabel,
}) => (
  <View style={styles.card}>
    <View style={styles.header}>
      <Text numberOfLines={1} style={styles.simNumber}>
        {sim?.simNumber || "Chưa rõ số SIM"}
      </Text>
      {actionLabel ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel || actionLabel}
          onPress={onAction}
          style={styles.actionButton}
        >
          <Ionicons name={actionIcon} size={16} color="white" />
          <Text style={styles.actionText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>

    <View style={styles.body}>
      <InfoRow label="Nhà mạng:" value={sim?.network} />
      <InfoRow label="Loại SIM:" value={sim?.productType} />
      <InfoRow label="Loại số đẹp:" value={sim?.simType} />
      <InfoRow label="Giá bán lẻ:" value={formatPrice(sim?.simPrice)} />
      <InfoRow
        label="Giá bán cho đại lý:"
        value={formatPrice(sim?.simPriceOfAgent)}
        highlight
      />
    </View>
  </View>
);

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    backgroundColor: "white",
    overflow: "hidden",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#f0d9d5",
    shadowColor: "#702a22",
    shadowOpacity: 0.08,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  header: {
    minHeight: 56,
    paddingHorizontal: 14,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    backgroundColor: argonTheme.COLORS.ERROR,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#d83324",
  },
  simNumber: {
    flex: 1,
    color: "white",
    fontSize: 20,
    fontWeight: "800",
    textAlign: "left",
    letterSpacing: 0.2,
  },
  actionButton: {
    minHeight: 36,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    borderRadius: 18,
    borderWidth: 1.3,
    borderColor: "white",
    backgroundColor: "transparent",
  },
  actionText: { color: "white", fontSize: 12, fontWeight: "700" },
  body: { paddingHorizontal: 14, paddingTop: 5, paddingBottom: 8 },
  infoRow: {
    minHeight: 35,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  infoLabel: { flex: 1.1, color: "#777d85", fontSize: 13 },
  infoValue: {
    flex: 1.3,
    color: "#363b42",
    fontSize: 13,
    fontWeight: "600",
    textAlign: "right",
  },
  highlightValue: { color: argonTheme.COLORS.ERROR, fontWeight: "700" },
});

export default AgentSimCard;
