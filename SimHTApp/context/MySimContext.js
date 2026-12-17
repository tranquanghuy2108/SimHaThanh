
import React, { createContext, useState, useContext, useEffect, useRef } from "react";
import axios from "axios";
import Config from "../constants/Config";
import { AuthContext } from "./AuthContext";
import { SetLoadingContext } from "./SetLoadingContext";
import { showAppMessage } from "../utils/showAppMessage";
const MySimContext = createContext();

const MySimProvider = ({ children }) => {

    const { userToken, userInfos } = useContext(AuthContext)
    const { SetLoading } = useContext(SetLoadingContext);
    const [keyWord, SetKeyWordState] = useState('');
    const [sortType, SetSortByState] = useState(0);
    const [pageIndex, SetPageIndexState] = useState(1);
    const [searchResult, SetSearchResultState] = useState(/** @type {import("../models/api").SimOnAppModel[] | null} */ (null));

    const [subscriptionTypes, SetSubscriptionState] = useState([]);

    //
    const [isDeleteAllFilter, SetDeleteAllFilter] = useState(false);


    const [updatedSubscriptionArray, SetUpdateSubscriptionArrayState] = useState([]);

    const [updateSortBy, setUpdateSortByState] = useState(sortType);

    const [resetFrameState, SetResetFrameState] = useState(false);
    const searchRequestIdRef = useRef(0);
    const pagingRequestRef = useRef(false);
    const currentUserIdRef = useRef(userInfos?.id);
    currentUserIdRef.current = userInfos?.id;

    useEffect(() => {
        searchRequestIdRef.current += 1;
        pagingRequestRef.current = false;
        SetSearchResultState(null);
        SetPageIndexState(1);
        if (!userToken || !userInfos?.id) {
            SetKeyWordState("");
            SetSortByState(0);
            SetPageIndexState(1);
            SetSubscriptionState([]);
            SetDeleteAllFilter(false);
            SetUpdateSubscriptionArrayState([]);
            SetResetFrameState(false);
        }
        SetLoading(false);
    }, [userInfos?.id, Boolean(userToken)]);

    const isCurrentSearchRequest = (requestId, userId) =>
        requestId === searchRequestIdRef.current &&
        String(currentUserIdRef.current) === String(userId);

    const SetUpdateSubscriptionArray = (subTyp) => {
        SetUpdateSubscriptionArrayState(subTyp);
    }
    const setUpdateSortBy = (_sortType) => {
        setUpdateSortByState(_sortType);
    }
    const SetResetFrame = (status) => {
        SetResetFrameState(status);
    }

    async function processSearchAsyncTask(responseArray) {
        try {
            const newSearchResult = [];


            if (responseArray != null) {
                responseArray.map(item => {
                    newSearchResult.push(item);
                })
            }


            SetSearchResultState(newSearchResult);

        } catch (error) {
            // Xử lý lỗi nếu có
            console.error('Error:', error);
        }
    }
    async function processPagingAsyncTask(responseArray) {
        if (!Array.isArray(responseArray)) return;
        SetSearchResultState((current) =>
            (Array.isArray(current) ? current : []).concat(responseArray),
        );
    }


    const SetSortBy = (_sortBy) => {
        const sortByParse = parseInt(_sortBy);
        SetSortByState(sortByParse);
    }
    //
    const searchPaging = () => {
        const userId = userInfos?.id;
        if (!userId || !userToken || !searchResult?.length || pagingRequestRef.current) return false;
        const requestId = searchRequestIdRef.current;
        pagingRequestRef.current = true;
        SetLoading(true);
        axios.post(Config.BASE_URL + '/api/sim/mysims',
            {
                "pageIndex": pageIndex + 1,
                "pageSize": 50,
                "keyword": keyWord,
                "userId": userId,
                "simOnAppStatus": sortType,
            },
            {
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + userToken
                },
            }).then((response) => {
                if (!isCurrentSearchRequest(requestId, userId)) return false;
                processPagingAsyncTask(response.data);
                SetPageIndexState(pageIndex + 1);
                SetLoading(false);
                return true;
            }).catch((error) => {
                if (!isCurrentSearchRequest(requestId, userId)) return false;
                showAppMessage('Tìm kiếm thất bại!');
                SetLoading(false);
                return false;
            }).finally(() => {
                pagingRequestRef.current = false;
                if (isCurrentSearchRequest(requestId, userId)) SetLoading(false);
            });
    }

    //
    const DeleteAllFilter = () => {
        SetDeleteAllFilter(true);
    }

    //
    const SetKeyWord = (keyword) => {
        SetKeyWordState(keyword);
    }

    const search = (keyWordS) => {
        const userId = userInfos?.id;
        if (!userId || !userToken) return false;
        const requestId = ++searchRequestIdRef.current;
        pagingRequestRef.current = false;
        SetSearchResultState([]);
        SetPageIndexState(1);
        SetLoading(true);

        if (keyWordS == null) {
            keyWordS = keyWord;
        }
        axios.post(Config.BASE_URL + '/api/sim/mysims',
            {
                "pageIndex": 1,
                "pageSize": 50,
                "keyword": keyWordS || "",
                "userId": userId,
                "simOnAppStatus": 0,
            },
            {
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + userToken
                },
            }).then((response) => {
                if (!isCurrentSearchRequest(requestId, userId)) return false;
                SetSortByState(Config.SEARCH_MY_SIM_SORT_TYPE.SELLING);
                SetPageIndexState(1);
                SetKeyWordState(keyWordS);
                processSearchAsyncTask(response.data);
                SetLoading(false);
                return true;
            }).catch((error) => {
                if (!isCurrentSearchRequest(requestId, userId)) return false;
                showAppMessage('Tìm kiếm thất bại!');
                SetLoading(false);
                return false;
            });
    }



    const searchFilter = (sortByX) => {
        const userId = userInfos?.id;
        if (!userId || !userToken) return false;
        const requestId = ++searchRequestIdRef.current;
        pagingRequestRef.current = false;
        SetSearchResultState([]);
        SetPageIndexState(1);
        SetLoading(true);
        axios.post(Config.BASE_URL + '/api/sim/mysims',
            {
                "pageIndex": 1,
                "pageSize": 50,
                "keyword": keyWord,
                "userId": userId,
                "simOnAppStatus": sortByX,
            },
            {
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + userToken
                },
            }).then((response) => {
                if (!isCurrentSearchRequest(requestId, userId)) return false;
                SetSortByState(sortByX);
                SetPageIndexState(1);
                processSearchAsyncTask(response.data);
                SetLoading(false);
                return true;
            }).catch((error) => {
                if (!isCurrentSearchRequest(requestId, userId)) return false;
                showAppMessage('Tìm kiếm thất bại!');
                SetLoading(false);
                return false;
            });
    }
    //  
    const ResetSearchFilter = () => {
        const userId = userInfos?.id;
        if (!userId || !userToken) return false;
        const requestId = ++searchRequestIdRef.current;
        pagingRequestRef.current = false;
        SetSearchResultState([]);
        SetPageIndexState(1);
        SetLoading(true);
        axios.post(Config.BASE_URL + '/api/sim/mysims',
            {
                "pageIndex": 1,
                "pageSize": 50,
                "keyword": keyWord,
                "userId": userId,
                "simOnAppStatus": Config.SEARCH_MY_SIM_SORT_TYPE.SELLING,
            },
            {
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + userToken
                },
            }).then((response) => {
                if (!isCurrentSearchRequest(requestId, userId)) return false;
                SetSortByState(0);
                SetPageIndexState(1);
                processSearchAsyncTask(response.data);
                SetLoading(false);

                return true;
            }).catch((error) => {
                if (!isCurrentSearchRequest(requestId, userId)) return false;
                showAppMessage('Tìm kiếm thất bại!');
                SetLoading(false);
                return false;
            });
    }
    return (
        <MySimContext.Provider value={{
            SetSortBy, searchFilter, search, searchPaging, ResetSearchFilter, DeleteAllFilter, SetKeyWord, SetUpdateSubscriptionArray, setUpdateSortBy, SetResetFrame,
            pageIndex, searchResult, subscriptionTypes, keyWord, updatedSubscriptionArray, updateSortBy, sortType, isDeleteAllFilter, resetFrameState,
        }}>
            {children}
        </MySimContext.Provider>
    );
}

export { MySimContext, MySimProvider }
