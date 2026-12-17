import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as Clipboard from "expo-clipboard";
import Ionicons from "react-native-vector-icons/Ionicons";
import { argonTheme } from "../constants";
import AgentSimCard from "./AgentSimCard";
import { showAppMessage } from "../utils/showAppMessage";

const formatPrice = (value) =>
  `${Number(value ?? 0).toLocaleString("vi-VN")} ₫`;

const formatJoinedDate = (value) => {
  if (!value) return "Chưa rõ";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Chưa rõ";
  return date.toLocaleDateString("vi-VN", { month: "2-digit", year: "numeric" });
};

const getInitials = (name) =>
  (name || "Sim").trim().split(/\s+/).slice(-2).map((part) => part[0]).join("").toUpperCase();

const callOwner = async (phone) => {
  if (!phone) return;
  const dialablePhone = phone.replace(/[^\d+]/g, "");
  try {
    await Linking.openURL(`tel:${dialablePhone}`);
  } catch (error) {
    Alert.alert(
      "Không thể gọi điện",
      "Thiết bị này không hỗ trợ mở ứng dụng gọi điện. Hãy thử trên điện thoại hoặc gọi số đại lý trực tiếp.",
    );
  }
};

const copyOwnerPhone = async (phone) => {
  if (!phone) return;
  try {
    await Clipboard.setStringAsync(phone);
    showAppMessage("Hotline đã được sao chép.", { title: "Đã sao chép" });
  } catch {
    showAppMessage("Vui lòng thử lại.", { title: "Không thể sao chép" });
  }
};

const openOwnerZalo = async (phone) => {
  if (!phone) return;
  const digits = phone.replace(/\D/g, "");
  try {
    // Zalo's HTTPS profile link opens the installed app through its universal
    // link association, and falls back to the web page without custom schemes.
    await Linking.openURL(`https://zalo.me/${digits}`);
  } catch {
    try {
      await Linking.openURL(`sms:${digits}`);
    } catch {
      Alert.alert(
        "Không thể mở ứng dụng",
        "Không mở được Zalo hoặc ứng dụng nhắn tin trên thiết bị này.",
      );
    }
  }
};

/** @param {{ visible: boolean; simNumber: string; owners: import("../models/api").OwnerOfSimViewModel[]; loading: boolean; error: string | null; onClose: () => void; onBuy: (owner: import("../models/api").OwnerOfSimViewModel) => void; onBuyAgentSim?: (sim: import("../models/api").SimOnAppModel, owner: import("../models/api").OwnerOfSimViewModel) => void; onLoadAgentSims?: (ownerId: string, pageIndex: number) => Promise<import("../models/api").SimOnAppModel[]> }} props */
const SimOwnerDetailsModal = ({
  visible,
  simNumber,
  owners,
  loading,
  error,
  onClose,
  onBuy,
  onBuyAgentSim,
  onLoadAgentSims,
}) => {
  const [activeAgent, setActiveAgent] = useState(null);
  const [agentSims, setAgentSims] = useState([]);
  const [agentSimsPage, setAgentSimsPage] = useState(1);
  const [agentSimsHasMore, setAgentSimsHasMore] = useState(false);
  const [agentSimsLoading, setAgentSimsLoading] = useState(false);
  const [agentSimsLoadingMore, setAgentSimsLoadingMore] = useState(false);
  const [agentSimsError, setAgentSimsError] = useState(null);
  const [agentSimsRetryPage, setAgentSimsRetryPage] = useState(1);
  const agentSimsRequestIdRef = useRef(0);

  const loadAgentSims = async (owner, pageIndex = 1, append = false) => {
    if (!owner?.ownerId || !onLoadAgentSims) return;
    const requestId = ++agentSimsRequestIdRef.current;
    if (append) setAgentSimsLoadingMore(true);
    else setAgentSimsLoading(true);
    setAgentSimsError(null);
    try {
      const results = await onLoadAgentSims(owner.ownerId, pageIndex);
      if (requestId !== agentSimsRequestIdRef.current) return;
      setAgentSims((current) => (append ? current.concat(results) : results));
      setAgentSimsPage(pageIndex);
      setAgentSimsHasMore(Number(results[0]?.nextID ?? 0) !== 0);
      setAgentSimsRetryPage(pageIndex);
    } catch {
      if (requestId !== agentSimsRequestIdRef.current) return;
      setAgentSimsError("Không tải được bảng số. Vui lòng thử lại.");
      setAgentSimsRetryPage(pageIndex);
    } finally {
      if (requestId === agentSimsRequestIdRef.current) {
        setAgentSimsLoading(false);
        setAgentSimsLoadingMore(false);
      }
    }
  };

  const openAgentSims = (owner) => {
    setActiveAgent(owner);
    setAgentSims([]);
    setAgentSimsPage(1);
    setAgentSimsHasMore(false);
    setAgentSimsRetryPage(1);
    void loadAgentSims(owner, 1);
  };

  const closeAgentSims = () => {
    agentSimsRequestIdRef.current += 1;
    setActiveAgent(null);
    setAgentSims([]);
    setAgentSimsError(null);
  };

  const requestClose = () => {
    if (activeAgent) closeAgentSims();
    else {
      closeAgentSims();
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={requestClose}
    >
      <StatusBar barStyle="light-content" backgroundColor={argonTheme.COLORS.ERROR} />
      <View style={styles.container}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={activeAgent ? "Quay lại chi tiết SIM" : "Đóng"}
            onPress={requestClose}
            style={styles.closeButton}
          >
            <Text style={styles.closeText}>{activeAgent ? "‹" : "×"}</Text>
          </Pressable>
          <Text numberOfLines={1} style={styles.simNumber}>
            {activeAgent ? `Bảng số · ${activeAgent.ownerName || "Đại lý"}` : simNumber}
          </Text>
          <View style={styles.closeButton} />
        </View>

        {activeAgent ? (
          agentSimsLoading ? (
            <View style={styles.centerState}>
              <ActivityIndicator size="large" color={argonTheme.COLORS.ERROR} />
              <Text style={styles.stateText}>Đang tải bảng số...</Text>
            </View>
          ) : agentSimsError && agentSims.length === 0 ? (
            <View style={styles.centerState}>
              <Text style={styles.stateText}>{agentSimsError}</Text>
              <Pressable onPress={() => loadAgentSims(activeAgent, agentSimsRetryPage)} style={styles.dismissButton}>
                <Text style={styles.dismissText}>Thử lại</Text>
              </Pressable>
            </View>
          ) : agentSims.length === 0 ? (
            <View style={styles.centerState}>
              <Text style={styles.stateText}>Đại lý chưa có SIM đang đăng bán.</Text>
            </View>
          ) : (
            <ScrollView contentContainerStyle={styles.list}>
              {agentSims.map((sim, index) => (
                <AgentSimCard
                  key={`${sim.id ?? sim.simNumber ?? "sim"}-${index}`}
                  sim={sim}
                  actionLabel="ĐẶT MUA"
                  actionIcon="cart-outline"
                  accessibilityLabel={`Đặt mua SIM ${sim.simNumber || ""}`}
                  onAction={() => {
                    agentSimsRequestIdRef.current += 1;
                    setActiveAgent(null);
                    onBuyAgentSim?.(sim, activeAgent);
                  }}
                />
              ))}
              {agentSimsError ? (
                <View style={styles.retryRow}>
                  <Text style={styles.stateText}>{agentSimsError}</Text>
                  <Pressable
                    onPress={() => loadAgentSims(activeAgent, agentSimsRetryPage, true)}
                    style={styles.dismissButton}
                  >
                    <Text style={styles.dismissText}>Thử lại</Text>
                  </Pressable>
                </View>
              ) : null}
              {agentSimsHasMore ? (
                <Pressable
                  accessibilityRole="button"
                  disabled={agentSimsLoadingMore}
                  onPress={() => loadAgentSims(activeAgent, agentSimsPage + 1, true)}
                  style={styles.loadMoreButton}
                >
                  {agentSimsLoadingMore ? (
                    <ActivityIndicator color={argonTheme.COLORS.ERROR} />
                  ) : (
                    <Text style={styles.loadMoreText}>Tải thêm số</Text>
                  )}
                </Pressable>
              ) : null}
            </ScrollView>
          )
        ) : loading ? (
          <View style={styles.centerState}>
            <ActivityIndicator size="large" color={argonTheme.COLORS.ERROR} />
            <Text style={styles.stateText}>Đang tải thông tin chủ SIM...</Text>
          </View>
        ) : error ? (
          <View style={styles.centerState}>
            <Text style={styles.stateText}>{error}</Text>
            <Pressable onPress={onClose} style={styles.dismissButton}>
              <Text style={styles.dismissText}>Đóng</Text>
            </Pressable>
          </View>
        ) : owners.length === 0 ? (
          <View style={styles.centerState}>
            <Text style={styles.stateText}>Chưa có thông tin người bán cho SIM này.</Text>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.list}>
            {owners.map((owner, index) => {
              const phone = owner.ownerPhoneNumber?.trim();
              return (
                <View key={`${owner.ownerId || owner.simId || simNumber}-${index}`} style={styles.card}>
                  <View style={styles.ownerHeader}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>{getInitials(owner.ownerName)}</Text>
                    </View>
                    <View style={styles.ownerIntro}>
                      <Text style={styles.ownerName}>{owner.ownerName || "Người bán SIM"}</Text>
                      <View style={styles.phoneRow}>
                        <Text numberOfLines={1} style={styles.joined}>
                          Hotline: {phone || "Chưa rõ"}
                        </Text>
                        {phone ? (
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Sao chép hotline ${phone}`}
                            hitSlop={8}
                            onPress={() => copyOwnerPhone(phone)}
                            style={styles.copyButton}
                          >
                            <Ionicons name="copy-outline" size={17} color={argonTheme.COLORS.ERROR} />
                          </Pressable>
                        ) : null}
                      </View>
                    </View>
                    {owner.ownerId && onLoadAgentSims ? (
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => openAgentSims(owner)}
                        style={styles.agentListButton}
                      >
                        <Text style={styles.agentListButtonText}>Xem bảng số</Text>
                      </Pressable>
                    ) : null}
                  </View>

                  <View style={styles.details}>
                    <DetailRow label="Giá bán lẻ:" value={formatPrice(owner.retailPrice)} strong />
                    <DetailRow label="Giá đại lý:" value={formatPrice(owner.agentPrice)} highlight />
                    <DetailRow label="Nhà mạng:" value={owner.network || "Chưa rõ"} />
                    <DetailRow label="Thuê bao:" value={owner.productType || "Chưa rõ"} />
                    {owner.ownerAddress ? <DetailRow label="Địa chỉ:" value={owner.ownerAddress} /> : null}
                  </View>

                  <View style={styles.actions}>
                    <Pressable
                      accessibilityRole="button"
                      disabled={!phone}
                      onPress={() => callOwner(phone)}
                      style={[styles.actionButton, styles.callButton, !phone && styles.disabledButton]}
                    >
                      <Ionicons name="call-outline" size={17} color={phone ? argonTheme.COLORS.ERROR : "#7c8793"} />
                      <Text style={[styles.callText, !phone && styles.disabledText]}>{phone ? "GỌI" : "Không có số"}</Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Mở Zalo của đại lý ${phone || ""}`}
                      disabled={!phone}
                      onPress={() => openOwnerZalo(phone)}
                      style={[styles.actionButton, styles.zaloButton, !phone && styles.disabledButton]}
                    >
                      <Image
                        source={require("../assets/imgs/icon_zalo.png")}
                        resizeMode="contain"
                        style={[styles.zaloIcon, !phone && styles.disabledZaloIcon]}
                        accessibilityIgnoresInvertColors
                      />
                      <Text style={[styles.zaloText, !phone && styles.disabledText]}>ZALO</Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => onBuy(owner)}
                      style={[styles.actionButton, styles.buyButton]}
                    >
                      <Ionicons name="cart-outline" size={17} color="#d96516" />
                      <Text style={styles.buyText}>ĐẶT MUA</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </ScrollView>
        )}
      </View>
    </Modal>
  );
};

const DetailRow = ({ label, value, strong, highlight }) => (
  <View style={styles.detailRow}>
    <Text style={styles.detailLabel}>{label}</Text>
    <Text style={[styles.detailValue, strong && styles.strongValue, highlight && styles.highlightValue]}>
      {value}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff7f5" },
  header: {
    minHeight: 112,
    paddingTop: 36,
    paddingHorizontal: 12,
    backgroundColor: argonTheme.COLORS.ERROR,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  closeButton: { width: 36, alignItems: "center", justifyContent: "center" },
  closeText: { color: "white", fontSize: 34, fontWeight: "300" },
  simNumber: { flex: 1, textAlign: "center", color: "white", fontSize: 25, fontWeight: "700" },
  list: { paddingHorizontal: 12, paddingVertical: 12, gap: 12 },
  card: {
    borderRadius: 12,
    backgroundColor: "white",
    padding: 14,
    shadowColor: "#172b4d",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  ownerHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#fff2ef",
    marginHorizontal: -14,
    marginTop: -14,
    padding: 14,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: argonTheme.COLORS.ERROR,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: "white", fontSize: 18, fontWeight: "700" },
  ownerIntro: { flex: 1 },
  agentListButton: {
    minHeight: 36,
    paddingHorizontal: 10,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: argonTheme.COLORS.ERROR,
    alignItems: "center",
    justifyContent: "center",
  },
  agentListButtonText: { color: argonTheme.COLORS.ERROR, fontSize: 11, fontWeight: "700" },
  ownerName: { color: argonTheme.COLORS.ERROR, fontSize: 17, fontWeight: "600", textDecorationLine: "underline" },
  joined: { marginTop: 5, flexShrink: 1, fontSize: 13, color: "#30343b" },
  phoneRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  copyButton: { padding: 3 },
  zaloIcon: { width: 18, height: 18 },
  disabledZaloIcon: { opacity: 0.45 },
  details: { paddingTop: 8, paddingBottom: 10 },
  detailRow: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  detailLabel: { flex: 1, color: "#73777d", fontSize: 15 },
  detailValue: { flex: 1.3, textAlign: "right", color: "#41454b", fontSize: 15 },
  retryRow: { alignItems: "center", gap: 8, paddingVertical: 12 },
  loadMoreButton: {
    minHeight: 44,
    marginTop: 8,
    borderWidth: 1,
    borderColor: argonTheme.COLORS.ERROR,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "white",
  },
  loadMoreText: { color: argonTheme.COLORS.ERROR, fontSize: 14, fontWeight: "700" },
  strongValue: { color: "#292d32", fontWeight: "700" },
  highlightValue: { color: argonTheme.COLORS.ERROR, fontWeight: "700" },
  actions: { flexDirection: "row", gap: 8, marginTop: 4 },
  actionButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  callButton: {
    backgroundColor: "white",
    borderWidth: 1.5,
    borderColor: argonTheme.COLORS.ERROR,
  },
  buyButton: {
    backgroundColor: "white",
    borderWidth: 1.5,
    borderColor: "#e87924",
  },
  callText: { color: argonTheme.COLORS.ERROR, fontSize: 13, fontWeight: "700" },
  zaloButton: { backgroundColor: "white", borderWidth: 1.5, borderColor: "#0879d1" },
  zaloText: { color: "#0879d1", fontSize: 13, fontWeight: "700" },
  buyText: { color: "#d96516", fontSize: 13, fontWeight: "700" },
  disabledButton: { borderColor: "#9aa6b2" },
  disabledText: { color: "#7c8793" },
  centerState: { flex: 1, alignItems: "center", justifyContent: "center", padding: 28, gap: 14 },
  stateText: { color: "#59636e", fontSize: 16, textAlign: "center" },
  dismissButton: { paddingHorizontal: 24, paddingVertical: 10, borderRadius: 8, backgroundColor: argonTheme.COLORS.ERROR },
  dismissText: { color: "white", fontWeight: "600" },
});

export default SimOwnerDetailsModal;
