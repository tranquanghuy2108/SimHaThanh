import React, { createContext, useState, useContext, useEffect, useRef } from "react";
import { useConnection, useSendbirdChat } from "@sendbird/uikit-react-native";
import { AuthContext } from "./AuthContext";
import { SetLoadingContext } from "./SetLoadingContext";
import Config from "../constants/Config";

const SendBirdContext = createContext();

const getSendbirdUserId = (userInfo) => {
  const username = String(userInfo?.username || "").trim();
  if (
    username.toLocaleLowerCase() ===
    String(Config.SEND_BIRD_SUPPORT_ID).toLocaleLowerCase()
  ) {
    return Config.SEND_BIRD_SUPPORT_ID;
  }
  return userInfo?.id == null ? null : String(userInfo.id);
};

const SendBirdProvider = ({ children }) => {
  const { userToken, userInfos } = useContext(AuthContext);
  const { sdk, currentUser, updateCurrentUserInfo } = useSendbirdChat();
  const { connect, disconnect } = useConnection();
  const { SetLoading } = useContext(SetLoadingContext);
  const [unReadMessageCount, SetUnReadMessageState] = useState(0);
  const connectionGenerationRef = useRef(0);
  const connectedUserIdRef = useRef(null);
  const disconnectStartedRef = useRef(false);
  const authRef = useRef({ userToken, userId: userInfos?.id });
  authRef.current = { userToken, userId: userInfos?.id };

  useEffect(() => {
    if (!userToken) SetUnReadMessageState(0);
  }, [userToken]);

  const UpdateProfileSendBird = async (newName) => {
    if (!userToken || !userInfos?.id) return false;
    try {
      await updateCurrentUserInfo(newName);
      SetLoading(false);
      return true;
    } catch (error) {
      console.error("Sendbird profile update failed:", error);
      return false;
    }
  };

  const ConnectChatReceiver = async () => {
    const backendUserId = userInfos?.id;
    const sendbirdUserId = getSendbirdUserId(userInfos);
    if (!userToken || !backendUserId || !sendbirdUserId) return false;
    if (String(currentUser?.userId) === sendbirdUserId) {
      connectedUserIdRef.current = sendbirdUserId;
      disconnectStartedRef.current = false;
      return true;
    }

    const generation = ++connectionGenerationRef.current;
    try {
      const sendbirdUser = await connect(sendbirdUserId, {
        nickname: userInfos.fullName || undefined,
      });
      if (String(sendbirdUser?.userId) !== sendbirdUserId) {
        await disconnect();
        console.error("Sendbird connected with an unexpected user ID.");
        return false;
      }
      if (
        generation !== connectionGenerationRef.current ||
        authRef.current.userToken !== userToken ||
        String(authRef.current.userId) !== String(backendUserId)
      ) {
        await disconnect();
        return false;
      }
      connectedUserIdRef.current = sendbirdUserId;
      disconnectStartedRef.current = false;
      return true;
    } catch (error) {
      console.error("Sendbird connection failed:", error);
      return false;
    }
  };

  const DisconnectChatReceiver = async () => {
    connectionGenerationRef.current += 1;
    const hadConnection = Boolean(currentUser || connectedUserIdRef.current);
    if (disconnectStartedRef.current) return;
    connectedUserIdRef.current = null;
    SetUnReadMessageState(0);
    if (!hadConnection) return;
    disconnectStartedRef.current = true;
    try {
      await disconnect();
    } catch (error) {
      console.warn("Sendbird disconnect failed:", error);
    }
  };

  const GetUnreadMessageCount = async () => {
    const backendUserId = userInfos?.id;
    const sendbirdUserId = getSendbirdUserId(userInfos);
    if (
      !userToken ||
      !backendUserId ||
      !sendbirdUserId ||
      String(currentUser?.userId) !== sendbirdUserId
    ) {
      SetUnReadMessageState(0);
      return false;
    }

    const requestedToken = userToken;
    const requestedUserId = String(userInfos.id);
    try {
      const unreadCount = await sdk.groupChannel.getTotalUnreadMessageCount();
      if (
        authRef.current.userToken !== requestedToken ||
        String(authRef.current.userId) !== requestedUserId
      ) {
        return false;
      }
      SetUnReadMessageState(unreadCount);
      SetLoading(false);
      return true;
    } catch (error) {
      console.error("Error getting Sendbird unread count:", error);
      SetLoading(false);
      return false;
    }
  };

  return (
    <SendBirdContext.Provider
      value={{
        GetUnreadMessageCount,
        ConnectChatReceiver,
        DisconnectChatReceiver,
        UpdateProfileSendBird,
        unReadMessageCount,
      }}
    >
      {children}
    </SendBirdContext.Provider>
  );
};

export { SendBirdContext, SendBirdProvider };
