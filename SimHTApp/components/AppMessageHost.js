import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { registerAppMessageHandler } from "../utils/showAppMessage";

const AppMessageHost = () => {
  const insets = useSafeAreaInsets();
  const [message, setMessage] = useState(null);
  const timeoutRef = useRef(null);

  useEffect(() => {
    const unregister = registerAppMessageHandler((text, title) => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setMessage({ text, title });
      timeoutRef.current = setTimeout(() => setMessage(null), 2800);
    });

    return () => {
      unregister();
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  if (!message) return null;

  return (
    <View
      pointerEvents="none"
      style={[styles.host, { top: insets.top + 12 }]}
      accessibilityLiveRegion="polite"
    >
      <View style={styles.toast}>
        {message.title !== "Thông báo" ? (
          <Text style={styles.title}>{message.title}</Text>
        ) : null}
        <Text style={styles.text}>{message.text}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  host: {
    position: "absolute",
    left: 20,
    right: 20,
    zIndex: 9999,
    alignItems: "center",
  },
  toast: {
    maxWidth: "100%",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "#262626",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  title: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 2,
  },
  text: {
    color: "#fff",
    fontSize: 14,
    textAlign: "center",
  },
});

export default AppMessageHost;
