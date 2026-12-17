import React, { createContext, useState, useContext, useEffect } from "react";
import axios from "axios";
import Config from "../constants/Config";
import { AuthContext } from "./AuthContext";
import { SetLoadingContext } from "./SetLoadingContext";
import { showAppMessage } from "../utils/showAppMessage";
const AutionContext = createContext();

const AutionProvider = ({ children }) => {
  const { userInfos, userToken } = useContext(AuthContext);
  const { SetLoading } = useContext(SetLoadingContext);
  //
  const [currentAuctionData, SetCurrentAuctionState] = useState(/** @type {import("../models/api").AuctionViewModel[] | null} */ (null));
  const [myAuctionData, SetMyAuctionState] = useState(/** @type {import("../models/api").AuctionViewModel[] | null} */ (null));
  const [allAuctionData, SetAllAuctionState] = useState(/** @type {import("../models/api").AuctionViewModel[] | null} */ (null));
  const [pageIndex, SetPageIndexState] = useState(1);

  useEffect(() => {
    if (!userToken) {
      SetCurrentAuctionState(null);
      SetMyAuctionState(null);
      SetAllAuctionState(null);
      SetPageIndexState(1);
    }
  }, [userToken]);

  async function processAsyncTask(responseArray) {
    try {
      const newSearchResult = [];

      if (responseArray != null) {
        responseArray.map((item) => {
          if (!newSearchResult.some((element) => element.id === item.id)) {
            newSearchResult.push(item);
          }
        });
      }
      SetAllAuctionState(newSearchResult);
    } catch (error) {
      // Xử lý lỗi nếu có
      console.error("Error:", error);
    }
  }

  async function processPagingAsyncTask(responseArray) {
    try {
      const newSearchResult = [];
      if (allAuctionData != null) {
        allAuctionData.map((item) => {
          newSearchResult.push(item);
        });
      }

      if (responseArray != null) {
        responseArray.map((item) => {
          if (!newSearchResult.some((element) => element.id === item.id)) {
            newSearchResult.push(item);
          }
        });
      }
      SetAllAuctionState(newSearchResult);
    } catch (error) {
      // Xử lý lỗi nếu có
      console.error("Error:", error);
    }
  }

  const GetCurrentAuction = () => {
    SetLoading(true);
    axios
      .post(
        Config.BASE_URL + "/api/auction/get-current-auction",
        {},
        {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: "Bearer " + userToken,
          },
        },
      )
      .then((response) => {
        SetCurrentAuctionState(response.data.data);
        SetLoading(false);
        return true;
      })
      .catch((error) => {
        SetCurrentAuctionState(null);
        SetLoading(false);
        return false;
      });
  };

  //
  const GetMyAuction = async () => {
    if (!userInfos?.id || !userToken) {
      SetMyAuctionState([]);
      return false;
    }

    SetLoading(true);
    try {
      const response = await axios.post(
        Config.BASE_URL + `/api/auction/get-my-auction`,
        userInfos.id,
        {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: "Bearer " + userToken,
          },
        },
      );
      SetMyAuctionState(
        Array.isArray(response.data?.data) ? response.data.data : [],
      );
      return true;
    } catch (error) {
      SetMyAuctionState(null);
      return false;
    } finally {
      SetLoading(false);
    }
  };

  const Bidding = (auctionID, price) => {
    SetLoading(true);
    axios
      .post(
        Config.BASE_URL + `/api/auction/bidding-auction`,
        {
          id: 1111,
          auctionId: auctionID,
          userId: userInfos.id,
          userName: userInfos.username,
          price: parseInt(price),
        },
        {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: "Bearer " + userToken,
          },
        },
      )
      .then((response) => {
        if (response.data.code === "1") {
          showAppMessage("Tham gia đấu giá thành công!");
          GetMyAuction();
          GetAllAuction();
          GetCurrentAuction();
        } else {
          showAppMessage(`Tham gia thất bại. ${response.data?.message || "Vui lòng thử lại."}`, { duration: "long" });
        }

        SetLoading(false);
        return true;
      })
      .catch((error) => {
        showAppMessage(`Tham gia thất bại. ${error.response?.data?.message || "Vui lòng thử lại."}`, { duration: "long" });
        SetLoading(false);
        return false;
      });
  };

  //
  const GetAllAuctionPaging = () => {
    SetLoading(true);
    var currentPage = pageIndex + 1;
    axios
      .post(
        Config.BASE_URL + `/api/auction/get-all-auction`,
        {
          isPaged: true,
          pageIndex: currentPage,
          pageSize: 50,
          keyword: "",
        },
        {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: "Bearer " + userToken,
          },
        },
      )
      .then((response) => {
        processPagingAsyncTask(response.data.data);
        SetPageIndexState(currentPage);
        SetLoading(false);
        return true;
      })
      .catch((error) => {
        SetPageIndexState(1);
        SetLoading(false);
        return false;
      });
  };

  const GetAllAuction = () => {
    SetLoading(true);
    axios
      .post(
        Config.BASE_URL + `/api/auction/get-all-auction`,
        {
          isPaged: true,
          pageIndex: 1,
          pageSize: 50,
          keyword: "",
        },
        {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: "Bearer " + userToken,
          },
        },
      )
      .then((response) => {
        processAsyncTask(response.data.data);
        SetLoading(false);
        return true;
      })
      .catch((error) => {
        SetPageIndexState(1);
        SetLoading(false);
        return false;
      });
  };

  return (
    <AutionContext.Provider
      value={{
        currentAuctionData,
        myAuctionData,
        allAuctionData,
        GetCurrentAuction,
        Bidding,
        GetMyAuction,
        GetAllAuction,
        GetAllAuctionPaging,
      }}
    >
      {children}
    </AutionContext.Provider>
  );
};

export { AutionContext, AutionProvider };
