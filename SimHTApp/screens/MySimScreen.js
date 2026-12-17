import React, { useContext, useRef } from "react";
import {
  ScrollView,
  TouchableOpacity,
  View,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Galio components
import { Text } from "galio-framework";
// Argon themed components
import { argonTheme } from "../constants";
import Ionicons from "react-native-vector-icons/Ionicons";
import { MySimContext } from "../context/MySimContext";
import { BottomTabContext } from "../context/BottomTabContext";
import MySimEmphasizFilter from "../customComponents/MySimEmphasizFilter";
import AgentSimCard from "../customComponents/AgentSimCard";

const MySimScreen = (props) => {
  const { search, searchPaging } = useContext(MySimContext);
  const { searchResult } = useContext(MySimContext);
  const searchInputRef = useRef(null);

  const visibleSims = searchResult || [];

  const SearchButton = () => {
    const { searchMySimKey, SetSearchMySim } = useContext(BottomTabContext);

    const handleInputChange = (text) => {
      SetSearchMySim(text);
    };
    const handleInputSubmit = async () => {
      search(searchMySimKey);
    };
    return (
      <View className="flex-1 flex-row items-center mx-1">
        <View className="flex-1 flex-row items-center rounded-full bg-white mr-2">
          <View className="bg-transparent rounded-full m-3">
            <Ionicons name="search-outline" color="black" size={20}></Ionicons>
          </View>
          <TextInput
            ref={searchInputRef}
            placeholder="Tìm SIM của tôi"
            placeholderTextColor={"gray"}
            className="flex-1 text-base p-1 tracking-wider"
            returnKeyType="search"
            editable={true}
            onChangeText={handleInputChange}
            value={searchMySimKey}
            onSubmitEditing={handleInputSubmit}
          />
        </View>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Tìm SIM"
          activeOpacity={0.8}
          onPress={handleInputSubmit}
          className="flex-row items-center justify-center rounded-full bg-white px-3 py-3"
        >
          <Ionicons name="search" color={argonTheme.COLORS.ERROR} size={19} />
          <Text style={{ color: argonTheme.COLORS.ERROR, fontWeight: "700", marginLeft: 5 }}>
            Tìm
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  const FilterButton = () => {
    return (
      // Nút Lọc
      <TouchableOpacity
        className="p-2 bg-transparent flex-row justify-center items-center"
        style={{
          borderTopLeftRadius: 15,
          borderTopRightRadius: 15,
          borderBottomLeftRadius: 15,
          borderBottomRightRadius: 15,
        }}
        onPress={() => {
          props.navigation.getParent("MY_SIM_FILTER").openDrawer();
        }}
      >
        <Ionicons name="funnel-outline" color="white" size={30}></Ionicons>
        <Text
          className="text-bold"
          style={{ color: "#1183d2", fontSize: 18, fontWeight: "bold" }}
        ></Text>
      </TouchableOpacity>
    );
  };
  const ExitButton = () => {
    return (
      // Nút Thoát
      <TouchableOpacity
        className="p-1 rounded-full bg-white mx-1"
        onPress={() => {
          props.navigation.goBack();
        }}
      >
        {/* <Text
                    style={{ fontSize: 20 }}
                >
                    Thoát
                </Text> */}
        <Ionicons
          name="chevron-back-outline"
          color="black"
          size={26}
        ></Ionicons>
      </TouchableOpacity>
    );
  };

  const SearchHeader = () => {
    return (
      <View
        className="flex-row justify-center items-center p-2"
        backgroundColor={argonTheme.COLORS.ERROR}
      >
        <ExitButton />
        <SearchButton className="flex-start" />

        {/* <FilterButton className="flex-end" /> */}
      </View>
    );
  };

  const SearchResult = () => {
    return (
      <View style={styles.simList}>
        {visibleSims.map((item, index) => {
            return (
              <AgentSimCard
                key={`sim-${item.id ?? item.simNumber ?? "unknown"}-${index}`}
                sim={item}
              />
            );
          })}
      </View>
    );
  };
  const NoResultData = () => {
    return (
      <View className="items-center mt-5">
        <Text className="font-bold">Không có dữ liệu!</Text>
      </View>
    );
  };
  return (
    <View style={styles.container}>
      <SafeAreaView edges={["top"]} style={styles.headerSafeArea}>
        <SearchHeader />
      </SafeAreaView>
      <MySimEmphasizFilter />
      <ScrollView
        style={styles.results}
        contentContainerStyle={styles.resultsContent}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={({ nativeEvent }) => {
          const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
          const isEndReached =
            layoutMeasurement.height + contentOffset.y >=
            contentSize.height - 1;
          if (isEndReached) {
            if (
              searchResult &&
              searchResult.length > 0 &&
              searchResult[0].nextID != 0
            ) {
              searchPaging();
            }
          }
        }}
      >
        {visibleSims.length > 0 ? (
          <SearchResult />
        ) : (
          <NoResultData />
        )}
      </ScrollView>
    </View>
  );
};

export default MySimScreen;

const styles = {
  container: {
    flex: 1,
  },
  results: {
    flex: 1,
  },
  resultsContent: {
    flexGrow: 1,
    paddingBottom: 16,
  },
  simList: {
    gap: 12,
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 16,
  },
  headerSafeArea: {
    backgroundColor: argonTheme.COLORS.ERROR,
  },
};
