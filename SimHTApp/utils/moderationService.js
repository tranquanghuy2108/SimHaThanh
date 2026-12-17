import axios from "axios";
import Config from "../constants/Config";
import { formatModerationReport } from "./contentModeration";
import { getOrCreateSupportChannel, sendChannelMessage } from "./sendbirdSupport";

const moderationHeaders = (userToken) => ({
  Accept: "application/json",
  "Content-Type": "application/json",
  ...(userToken ? { Authorization: `Bearer ${userToken}` } : {}),
});

const getApiResult = (response) => {
  const result = response?.data;
  if (result?.code != null && String(result.code) !== "1") {
    throw new Error(result.message || "Không thể thực hiện yêu cầu kiểm duyệt.");
  }
  return result;
};

export const reportPost = async ({ userId, postId, reason, userToken }) => {
  if (userId == null || postId == null) {
    throw new Error("Missing user id or post id for report");
  }

  const response = await axios.post(
    `${Config.BASE_URL}/api/post/report-post`,
    {
      userID: userId,
      postID: postId,
      reason: reason || "Nội dung không phù hợp",
    },
    { headers: moderationHeaders(userToken) },
  );

  return getApiResult(response);
};

export const blockUser = async ({ userId, blockedUserId, userToken }) => {
  if (userId == null || blockedUserId == null) {
    throw new Error("Missing user id for block");
  }

  const response = await axios.post(
    `${Config.BASE_URL}/api/post/block-user`,
    {
      userID: userId,
      blockedUserID: blockedUserId,
    },
    { headers: moderationHeaders(userToken) },
  );

  return getApiResult(response);
};

export const notifyModerationTeam = async ({ sdk, reporterUserId, ...report }) => {
  if (!sdk || reporterUserId == null) {
    throw new Error("Missing Sendbird SDK or reporter user id");
  }

  const supportChannel = await getOrCreateSupportChannel(sdk, reporterUserId);
  await sendChannelMessage(
    supportChannel,
    formatModerationReport({ reporterUserId, ...report }),
  );
};
