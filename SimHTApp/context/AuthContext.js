import React, { createContext, useEffect, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import Config from "../constants/Config";
import { showAppMessage } from "../utils/showAppMessage";
export const AuthContext = createContext();

export const isEmptyAuthValue = (value) => {
  if (value == null) return true;
  if (typeof value === "string") return value.trim().length === 0;
  if (typeof value === "object") return Object.keys(value).length === 0;
  return false;
};

const showMessage = (message, long = false) =>
  showAppMessage(message, { duration: long ? "long" : "short" });

export const AuthProvider = ({ children }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [userInfos, setUserInfos] = useState(/** @type {import("../models/api").UserInfoAPIModels | null} */ (null));
  const [userToken, setUserToken] = useState(null);
  const [isRegisterSuccess, SetRegisterState] = useState(false);
  const [userInfoData, SetUserInfoDataState] = useState(/** @type {import("../models/api").UserInfoAPIModels | null} */ (null));
  const [spContact, SetSupportContactState] = useState(/** @type {import("../models/api").SPContactViewModel[]} */ ([]));
  const [configData, SetConfigState] = useState(/** @type {import("../models/api").AppSysConfigModel | null} */ (null));
  const [bankInfo, SetBankInfoState] = useState(/** @type {import("../models/api").BankModels | null} */ (null));
  const userTokenRef = useRef(userToken);
  const userInfosRef = useRef(userInfos);
  const refreshPromiseRef = useRef(null);
  const expiredSessionHandledRef = useRef(false);
  userTokenRef.current = userToken;
  userInfosRef.current = userInfos;
  const isAuthenticated =
    !isEmptyAuthValue(userInfos) && !isEmptyAuthValue(userToken);

  useEffect(() => {
    const interceptorId = axios.interceptors.response.use(
      (response) => response,
      async (error) => {
        const request = error.config;
        const requestUrl = String(request?.url || "");
        const authorization =
          request?.headers?.get?.("Authorization") ||
          request?.headers?.Authorization ||
          request?.headers?.authorization;
        const isAuthEndpoint =
          requestUrl.includes("/api/account/authenticate") ||
          requestUrl.includes("/api/account/refresh");

        if (
          error.response?.status !== 401 ||
          !request ||
          request._retriedAfterRefresh ||
          isAuthEndpoint ||
          !String(authorization || "").startsWith("Bearer ")
        ) {
          return Promise.reject(error);
        }

        const currentToken = userTokenRef.current;
        const currentUser = userInfosRef.current;
        if (isEmptyAuthValue(currentToken) || isEmptyAuthValue(currentUser?.refreshToken)) {
          return Promise.reject(error);
        }

        const failedToken = String(authorization).slice("Bearer ".length);
        if (currentToken !== failedToken) {
          request.headers = request.headers || {};
          if (typeof request.headers.set === "function") {
            request.headers.set("Authorization", `Bearer ${currentToken}`);
          } else {
            request.headers.Authorization = `Bearer ${currentToken}`;
          }
          return axios(request);
        }

        request._retriedAfterRefresh = true;

        try {
          if (!refreshPromiseRef.current) {
            refreshPromiseRef.current = (async () => {
              const currentUser = userInfosRef.current;
              const refreshToken = currentUser?.refreshToken;
              if (isEmptyAuthValue(refreshToken)) {
                throw new Error("Missing refresh token");
              }

              const refreshResponse = await axios.post(
                Config.BASE_URL + "/api/account/refresh",
                { refreshToken },
                {
                  headers: {
                    Accept: "application/json",
                    "Content-Type": "application/json",
                  },
                },
              );
              const envelope = refreshResponse.data;
              if (envelope?.code != null && String(envelope.code) !== "1") {
                throw new Error(envelope.message || "Token refresh failed");
              }

              const refreshedUser = envelope?.data || envelope;
              const nextToken =
                refreshedUser?.token ||
                refreshedUser?.accessToken ||
                refreshedUser?.access_token;
              if (isEmptyAuthValue(nextToken)) {
                throw new Error("Refresh response did not contain an access token");
              }

              const nextUser = {
                ...currentUser,
                ...refreshedUser,
                token: nextToken,
                refreshToken:
                  refreshedUser?.refreshToken ||
                  refreshedUser?.refresh_token ||
                  refreshToken,
              };
              if (
                userTokenRef.current !== currentToken ||
                userInfosRef.current?.id !== currentUser?.id
              ) {
                throw new Error("Session changed while refreshing token");
              }
              await AsyncStorage.multiSet([
                ["UserToken", JSON.stringify(nextToken)],
                ["UserInfo", JSON.stringify(nextUser)],
              ]);
              userTokenRef.current = nextToken;
              userInfosRef.current = nextUser;
              setUserToken(nextToken);
              setUserInfos(nextUser);
              expiredSessionHandledRef.current = false;
              return nextToken;
            })().finally(() => {
              refreshPromiseRef.current = null;
            });
          }

          const refreshedToken = await refreshPromiseRef.current;
          request.headers = request.headers || {};
          if (typeof request.headers.set === "function") {
            request.headers.set("Authorization", `Bearer ${refreshedToken}`);
          } else {
            request.headers.Authorization = `Bearer ${refreshedToken}`;
          }
          return axios(request);
        } catch (refreshError) {
          if (userTokenRef.current !== failedToken || !userInfosRef.current) {
            return Promise.reject(error);
          }
          if (!expiredSessionHandledRef.current) {
            expiredSessionHandledRef.current = true;
            userTokenRef.current = null;
            userInfosRef.current = null;
            setUserToken(null);
            setUserInfos(null);
            SetUserInfoDataState(null);
            AsyncStorage.multiRemove(["UserToken", "UserInfo"]).catch(() => undefined);
            showMessage("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
          }
          return Promise.reject(error);
        }
      },
    );

    return () => axios.interceptors.response.eject(interceptorId);
  }, []);

  const SetUserInfoByStorage = (userInfo) => {
    userInfosRef.current = userInfo;
    setUserInfos(userInfo);
  };
  const SetUserTokenByStorage = (userToken) => {
    userTokenRef.current = userToken;
    setUserToken(userToken);
  };
  const login = async (phoneNumber, password, rememberMe) => {
    setIsLoading(true);
    try {
      const { data: response } = await axios.post(
        Config.BASE_URL + "/api/account/authenticate",
        { username: phoneNumber, password, rememberMe },
        { headers: { Accept: "*/*", "Content-Type": "application/json" } },
      );
      const authenticatedUserInfo = response?.data;
      const userInfo = authenticatedUserInfo
        ? {
            ...authenticatedUserInfo,
            username: authenticatedUserInfo.username || phoneNumber,
          }
        : authenticatedUserInfo;
      if (String(response?.code) !== "1" || isEmptyAuthValue(userInfo?.token)) {
        return {
          success: false,
          message:
            typeof response?.message === "string" && response.message.trim()
              ? response.message
              : "Số điện thoại hoặc mật khẩu không đúng. Vui lòng thử lại.",
        };
      }
      await AsyncStorage.multiSet([
        ["UserToken", JSON.stringify(userInfo.token)],
        ["UserInfo", JSON.stringify(userInfo)],
      ]);
      expiredSessionHandledRef.current = false;
      userTokenRef.current = userInfo.token;
      userInfosRef.current = userInfo;
      setUserToken(userInfo.token);
      setUserInfos(userInfo);
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message;
      return {
        success: false,
        message:
          typeof message === "string" && message.trim()
            ? message
            : "Không thể đăng nhập. Vui lòng kiểm tra kết nối mạng và thử lại.",
      };
    } finally {
      setIsLoading(false);
    }
  };
  const logout = async () => {
    setIsLoading(false);
    userInfosRef.current = null;
    userTokenRef.current = null;
    expiredSessionHandledRef.current = false;
    setUserInfos(null);
    setUserToken(null);
    SetUserInfoDataState(null);
    SetSupportContactState([]);
    SetBankInfoState(null);
    SetRegisterState(false);
    try {
      const keys = await AsyncStorage.getAllKeys();
      const keysToRemove = keys.filter(
        (key) =>
          key !== "CommunityTermsVersion" &&
          key !== "CommunityTermsPromptSeen",
      );
      if (keysToRemove.length) await AsyncStorage.multiRemove(keysToRemove);
    } catch (error) {
      await AsyncStorage.multiRemove(["UserInfo", "UserToken"]).catch(
        () => undefined,
      );
    }
    return true;
  };

  const register = async (phoneNumber, fullName, password, rePassword) => {
    setIsLoading(true);
    SetRegisterState(false);
    try {
      const response = await axios.post(Config.BASE_URL + "/api/account/register", {
        username: phoneNumber,
        fullName,
        password,
        rePassword,
        groupId: 0,
        isStaff: false,
      });
      const data = response.data;
      // Some responses use the API's code envelope; others only use HTTP status.
      const success = data?.code == null || String(data.code) === "1";
      SetRegisterState(success);
      return {
        success,
        message:
          typeof data?.message === "string" && data.message.trim()
            ? data.message
            : success
              ? "Tài khoản của bạn đã được tạo. Vui lòng đăng nhập để tiếp tục."
              : "Không thể đăng ký tài khoản. Vui lòng kiểm tra thông tin và thử lại.",
      };
    } catch (error) {
      const message = error.response?.data?.message;
      return {
        success: false,
        message:
          typeof message === "string" && message.trim()
            ? message
            : "Không thể đăng ký tài khoản. Vui lòng kiểm tra kết nối mạng và thử lại.",
      };
    } finally {
      setIsLoading(false);
    }
  };

  const DeleteAccount = async () => {
    if (!userInfos?.id || !userToken) {
      return {
        success: false,
        message: "Vui lòng đăng nhập lại trước khi xóa tài khoản.",
      };
    }

    try {
      const response = await axios.post(
        Config.BASE_URL + "/api/account/delete-account",
        userInfos.id,
        {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: "Bearer " + userToken,
          },
        },
      );

      const result = response.data;
      if (result?.code != null && String(result.code) !== "1") {
        return {
          success: false,
          message:
            result.message || "Không thể xóa tài khoản. Vui lòng thử lại.",
        };
      }

      return {
        success: true,
        message: result?.message || "Tài khoản của bạn đã được xóa thành công.",
      };
    } catch (error) {
      const responseMessage = error.response?.data?.message;
      return {
        success: false,
        message:
          typeof responseMessage === "string" && responseMessage.trim()
            ? responseMessage
            : error.response
              ? "Không thể xóa tài khoản. Vui lòng thử lại sau."
              : "Không thể kết nối đến máy chủ. Kiểm tra mạng và thử lại.",
      };
    }
  };

  const changePassword = async (password, newPassword, reNewPassword) => {
    setIsLoading(true);

    try {
      const response = await axios.post(
        Config.BASE_URL + "/api/account/change-password",
        {
          id: userInfos.id,
          current_user_pass: password,
          new_user_pass: newPassword,
          confirm_user_pass: reNewPassword,
        },
        {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: "Bearer " + userToken,
          },
        },
      );

      showAppMessage("Đổi mật khẩu thành công!", { duration: "long" });
      setIsLoading(false);
      return true;
    } catch (error) {
      setIsLoading(false);
      showAppMessage(`Đổi mật khẩu thất bại. ${error.response?.data?.message || "Vui lòng thử lại."}`);
      return false;
    }
  };
  //
  const GetUserInfo = () => {
    axios
      .post(Config.BASE_URL + "/api/account/get-userinfo", userInfos.id, {
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: "Bearer " + userToken,
        },
      })
      .then((response) => {
        SetUserInfoDataState(response.data);
        setIsLoading(false);
        return true;
      })
      .catch((error) => {
        SetUserInfoDataState(null);
        setIsLoading(false);
        return false;
      });
  };
  //
  const updateUserInfo = async (
    fullName,
    email,
    website,
    address,
    avatar,
    remark,
  ) => {
    if (avatar == null) {
      avatar = userInfos.avatar;
    }
    setIsLoading(true);

    try {
      const response = await axios.post(
        Config.BASE_URL + "/api/account/update-info",
        {
          id: userInfos.id,
          fullName: fullName,
          email: email,
          username: userInfos.username,
          phoneNumber: userInfos.username,
          address: address,
          avatar: avatar,
          website: website,
          remark: remark,
          groupId: 0,
          agentGroupId: 0,
          discountForSimSellersId: 0,
          isActive: true,
          isCollaborator: true,
          isAgent: true,
          isStaff: false,
        },
        {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: "Bearer " + userToken,
          },
        },
      );
      showMessage("Cập nhật thành công!", true);
      const uInfo = response.data?.data || response.data;

      setUserInfos(uInfo);
      userInfosRef.current = uInfo;
      await AsyncStorage.setItem("UserInfo", JSON.stringify(uInfo));
      setIsLoading(false);
      return true;
    } catch (error) {
      setIsLoading(false);
      const message = error.response?.data?.message || error.message || "Vui lòng thử lại.";
      showMessage(`Cập nhật thất bại. ${message}`, true);
      return false;
    }
  };

  //

  const GetBankInfo = () => {
    setIsLoading(true);
    axios
      .post(
        Config.BASE_URL + "/api/account/get-bankInfo",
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
        SetBankInfoState(response.data);
        setIsLoading(false);
      })
      .catch((error) => {
        SetBankInfoState(null);
        setIsLoading(false);
      });
  };
  //
  const GetConfigData = () => {
    axios
      .post(
        Config.BASE_URL + "/api/account/get-config",
        {},
        {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        },
      )
      .then((response) => {
        SetConfigState(response.data);
      })
      .catch((error) => {
        SetConfigState(null);
      });
  };

  useEffect(() => {
    GetConfigData();
  }, []);

  //
  const SetRegister = (active) => {
    SetRegisterState(active);
  };
  const GetSupportContact = () => {
    setIsLoading(true);
    axios
      .post(Config.BASE_URL + "/api/account/get-spcontact", userInfos.id, {
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: "Bearer " + userToken,
        },
      })
      .then((response) => {
        SetSupportContactState(response.data);
        setIsLoading(true);
        return true;
      })
      .catch((error) => {
        SetSupportContactState([]);
        setIsLoading(false);
        return false;
      });
  };

  return (
    <AuthContext.Provider
      value={{
        login,
        logout,
        register,
        changePassword,
        updateUserInfo,
        SetUserInfoByStorage,
        SetUserTokenByStorage,
        DeleteAccount,
        SetRegister,
        GetUserInfo,
        userToken,
        isAuthenticated,
        isLoading,
        userInfos,
        isRegisterSuccess,
        userInfoData,

        GetSupportContact,
        spContact,
        GetConfigData,
        configData,
        GetBankInfo,
        bankInfo,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
