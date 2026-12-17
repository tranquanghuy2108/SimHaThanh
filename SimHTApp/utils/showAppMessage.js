import { Alert, Platform, ToastAndroid } from "react-native";

let appMessageHandler;

export const registerAppMessageHandler = (handler) => {
  appMessageHandler = handler;
  return () => {
    if (appMessageHandler === handler) appMessageHandler = undefined;
  };
};

export const showAppAlert = (title, message, buttons, options) =>
  Alert.alert(title, message, buttons, options);

/**
 * Shows brief, non-blocking feedback. Android uses its native toast and iOS
 * uses the app-level toast host; Alert is the fallback before the host mounts.
 */
export const showAppMessage = (message, options = {}) => {
  const text = typeof message === "string" ? message : String(message ?? "");
  if (!text.trim()) return;

  const { title = "Thông báo", duration = "short" } = options;
  if (Platform.OS === "android") {
    ToastAndroid.showWithGravity(
      text,
      duration === "long" ? ToastAndroid.LONG : ToastAndroid.SHORT,
      ToastAndroid.BOTTOM,
    );
    return;
  }

  if (appMessageHandler) {
    appMessageHandler(text, title);
  } else {
    showAppAlert(title, text);
  }
};
