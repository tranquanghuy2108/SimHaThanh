import React, {
  useState,
  useContext,
  useRef,
  useEffect,
  useCallback,
} from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  TouchableOpacity,
  ScrollView,
  Text,
  Image,
  View,
  TextInput,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  StatusBar,
} from "react-native";
import { AppConst } from "../constants/AppConst";
import Ionicons from "react-native-vector-icons/Ionicons";
import { argonTheme } from "../constants";

import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from "react-native-responsive-dimensions";

import { AutionContext } from "../context/AutionContext";
import { AuthContext } from "../context/AuthContext";

const AutionScreen = (props) => {
  useFocusEffect(
    useCallback(() => {
      console.log("LOG Active Screen : MyAuctionScreen");
      return () => {
        // Optional: Add cleanup logic here if needed when the screen loses focus
      };
    }, []),
  );
  const { myAuctionData, GetMyAuction } = useContext(AutionContext);
  const { userInfos } = useContext(AuthContext);
  const [activeButton, setActiveButton] = useState("");
  const [isMyAuctionLoading, setIsMyAuctionLoading] = useState(false);
  const [myAuctionError, setMyAuctionError] = useState(false);
  const handleButtonPress = (buttonName) => {
    setActiveButton(buttonName);
  };

  const loadMyAuctions = async () => {
    setIsMyAuctionLoading(true);
    setMyAuctionError(false);
    const success = await GetMyAuction();
    setMyAuctionError(!success);
    setIsMyAuctionLoading(false);
  };

  useEffect(() => {
    handleButtonPress("all");
    loadMyAuctions();
  }, []);
  const Body = () => {
    return (
      <View>
        <CollaborationHeader />
        <CollaborationBody />
      </View>
    );
  };
  const CollaborationHeader = () => {
    return (
      <View className="flex-row bg-white justify-center items-center border-b border-stone-300">
        <ScrollView horizontal>
          <AllAuction />
          <Aucting />
        </ScrollView>
      </View>
    );
  };
  const CollaborationBody = () => {
    return (
      <>
        {activeButton == "all" ? <AllAuctionContent /> : null}

        {activeButton == "Aucting" ? <AuctingContent /> : null}
      </>
    );
  };
  const AllAuction = () => {
    return (
      <TouchableOpacity
        style={[styles2.button, activeButton === "all" && styles2.activeButton]}
        className="flex-1 ml-7"
        onPress={() => {
          handleButtonPress("all");
          loadMyAuctions();
        }}
      >
        <Text
          style={[
            styles2.buttonText,
            activeButton === "all" && styles2.activeText,
          ]}
        >
          Tất Cả
        </Text>
      </TouchableOpacity>
    );
  };
  const Aucting = () => {
    return (
      <TouchableOpacity
        style={[
          styles2.button,
          activeButton === "Aucting" && styles2.activeButton,
        ]}
        className="flex-1 ml-7"
        onPress={() => {
          handleButtonPress("Aucting");
          loadMyAuctions();
        }}
      >
        <Text
          style={[
            styles2.buttonText,
            activeButton === "Aucting" && styles2.activeText,
          ]}
        >
          Thành Công
        </Text>
      </TouchableOpacity>
    );
  };

  const ConvertCurrency = (numberString) => {
    const formattedNumber = parseInt(numberString, 10).toLocaleString("vi-VN", {
      style: "currency",
      currency: "VND",
    });
    const convertedNumber = formattedNumber.replace("₫", "VND");
    return convertedNumber;
  };
  const CheckTimeBegin = (_startTime) => {
    const startTime = new Date(_startTime);
    const currentTime = new Date();

    if (startTime < currentTime) {
      return true; // Trả về false nếu startTime nhỏ hơn thời gian hiện tại
    } else {
      return false;
    }
  };
  const GetDate = (_time) => {
    const startTime = new Date(_time);

    const startDate = startTime.getDate(); // Ngày
    const startMonth = startTime.getMonth() + 1; // Tháng (lưu ý: tháng bắt đầu từ 0 nên cần cộng 1)
    const startYear = startTime.getFullYear(); // Năm

    const startHour = startTime.getHours(); // Giờ
    const startMinute = startTime.getMinutes(); // Phút
    const startSecond = startTime.getSeconds(); // Giây

    const dateObject = {
      date: `${startDate}/${startMonth}/${startYear}`,
      time: `${startHour}:${startMinute}:${startSecond}`,
    };
    return dateObject;
  };

  const AuctionCard = ({ data }) => {
    const endTime = new Date(data.endTime);

    const [days, setDays] = useState(0);
    const [hours, setHours] = useState(0);
    const [minutes, setMinutes] = useState(0);
    const [seconds, setSeconds] = useState(0);

    useEffect(() => {
      const calculateCountdown = () => {
        const currentTime = new Date();

        const timeRemaining = endTime - currentTime;

        if (timeRemaining > 0) {
          const remainingSeconds = Math.floor(timeRemaining / 1000);

          const remainingDays = Math.floor(remainingSeconds / (60 * 60 * 24));
          const remainingHours = Math.floor(
            (remainingSeconds % (60 * 60 * 24)) / (60 * 60),
          );
          const remainingMinutes = Math.floor(
            (remainingSeconds % (60 * 60)) / 60,
          );
          const remainingSecondsCount = remainingSeconds % 60;

          setDays(remainingDays);
          setHours(remainingHours);
          setMinutes(remainingMinutes);
          setSeconds(remainingSecondsCount);

          setTimeout(calculateCountdown, 1000); // Cập nhật mỗi giây
        }
      };

      calculateCountdown();
    }, []);
    return (
      <TouchableOpacity
        onPress={() => {
          props.navigation.navigate(AppConst.StackConst.NATIVE_STACK, {
            screen: AppConst.ScreenConst.BIDING,
            params: { autionDataParam: data },
          });
        }}
      >
        <View
          className="bg-stone-100 mx-2 mt-2 p-3 rounded"
          style={styles.card}
        >
          {/* header */}
          <View className="flex-row justify-between rounded-tl rounded-tr">
            <View className="justify-center items-start">
              <Text
                className="font-bold"
                style={{ fontSize: responsiveFontSize(2.5) }}
              >
                {data.simNumber}
              </Text>
            </View>

            {CheckTimeBegin(data.startTime) == false ? (
              <View
                className="justify-center  items-center flex-row  rounded px-2"
                style={{
                  backgroundColor: argonTheme.COLORS.ERROR,
                  width: "auto",
                  height: responsiveHeight(4),
                }}
              >
                <Text className="color-white font-bold">CHƯA BẮT ĐẦU</Text>
              </View>
            ) : (
              <View className="flex-row space-x-1 items-center">
                <View
                  className="justify-center  items-center flex-row  rounded px-2"
                  style={{
                    backgroundColor: argonTheme.COLORS.ERROR,
                    width: responsiveWidth(8),
                    height: responsiveHeight(3.2),
                  }}
                >
                  <Text
                    style={{
                      fontWeight: "bold",
                      color: "white",
                      fontSize: responsiveFontSize(1.3),
                    }}
                  >
                    {days}
                  </Text>
                </View>
                <View
                  className="justify-center  items-center flex-row  rounded px-2"
                  style={{
                    backgroundColor: argonTheme.COLORS.ERROR,
                    width: responsiveWidth(8),
                    height: responsiveHeight(3.2),
                  }}
                >
                  <Text
                    style={{
                      fontWeight: "bold",
                      color: "white",
                      fontSize: responsiveFontSize(1.3),
                    }}
                  >
                    {hours}
                  </Text>
                </View>
                <View
                  className="justify-center  items-center flex-row  rounded px-2"
                  style={{
                    backgroundColor: argonTheme.COLORS.ERROR,
                    width: responsiveWidth(8),
                    height: responsiveHeight(3.2),
                  }}
                >
                  <Text
                    style={{
                      fontWeight: "bold",
                      color: "white",
                      fontSize: responsiveFontSize(1.3),
                    }}
                  >
                    {minutes}
                  </Text>
                </View>
                <View
                  className="justify-center  items-center flex-row  rounded px-2"
                  style={{
                    backgroundColor: argonTheme.COLORS.ERROR,
                    width: responsiveWidth(8),
                    height: responsiveHeight(3.2),
                  }}
                >
                  <Text
                    style={{
                      fontWeight: "bold",
                      color: "white",
                      fontSize: responsiveFontSize(1.3),
                    }}
                  >
                    {seconds}
                  </Text>
                </View>
              </View>
            )}
          </View>

          <View className="flex-row justify-between border-stone-300 border-b ">
            <View className="justify-center">
              <Text style={{ fontSize: responsiveFontSize(1.5) }}>
                {data.network}
              </Text>
            </View>
            <View className="justify-center">
              {CheckTimeBegin(data.startTime) == true ? (
                <Text style={{ fontSize: responsiveFontSize(1.3) }}>
                  Ngày giờ phút giây{" "}
                </Text>
              ) : (
                <Text
                  style={{ fontSize: responsiveFontSize(1.3) }}
                >{`Bắt đầu ${GetDate(data.startTime).date} ${GetDate(data.startTime).time}`}</Text>
              )}
            </View>
          </View>

          {/* Price */}
          <View className="">
            <View>
              <Text style={{ fontSize: responsiveFontSize(1.5) }}>
                Giá hiện tại
              </Text>

              <View className="flex-row items-center justify-between">
                <View className="">
                  <Text>
                    <Text
                      style={{
                        fontSize: responsiveFontSize(1.8),
                        color: argonTheme.COLORS.ERROR,
                        fontWeight: "bold",
                      }}
                    >
                      {ConvertCurrency(data.auctionPrice)}{" "}
                    </Text>
                    <Ionicons
                      name="trending-up"
                      color="green"
                      size={responsiveFontSize(1.8)}
                    ></Ionicons>
                  </Text>
                </View>

                <View className="flex-row">
                  <View className="bg-stone-200 items-center px-2 mx-1 rounded-xl">
                    <Text>
                      <Ionicons
                        name="hammer"
                        color="grey"
                        size={responsiveFontSize(1.8)}
                      ></Ionicons>
                      <Text style={{ fontSize: responsiveFontSize(1.8) }}>
                        {` ${data.bidderNum} ng`}
                      </Text>
                    </Text>
                  </View>

                  <View className="bg-stone-200 items-center px-2 rounded-xl">
                    <Text>
                      <Ionicons
                        name="eye"
                        color="grey"
                        size={responsiveFontSize(1.8)}
                      ></Ionicons>
                      <Text style={{ fontSize: responsiveFontSize(1.8) }}>
                        {` ${data.bidderNum} ng`}
                      </Text>
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const AllAuctionContent = () => {
    return <AuctionList data={myAuctionData || []} />;
  };

  const AuctingContent = () => {
    const successfulAuctions = (myAuctionData || []).filter(
      (item) =>
        item.biddingWin?.userId != null &&
        String(item.biddingWin.userId) === String(userInfos?.id),
    );
    return <AuctionList data={successfulAuctions} emptyMessage="Bạn chưa thắng phiên đấu giá nào." />;
  };

  const AuctionList = ({ data, emptyMessage = "Bạn chưa tham gia phiên đấu giá nào." }) => {
    if (isMyAuctionLoading) {
      return (
        <View style={styles2.stateContainer}>
          <ActivityIndicator size="large" color={argonTheme.COLORS.ERROR} />
          <Text style={styles2.stateText}>Đang tải danh sách đấu giá...</Text>
        </View>
      );
    }

    if (myAuctionError) {
      return (
        <View style={styles2.stateContainer}>
          <Text style={styles2.errorText}>Không tải được danh sách đấu giá.</Text>
          <TouchableOpacity onPress={loadMyAuctions} style={styles2.retryButton}>
            <Text style={styles2.retryText}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (!data.length) {
      return (
        <View style={styles2.stateContainer}>
          <Text style={styles2.stateText}>{emptyMessage}</Text>
        </View>
      );
    }

    return (
      <ScrollView
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
      >
        {data.map((item) => <AuctionCard key={item.id} data={item} />)}
      </ScrollView>
    );
  };

  const ExitButton = () => {
    return (
      // Nút Thoát
      <TouchableOpacity
        className="p-1 rounded-full bg-white mx-1 "
        onPress={() => {
          if (!props.isDrawer) {
            props.navigation.goBack();
          } else {
            props.navigation.closeDrawer();
          }
        }}
      >
        <Ionicons
          name="chevron-back-outline"
          color="black"
          size={26}
        ></Ionicons>
      </TouchableOpacity>
    );
  };
  const Title = () => {
    return (
      <View className="flex-1 items-center justify-center">
        <Text
          style={{
            color: "white",
            fontWeight: "bold",
            fontSize: responsiveFontSize(2.2),
          }}
        >
          Đấu giá của tôi
        </Text>
      </View>
    );
  };
  return (
    <SafeAreaView>
      <View
        className="flex-row p-2"
        style={{ zIndex: 1000, marginTop: StatusBar.currentHeight }}
        backgroundColor={argonTheme.COLORS.ERROR}
      >
        <ExitButton />
        <Title />
      </View>

      <View className="mt-1 ">
        <View testID="Body" className="" style={{ height: "100%" }}>
          <Body />
        </View>
      </View>
    </SafeAreaView>
  );
};

export default AutionScreen;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "#ccc",
    backgroundColor: "white",
  },
  card: {
    backgroundColor: "#f8f8f8f8",
    shadowColor: "black",
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
    height: "auto",
  },
  input: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 10,
    color: "#333",
    height: 40,
  },
  button: {
    backgroundColor: argonTheme.COLORS.ERROR,
    borderTopRightRadius: 5,
    borderBottomRightRadius: 5,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginLeft: "auto",
    height: 40,
    alignItems: "flex-end",
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
});
const styles2 = StyleSheet.create({
  stateContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 28,
  },
  stateText: {
    color: "#555",
    fontSize: responsiveFontSize(1.8),
    textAlign: "center",
  },
  errorText: {
    color: argonTheme.COLORS.ERROR,
    fontSize: responsiveFontSize(1.8),
    textAlign: "center",
  },
  retryButton: {
    marginTop: 12,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 6,
    backgroundColor: argonTheme.COLORS.ERROR,
  },
  retryText: {
    color: "white",
    fontWeight: "bold",
  },
  button: {
    padding: 10,
    backgroundColor: "transparent",
  },
  activeButton: {
    borderBottomWidth: 2,
    borderBottomColor: "#1183d2",
  },
  activeText: {
    color: "#1183d2",
    fontSize: responsiveFontSize(2),
    fontWeight: "bold",
    textAlign: "center",
  },
  buttonText: {
    fontSize: responsiveFontSize(2),
    fontWeight: "bold",
    textAlign: "center",
  },
});
