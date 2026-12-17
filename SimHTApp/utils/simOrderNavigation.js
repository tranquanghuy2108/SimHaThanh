import { Alert } from "react-native";
import { AppConst } from "../constants/AppConst";

export const navigateToSimOrder = (navigation, owner, fallbackSim = {}) => {
  const simId = Number(owner?.simId);
  const price = Number(
    owner?.retailPrice ?? fallbackSim?.simPrice ?? fallbackSim?.simPriceOfAgent,
  );
  const simNumber = owner?.simNumber || fallbackSim?.simNumber;

  if (!Number.isSafeInteger(simId) || simId <= 0 || !Number.isFinite(price) || price <= 0 || !simNumber) {
    Alert.alert("Chưa thể đặt mua", "Thông tin SIM hoặc giá bán chưa đầy đủ. Vui lòng thử lại sau.");
    return false;
  }

  const simDataParam = {
    id: simId,
    phoneNumber: simNumber,
    networkID: "",
    networkName: owner?.network || "",
    isSaleActive: false,
    price,
    priceOnSale: null,
  };

  navigation.navigate(AppConst.StackConst.NATIVE_STACK, {
    screen: AppConst.ScreenConst.PURCHASE_SIM,
    params: { simDataParam },
  });
  return true;
};
