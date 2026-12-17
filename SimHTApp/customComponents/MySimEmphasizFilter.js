import React, { useEffect, useContext, useState } from "react";
import { StyleSheet, TouchableOpacity, View, Text } from "react-native";
import { MySimContext } from "../context/MySimContext";
import { argonTheme } from "../constants";
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from "react-native-responsive-dimensions";
import Config from "../constants/Config";

const MySimEmphasizFilter = (prop) => {
  const { searchFilter, setUpdateSortBy } = useContext(MySimContext);
  const { sortType } = useContext(MySimContext);

  //Filter - SortBy

  useEffect(() => {
    setUpdateSortBy(sortType);

    if (sortType == 0) {
      handleButtonPress("highlight");
    } else if (sortType == 1) {
      handleButtonPress("lowPrice");
    } else if (sortType == 2) {
      handleButtonPress("highPrice");
    }
  }, [sortType]);

  const [activeButton, setActiveButton] = useState(null);
  const handleButtonPress = (buttonName) => {
    setActiveButton(buttonName);
  };
  const handleFilterHighPrice = () => {
    setUpdateSortBy(Config.SEARCH_MY_SIM_SORT_TYPE.WAIT_APPROVED);
    searchFilter(Config.SEARCH_MY_SIM_SORT_TYPE.WAIT_APPROVED);
  };
  const handleFilterLowPrice = () => {
    setUpdateSortBy(Config.SEARCH_MY_SIM_SORT_TYPE.SOLD);
    searchFilter(Config.SEARCH_MY_SIM_SORT_TYPE.SOLD);
  };
  const handleEmphasis = () => {
    setUpdateSortBy(Config.SEARCH_MY_SIM_SORT_TYPE.SELLING);
    searchFilter(Config.SEARCH_MY_SIM_SORT_TYPE.SELLING);
  };
  const PriceEmphasis = () => {
    return (
      <TouchableOpacity
        style={[
          styles.button,
          activeButton === "highlight" && styles.activeButton,
        ]}
        className="flex-1"
        onPress={() => {
          handleButtonPress("highlight");
          handleEmphasis();
        }}
      >
        <Text
          style={[
            styles.buttonText,
            activeButton === "highlight" && styles.activeText,
          ]}
        >
          Đang bán
        </Text>
      </TouchableOpacity>
    );
  };
  const PriceLow = () => {
    return (
      <TouchableOpacity
        style={[
          styles.button,
          activeButton === "lowPrice" && styles.activeButton,
        ]}
        className="flex-1"
        onPress={() => {
          handleButtonPress("lowPrice");
          handleFilterLowPrice();
        }}
      >
        <Text
          style={[
            styles.buttonText,
            activeButton === "lowPrice" && styles.activeText,
          ]}
        >
          Đã bán
        </Text>
      </TouchableOpacity>
    );
  };
  const PriceHigh = () => {
    return (
      <TouchableOpacity
        style={[
          styles.button,
          activeButton === "highPrice" && styles.activeButton,
        ]}
        onPress={() => {
          handleButtonPress("highPrice");
          handleFilterHighPrice();
        }}
        className="flex-1"
      >
        <Text
          style={[
            styles.buttonText,
            activeButton === "highPrice" && styles.activeText,
          ]}
        >
          Chờ duyệt
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.filterBar}>
      <PriceEmphasis />
      <PriceLow />
      <PriceHigh />
    </View>
  );
};

const styles = StyleSheet.create({
  filterBar: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff4f2",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#f1c9c3",
  },
  filterText: {
    fontSize: responsiveFontSize(2),
  },
  filterArrowDown: {
    fontSize: responsiveFontSize(2),
  },
  card: {
    backgroundColor: "white",
    shadowColor: "black",
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    margin: 5,
    height: responsiveHeight(5),
    width: responsiveWidth(30),

    elevation: 5,
  },
  button: {
    minHeight: 48,
    paddingHorizontal: 8,
    paddingVertical: 12,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  activeButton: {
    borderBottomWidth: 2,
    borderBottomColor: argonTheme.COLORS.ERROR,
  },
  activeText: {
    color: argonTheme.COLORS.ERROR,
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
  },
  buttonText: {
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
    color: "#656b73",
  },
});
export default MySimEmphasizFilter;
