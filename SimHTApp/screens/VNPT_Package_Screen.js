import React, { useCallback, useContext, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  ActivityIndicator,
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { responsiveHeight, responsiveWidth } from "react-native-responsive-dimensions";
import { argonTheme } from "../constants";
import Config from "../constants/Config";
import { VNPTContext } from "../context/VNPTContext";
import AppBackHeader from "../components/AppBackHeader";

const isValidPhoneNumber = (phoneNumber) => {
  const sanitizedNumber = phoneNumber.replace(/\D/g, "");
  return /^(0[2-9]|84[2-9])(\d{8}|\d{9})$/.test(sanitizedNumber);
};

const formatCurrency = (value) => {
  if (value == null || value === "") return "Liên hệ";
  const amount = Number(String(value ?? "").replace(/[^\d-]/g, ""));
  if (!Number.isFinite(amount)) return "Liên hệ";
  return amount.toLocaleString("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  });
};

const getPackageFeatures = (summary) =>
  typeof summary === "string"
    ? summary.split(" + ").map((feature) => feature.trim()).filter(Boolean)
    : [];

const getSmsContent = (packageName) => {
  const name = String(packageName || "");
  const separator = name.indexOf("_");
  const timeMarker = name.indexOf("T", separator + 1);
  const code =
    separator >= 0 && timeMarker > separator
      ? `${name.slice(separator + 1, timeMarker)}${name.slice(0, separator)}`
      : name;
  return `${code} DN ${Config.VINAPHONE_CUSTOMER_ID}`;
};

const VNPT_Package_Screen = ({ navigation }) => {
  const {
    vinaPackageDatas,
    GetPackageOfSim,
    ResetPackageLookup,
    isLoadingPackages,
    vinaPackageError,
  } = useContext(VNPTContext);
  const [searchSimNumber, setSearchSimNumber] = useState("");

  useFocusEffect(
    useCallback(() => () => {
      setSearchSimNumber("");
      ResetPackageLookup();
    }, [ResetPackageLookup]),
  );

  const searchSubmit = async () => {
    if (isLoadingPackages) return;
    if (!isValidPhoneNumber(searchSimNumber)) {
      Alert.alert("Kiểm tra số thuê bao", "Vui lòng nhập số Vinaphone hợp lệ.");
      return;
    }
    try {
      await GetPackageOfSim(searchSimNumber.replace(/\D/g, ""));
    } catch {
      // The context stores the request error and displays it with the results.
    }
  };

  const registerPackage = async (item) => {
    const smsBody = encodeURIComponent(getSmsContent(item.name));
    try {
      await Linking.openURL(`sms:1543?body=${smsBody}`);
    } catch (error) {
      Alert.alert(
        "Không thể mở Tin nhắn",
        `Hãy gửi ${getSmsContent(item.name)} đến 1543 để đăng ký gói.`,
      );
    }
  };

  return (
    <View style={styles.screen}>
      <AppBackHeader navigation={navigation} title="Gói cước Vinaphone" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <View style={styles.heroDecorationLarge} />
          <View style={styles.heroDecorationSmall} />
          <View style={styles.heroTextWrap}>
            <View style={styles.heroBadge}>
              <Ionicons name="sparkles" size={14} color="#fff" />
              <Text style={styles.heroBadgeText}>VINAPHONE</Text>
            </View>
            <Text style={styles.heroTitle}>Chọn gói phù hợp</Text>
            <Text style={styles.heroSubtitle}>Tra cứu ưu đãi dành cho thuê bao của bạn</Text>
          </View>
        </View>

        <View style={styles.searchCard}>
          <View style={styles.searchInputWrap}>
            <Ionicons name="call-outline" size={19} color={argonTheme.COLORS.ERROR} />
            <TextInput
              accessibilityLabel="Số thuê bao Vinaphone"
              placeholder="Nhập số thuê bao Vina"
              placeholderTextColor="#9298a1"
              keyboardType="phone-pad"
              returnKeyType="search"
              maxLength={11}
              value={searchSimNumber}
              onChangeText={setSearchSimNumber}
              onSubmitEditing={searchSubmit}
              style={styles.searchInput}
            />
            {searchSimNumber.length > 0 ? (
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Xóa số thuê bao"
                onPress={() => setSearchSimNumber("")}
                style={styles.clearButton}
              >
                <Ionicons name="close-circle" size={20} color="#a6abb2" />
              </TouchableOpacity>
            ) : null}
          </View>
          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.85}
            disabled={isLoadingPackages}
            onPress={searchSubmit}
            style={[styles.searchButton, isLoadingPackages && styles.searchButtonDisabled]}
          >
            {isLoadingPackages ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Ionicons name="search" size={18} color="#fff" />
            )}
            <Text style={styles.searchButtonText}>
              {isLoadingPackages ? "Đang tra cứu" : "Tra cứu"}
            </Text>
          </TouchableOpacity>
        </View>

        {isLoadingPackages ? (
          <View style={[styles.hintCard, styles.initialLoading]}>
            <ActivityIndicator color={argonTheme.COLORS.ERROR} />
            <Text style={styles.loadingText}>Đang tra cứu gói cước...</Text>
          </View>
        ) : vinaPackageError ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons name="cloud-offline-outline" size={26} color={argonTheme.COLORS.ERROR} />
            </View>
            <Text style={styles.emptyTitle}>Chưa tải được kết quả</Text>
            <Text style={styles.emptyText}>{vinaPackageError}</Text>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={searchSubmit}
              style={[styles.registerButton, styles.retryButton]}
            >
              <Text style={styles.registerButtonText}>Thử lại</Text>
              <Ionicons name="refresh" size={17} color="#fff" />
            </TouchableOpacity>
          </View>
        ) : vinaPackageDatas ? (
          <View style={styles.resultsSection}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionEyebrow}>DÀNH RIÊNG CHO BẠN</Text>
                <Text style={styles.sectionTitle}>Gói cước phù hợp</Text>
              </View>
              <View style={styles.countBadge}>
                <Text style={styles.countText}>{vinaPackageDatas.length}</Text>
              </View>
            </View>

            {vinaPackageDatas.length > 0 ? (
              vinaPackageDatas.map((item, index) => {
                const features = getPackageFeatures(item.summary);
                return (
                  <View key={item.id ?? `${item.name}-${index}`} style={styles.packageCard}>
                    <View style={styles.packageTopRow}>
                      <View style={styles.packageIcon}>
                        <Ionicons name="cellular" size={22} color={argonTheme.COLORS.ERROR} />
                      </View>
                      <View style={styles.packageTitleWrap}>
                        <Text style={styles.packageName}>{item.name || "Gói Vinaphone"}</Text>
                        <Text style={styles.packageCaption}>Ưu đãi data & thoại</Text>
                      </View>
                      {item.chu_ky ? (
                        <View style={styles.cycleChip}>
                          <Text style={styles.cycleText}>{item.chu_ky}</Text>
                        </View>
                      ) : null}
                    </View>

                    <View style={styles.divider} />

                    {features.length > 0 ? (
                      <View style={styles.features}>
                        {features.map((feature, featureIndex) => (
                          <View key={`${item.id || item.name}-feature-${featureIndex}`} style={styles.featureRow}>
                            <View style={styles.featureIcon}>
                              <Ionicons name="checkmark" size={13} color="#16845b" />
                            </View>
                            <Text style={styles.featureText}>{feature}</Text>
                          </View>
                        ))}
                      </View>
                    ) : (
                      <Text style={styles.featureText}>Xem chi tiết ưu đãi khi đăng ký</Text>
                    )}

                    <View style={styles.offerFooter}>
                      <View>
                        <Text style={styles.priceLabel}>CƯỚC PHÍ</Text>
                        <Text style={styles.price}>{formatCurrency(item.price)}</Text>
                      </View>
                      <TouchableOpacity
                        accessibilityRole="button"
                        activeOpacity={0.86}
                        onPress={() => registerPackage(item)}
                        style={styles.registerButton}
                      >
                        <Text style={styles.registerButtonText}>Đăng ký</Text>
                        <Ionicons name="arrow-forward" size={17} color="#fff" />
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })
            ) : (
              <View style={styles.emptyCard}>
                <View style={styles.emptyIcon}>
                  <Ionicons name="albums-outline" size={26} color={argonTheme.COLORS.ERROR} />
                </View>
                <Text style={styles.emptyTitle}>Chưa tìm thấy gói phù hợp</Text>
                <Text style={styles.emptyText}>Kiểm tra lại số thuê bao hoặc thử tra cứu lại sau.</Text>
              </View>
            )}
          </View>
        ) : (
          <View style={styles.hintCard}>
            <View style={styles.hintIcon}>
              <Ionicons name="search-outline" size={22} color={argonTheme.COLORS.ERROR} />
            </View>
            <View style={styles.hintTextWrap}>
              <Text style={styles.hintTitle}>Tra cứu gói cước của bạn</Text>
              <Text style={styles.hintText}>Nhập số Vinaphone để xem ưu đãi và cách đăng ký.</Text>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default VNPT_Package_Screen;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f4f5f7" },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: responsiveHeight(4) },
  hero: {
    height: responsiveHeight(13),
    marginHorizontal: responsiveWidth(4),
    marginTop: responsiveHeight(1.5),
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: argonTheme.COLORS.ERROR,
  },
  heroDecorationLarge: {
    position: "absolute",
    width: 150,
    height: 150,
    borderRadius: 75,
    right: -30,
    top: -72,
    backgroundColor: "rgba(255,255,255,0.10)",
  },
  heroDecorationSmall: {
    position: "absolute",
    width: 95,
    height: 95,
    borderRadius: 48,
    right: 76,
    bottom: -67,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  heroTextWrap: { flex: 1, justifyContent: "center", paddingHorizontal: 20 },
  heroBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 5,
    backgroundColor: "rgba(255,255,255,0.22)",
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 5,
    marginBottom: 8,
  },
  heroBadgeText: { color: "white", fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  heroTitle: { color: "white", fontSize: 23, lineHeight: 28, fontWeight: "800" },
  heroSubtitle: { marginTop: 4, color: "#fff2f0", fontSize: 13 },
  searchCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    backgroundColor: "white",
    marginHorizontal: responsiveWidth(4),
    marginTop: -20,
    padding: 10,
    borderRadius: 15,
    elevation: 4,
    shadowColor: "#253047",
    shadowOpacity: 0.11,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  searchInputWrap: {
    flex: 1,
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 12,
    backgroundColor: "#f5f6f8",
    borderRadius: 11,
  },
  searchInput: { flex: 1, paddingVertical: 8, color: "#252a31", fontSize: 14 },
  clearButton: { padding: 3 },
  searchButton: {
    minHeight: 46,
    paddingHorizontal: 15,
    borderRadius: 11,
    backgroundColor: argonTheme.COLORS.ERROR,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  searchButtonText: { color: "white", fontSize: 14, fontWeight: "700" },
  searchButtonDisabled: { opacity: 0.8 },
  resultsSection: { paddingHorizontal: responsiveWidth(4), paddingTop: 22 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 11 },
  sectionEyebrow: { color: "#858b94", fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  sectionTitle: { marginTop: 3, color: "#252a31", fontSize: 19, fontWeight: "800" },
  countBadge: {
    minWidth: 32,
    height: 32,
    paddingHorizontal: 8,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffebe8",
  },
  countText: { color: argonTheme.COLORS.ERROR, fontSize: 14, fontWeight: "800" },
  packageCard: {
    marginBottom: 13,
    padding: 15,
    borderRadius: 16,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#eceef1",
    shadowColor: "#1e293b",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  packageTopRow: { flexDirection: "row", alignItems: "center", gap: 11 },
  packageIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff0ed",
  },
  packageTitleWrap: { flex: 1 },
  packageName: { color: "#292d34", fontSize: 17, fontWeight: "800" },
  packageCaption: { marginTop: 3, color: "#858b94", fontSize: 12 },
  cycleChip: { paddingHorizontal: 9, paddingVertical: 6, borderRadius: 10, backgroundColor: "#fff2e6" },
  cycleText: { color: "#b9691b", fontSize: 11, fontWeight: "700" },
  divider: { height: 1, backgroundColor: "#eff0f2", marginVertical: 13 },
  features: { gap: 9, marginBottom: 14 },
  featureRow: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  featureIcon: {
    width: 19,
    height: 19,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#e8f6ef",
    marginTop: 1,
  },
  featureText: { flex: 1, color: "#515863", fontSize: 13, lineHeight: 19 },
  offerFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#eff0f2",
    paddingTop: 13,
  },
  priceLabel: { color: "#8b9199", fontSize: 10, letterSpacing: 0.7, fontWeight: "700" },
  price: { marginTop: 3, color: argonTheme.COLORS.ERROR, fontSize: 20, fontWeight: "800" },
  registerButton: {
    minHeight: 43,
    paddingHorizontal: 15,
    borderRadius: 12,
    backgroundColor: argonTheme.COLORS.ERROR,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  registerButtonText: { color: "white", fontSize: 14, fontWeight: "800" },
  loadingRow: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 9, padding: 22 },
  loadingText: { color: "#68707b", fontSize: 13 },
  emptyCard: { alignItems: "center", paddingHorizontal: 24, paddingVertical: 28, borderRadius: 16, backgroundColor: "white" },
  emptyIcon: { width: 52, height: 52, borderRadius: 18, alignItems: "center", justifyContent: "center", backgroundColor: "#fff0ed" },
  emptyTitle: { marginTop: 12, color: "#292d34", fontSize: 16, fontWeight: "800" },
  emptyText: { marginTop: 5, color: "#7a818b", fontSize: 13, lineHeight: 19, textAlign: "center" },
  hintCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginHorizontal: responsiveWidth(4),
    marginTop: 17,
    padding: 15,
    borderRadius: 15,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#eceef1",
  },
  hintIcon: { width: 42, height: 42, borderRadius: 13, alignItems: "center", justifyContent: "center", backgroundColor: "#fff0ed" },
  hintTextWrap: { flex: 1 },
  hintTitle: { color: "#30353d", fontSize: 14, fontWeight: "800" },
  hintText: { marginTop: 3, color: "#7e858e", fontSize: 12, lineHeight: 17 },
  initialLoading: { justifyContent: "center", minHeight: 70 },
  retryButton: { marginTop: 14 },
});
