import React, { createContext, useState, useContext, useRef, useEffect } from "react";
import axios from "axios";
import Config from "../constants/Config";
import { AuthContext } from "./AuthContext";
import { SetLoadingContext } from "./SetLoadingContext";
import { showAppMessage } from "../utils/showAppMessage";
const SearchContext = createContext();

const SearchProvider = ({ children }) => {
  const { userToken, userInfos } = useContext(AuthContext);
  const { SetLoading } = useContext(SetLoadingContext);
  const [keyWord, SetKeyWordState] = useState("");
  const [networkTypes, SetNetWorksState] = useState([]);
  const [price, SetPriceState] = useState({ min: 0, max: 0 });
  const [simTypes, SetSimTypeState] = useState(null);
  const [sortType, SetSortByState] = useState(0);
  const [pageIndex, SetPageIndexState] = useState(1);
  const [searchResult, SetSearchResultState] = useState(/** @type {import("../models/api").SimOnAppModel[] | null} */ (null));
  const [isSearching, SetIsSearchingState] = useState(false);
  const searchRequestIdRef = useRef(0);
  const [searchError, setSearchError] = useState(null);
  const lastSearchRef = useRef(null);

  const reportSearchError = (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message;
    setSearchError(
      status >= 500
        ? `Máy chủ tìm SIM đang gặp lỗi (HTTP ${status}). Vui lòng thử lại sau.`
        : typeof message === "string" && message.trim()
          ? message
          : error.code === "ECONNABORTED"
            ? "Tìm kiếm quá thời gian chờ. Vui lòng thử lại."
            : "Không tải được dữ liệu SIM. Vui lòng kiểm tra kết nối và thử lại.",
    );
    SetSearchResultState([]);
    SetIsSearchingState(false);
  };
  const retrySearch = () => {
    if (!isSearching) return lastSearchRef.current?.();
  };
  const pagingRef = useRef({ requestId: -1, page: 1, loading: false, ended: false });
  const [pagingRequestId, setPagingRequestId] = useState(null);
  const [endedRequestId, setEndedRequestId] = useState(null);

  const [subscriptionTypes, SetSubscriptionState] = useState([]);
  const [avoidNumberTypes, SetAvoidNumberState] = useState([]);
  const [prefixTypes, SetPrefixState] = useState([]);
  const [isAvoidSixDigit, SetAvoidSixDigitState] = useState(true);
  //
  const [isDeleteAllFilter, SetDeleteAllFilter] = useState(false);
  const [simUserInfo, SetSimUserState] = useState(/** @type {import("../models/api").SimInfoOfUserModel | null} */ (null));

  useEffect(() => {
    if (!userToken) SetSimUserState(null);
  }, [userToken]);

  const searchSimRequest = async (requestBody, requestOptions) => {
    console.log("[search-sim] outgoing request", {
      method: "POST",
      url: Config.BASE_URL + "/api/sim/search-sim",
      headers: requestOptions?.headers,
      timeoutMs: requestOptions?.timeout,
      body: requestBody,
    });
    return axios.post(
      Config.BASE_URL + "/api/sim/search-sim",
      requestBody,
      requestOptions,
    );
  };

  function processSearchAsyncTask(responseArray) {
    if (!Array.isArray(responseArray)) {
      throw new Error("Unexpected SIM search response");
    }
    SetSearchResultState(responseArray);
  }
  async function processPagingAsyncTask(responseArray) {
    try {
      SetSearchResultState((prev) => {
        const prevArray = prev && Array.isArray(prev) ? prev : [];
        const addArray =
          responseArray && Array.isArray(responseArray) ? responseArray : [];
        return prevArray.concat(addArray);
      });
    } catch (error) {
      // Xử lý lỗi nếu có
      console.error("Error:", error);
    }
  }
  const SetSortBy = (_sortBy) => {
    const sortByParse = parseInt(_sortBy);
    SetSortByState(sortByParse);
  };
  //
  const searchPaging = (options = {}) => {
    if (isSearching || !searchResult?.length) return Promise.resolve(false);
    const requestId = searchRequestIdRef.current;
    if (pagingRef.current.requestId !== requestId) {
      pagingRef.current = { requestId, page: pageIndex, loading: false, ended: false };
    }
    const paging = pagingRef.current;
    if (paging.loading || paging.ended) return Promise.resolve(false);
    paging.loading = true;
    setPagingRequestId(requestId);
    const nextPage = paging.page + 1;
    return searchSimRequest(
        {
          isPaged: true,
          pageIndex: nextPage,
          pageSize: 50,
          keyword: keyWord,
          networkIds: networkTypes,
          simTypeIds: simTypes == null ? [] : [simTypes],
          prefixs: prefixTypes,
          productTypeIds: subscriptionTypes,
          avoidNums: avoidNumberTypes,
          avoidSixNum: isAvoidSixDigit,
          sortBy: sortType,
          priceFrom: price.min,
          priceTo: price.max,
          userId: userInfos?.id ?? null,
        },
        {
          timeout: 15000,
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        },
      )
      .then((response) => {
        if (requestId !== searchRequestIdRef.current) return false;
        if (!Array.isArray(response.data)) throw new Error("Invalid search page");
        processPagingAsyncTask(response.data);
        paging.page = nextPage;
        SetPageIndexState(nextPage);
        if (response.data.length === 0) {
          paging.ended = true;
          setEndedRequestId(requestId);
        }
        return true;
      })
      .catch((error) => {
        if (requestId !== searchRequestIdRef.current) return false;
        const message = "Không tải được trang tiếp theo. Vui lòng thử lại.";
        showAppMessage(message);
        return false;
      })
      .finally(() => {
        paging.loading = false;
        if (requestId === searchRequestIdRef.current) setPagingRequestId(null);
      });
  };

  //
  const DeleteAllFilter = () => {
    SetDeleteAllFilter(true);
  };

  //
  const SetKeyWord = (keyword) => {
    SetKeyWordState(keyword);
  };

  // Chỉ xóa state, không gửi request. Dùng trước khi bắt đầu
  // một luồng tìm kiếm mới từ Home hoặc danh mục SIM.
  const ClearSearchFilters = () => {
    searchRequestIdRef.current += 1;
    setSearchError(null);
    lastSearchRef.current = null;
    SetKeyWordState("");
    SetNetWorksState([]);
    SetPriceState({ min: 0, max: 0 });
    SetSimTypeState(null);
    SetSubscriptionState([]);
    SetAvoidNumberState([]);
    SetPrefixState([]);
    SetAvoidSixDigitState(true);
    SetSortByState(0);
    SetPageIndexState(1);
    SetSearchResultState(null);
    SetDeleteAllFilter(false);
    SetIsSearchingState(false);
  };

  //
  const search = (keyWorkS, pricesX, netWorkS, simTypeS, options = {}) => {
    lastSearchRef.current = () => search(keyWorkS, pricesX, netWorkS, simTypeS, options);
    if (!(options && options.suppressLoading)) SetLoading(true);
    const requestId = ++searchRequestIdRef.current;
    setSearchError(null);
    SetPageIndexState(1);
    SetSearchResultState(null);
    SetIsSearchingState(true);

    const resetFilters = options && options.resetFilters === true;
    if (keyWorkS == null) {
      keyWorkS = resetFilters ? "" : keyWord;
    }
    if (pricesX == null) {
      pricesX = resetFilters ? { min: 0, max: 0 } : price;
    }
    if (netWorkS == null) {
      netWorkS = resetFilters ? [] : networkTypes;
    }
    const prefixsForSearch = resetFilters ? [] : prefixTypes;
    const subscriptionsForSearch = resetFilters ? [] : subscriptionTypes;
    const avoidNumbersForSearch = resetFilters ? [] : avoidNumberTypes;
    const avoidSixForSearch = resetFilters ? true : isAvoidSixDigit;
    const selectedSimType = simTypeS ?? (resetFilters ? null : simTypes);
    return searchSimRequest(
        {
          isPaged: true,
          pageIndex: 1,
          pageSize: 50,
          keyword: keyWorkS,
          networkIds: netWorkS,
          simTypeIds: selectedSimType == null ? [] : [selectedSimType],
          prefixs: prefixsForSearch,
          productTypeIds: subscriptionsForSearch,
          avoidNums: avoidNumbersForSearch,
          avoidSixNum: avoidSixForSearch,
          sortBy: Config.SEARCH_SIM_SORT_TYPE.NORMAL,
          priceFrom: pricesX.min,
          priceTo: pricesX.max,
          userId: userInfos?.id ?? null,
        },
        {
          timeout: 15000,
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        },
      )
      .then((response) => {
        if (requestId !== searchRequestIdRef.current) return false;
        SetNetWorksState(netWorkS);
        SetPriceState({ min: pricesX.min, max: pricesX.max });
        SetSimTypeState(selectedSimType);
        SetKeyWordState(keyWorkS);
        SetPrefixState(prefixsForSearch);
        SetSubscriptionState(subscriptionsForSearch);
        SetAvoidNumberState(avoidNumbersForSearch);
        SetAvoidSixDigitState(avoidSixForSearch);
        processSearchAsyncTask(response.data);
        SetSortByState(Config.SEARCH_SIM_SORT_TYPE.NORMAL);
        if (!(options && options.suppressLoading)) SetLoading(false);
        requestAnimationFrame(() => {
          if (requestId === searchRequestIdRef.current) {
            SetIsSearchingState(false);
          }
        });
        return true;
      })
      .catch((error) => {
        if (requestId !== searchRequestIdRef.current) return false;
        reportSearchError(error);
        if (!(options && options.suppressLoading)) SetLoading(false);
        requestAnimationFrame(() => {
          if (requestId === searchRequestIdRef.current) {
            SetIsSearchingState(false);
          }
        });
        return false;
      });
  };
  const searchFilter = (
    networkTypesX,
    simTypesX,
    priceMin,
    priceMax,
    subscriptionX,
    avoidNumberX,
    prefixNumberX,
    isAvoidSix,
    sortByX,
  ) => {
    lastSearchRef.current = () => searchFilter(networkTypesX, simTypesX, priceMin, priceMax, subscriptionX, avoidNumberX, prefixNumberX, isAvoidSix, sortByX);
    SetLoading(true);
    const requestId = ++searchRequestIdRef.current;
    setSearchError(null);
    SetPageIndexState(1);
    SetSearchResultState(null);
    SetIsSearchingState(true);
    return searchSimRequest(
        {
          isPaged: true,
          pageIndex: 1,
          pageSize: 50,
          keyword: keyWord,
          networkIds: networkTypesX,
          simTypeIds: simTypesX == null ? [] : [simTypesX],
          prefixs: prefixNumberX,
          productTypeIds: subscriptionX,
          avoidNums: avoidNumberX,
          avoidSixNum: isAvoidSix,
          sortBy: sortByX,
          priceFrom: priceMin,
          priceTo: priceMax,
          userId: userInfos?.id ?? null,
        },
        {
          timeout: 15000,
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        },
      )
      .then((response) => {
        if (requestId !== searchRequestIdRef.current) return false;
        SetNetWorksState(networkTypesX);
        SetPriceState({ min: priceMin, max: priceMax });
        SetSimTypeState(simTypesX);
        SetSubscriptionState(subscriptionX);
        SetAvoidNumberState(avoidNumberX);
        SetPrefixState(prefixNumberX);
        SetAvoidSixDigitState(isAvoidSix);
        SetSortByState(sortByX);
        processSearchAsyncTask(response.data);

        SetLoading(false);
        requestAnimationFrame(() => {
          if (requestId === searchRequestIdRef.current) {
            SetIsSearchingState(false);
          }
        });

        return true;
      })
      .catch((error) => {
        if (requestId !== searchRequestIdRef.current) return false;
        console.error("Error: ", error);
        reportSearchError(error);
        SetLoading(false);
        requestAnimationFrame(() => {
          if (requestId === searchRequestIdRef.current) {
            SetIsSearchingState(false);
          }
        });
        return false;
      });
  };
  //
  const ResetSearchFilter = () => {
    lastSearchRef.current = ResetSearchFilter;
    SetLoading(true);
    const requestId = ++searchRequestIdRef.current;
    setSearchError(null);
    SetPageIndexState(1);
    SetSearchResultState(null);
    SetIsSearchingState(true);
    return searchSimRequest(
        {
          isPaged: true,
          pageIndex: 1,
          pageSize: 50,
          keyword: keyWord,
          networkIds: [],
          simTypeIds: [],
          prefixs: [],
          productTypeIds: [],
          avoidNums: [],
          avoidSixNum: true,
          sortBy: sortType,
          priceFrom: 0,
          priceTo: 0,
          userId: userInfos?.id ?? null,
        },
        {
          timeout: 15000,
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        },
      )
      .then((response) => {
        if (requestId !== searchRequestIdRef.current) return false;
        SetNetWorksState([]);
        SetPriceState({ min: 0, max: 0 });
        SetSimTypeState(null);
        SetSubscriptionState([]);
        SetAvoidNumberState([]);
        SetPrefixState([]);
        SetSortByState(0);
        SetAvoidSixDigitState(true);
        processSearchAsyncTask(response.data);
        SetDeleteAllFilter(false);
        SetLoading(false);
        requestAnimationFrame(() => {
          if (requestId === searchRequestIdRef.current) {
            SetIsSearchingState(false);
          }
        });

        return true;
      })
      .catch((error) => {
        if (requestId !== searchRequestIdRef.current) return false;
        console.error("Error: ", error);
        reportSearchError(error);
        SetLoading(false);
        requestAnimationFrame(() => {
          if (requestId === searchRequestIdRef.current) {
            SetIsSearchingState(false);
          }
        });
        return false;
      });
  };

  const GetSimOfUserInfo = () => {
    SetLoading(true);
    axios
      .post(Config.BASE_URL + "/api/sim/sim-of-user", userInfos.id, {
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: "Bearer " + userToken,
        },
      })
      .then((response) => {
        SetSimUserState(response.data);
        SetLoading(false);
        return true;
      })
      .catch((error) => {
        console.error("Error: ", error);
        SetSimUserState(null);
        SetLoading(false);
        return false;
      });
  };

  /**
   * @param {string} simNumber
   * @returns {Promise<import("../models/api").OwnerOfSimViewModel[]>}
   */
  const getSimOwnerDetails = async (simNumber) => {
    const response = await axios.post(
      Config.BASE_URL + "/api/sim/search-owner-of-sim",
      { simNumber, userId: userInfos?.id ?? null },
      {
        timeout: 15000,
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: "Bearer " + userToken,
        },
      },
    );
    if (!Array.isArray(response.data)) {
      throw new Error("Unexpected SIM owner response");
    }
    return response.data;
  };

  /**
   * @param {string} agentUserId
   * @param {number} pageIndex
   * @returns {Promise<import("../models/api").SimOnAppModel[]>}
   */
  const getAgentSimList = async (agentUserId, pageIndex = 1) => {
    if (!agentUserId) throw new Error("Agent user ID is required");
    if (!userToken) throw new Error("Vui lòng đăng nhập để xem bảng số.");

    const response = await axios.post(
      Config.BASE_URL + "/api/sim/search-sim-of-agent",
      {
        isPaged: true,
        pageIndex,
        pageSize: 50,
        keyword: "",
        userId: agentUserId,
        simOnAppStatus: 0,
        sortBy: Config.SEARCH_MY_SIM_SORT_TYPE.SELLING,
      },
      {
        timeout: 15000,
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: "Bearer " + userToken,
        },
      },
    );

    if (!Array.isArray(response.data)) {
      throw new Error("Unexpected agent SIM list response");
    }
    return response.data;
  };

  return (
    <SearchContext.Provider
      value={{
        SetSortBy,
        searchFilter,
        search,
        searchPaging,
        ResetSearchFilter,
        ClearSearchFilters,
        DeleteAllFilter,
        SetKeyWord,
        pageIndex,
        searchResult,
        isSearching,
        searchError,
        retrySearch,
        isPaging: pagingRequestId === searchRequestIdRef.current,
        canLoadMore: !isSearching && !!searchResult?.length && endedRequestId !== searchRequestIdRef.current,
        networkTypes,
        subscriptionTypes,
        keyWord,
        prefixTypes,
        avoidNumberTypes,
        isAvoidSixDigit,
        price,
        simTypes,
        sortType,
        isDeleteAllFilter,

        simUserInfo,
        GetSimOfUserInfo,
        getSimOwnerDetails,
        getAgentSimList,
      }}
    >
      {children}
    </SearchContext.Provider>
  );
};

export { SearchContext, SearchProvider };
