import Config from "../constants/Config";

export const getOrCreateSupportChannel = async (sdk, userId) => {
  if (!sdk?.groupChannel || userId == null) {
    throw new Error("Sendbird session is not ready.");
  }

  return sdk.groupChannel.createDistinctChannelIfNotExist({
    invitedUserIds: [String(userId), Config.SEND_BIRD_SUPPORT_ID],
    isDistinct: true,
  });
};

export const sendChannelMessage = (channel, message) =>
  new Promise((resolve, reject) => {
    channel
      .sendUserMessage({ message })
      .onSucceeded(resolve)
      .onFailed((error) => reject(error));
  });
