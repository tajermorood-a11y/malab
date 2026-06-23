// src/screens/FullPlayerScreen.js
// Screen 2: Full-screen HLS video player via WebView
// Receives: streamUrl, title, channelName, thumbnailUrl from navigation params

import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
} from "react-native";
import { WebView } from "react-native-webview";
import { colors, fonts, spacing } from "../theme/colors";

// HLS Player HTML - uses hls.js for adaptive streaming
const buildPlayerHTML = (streamUrl) => `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { background: #000; display: flex; align-items: center; justify-content: center; height: 100vh; }
    video { width: 100%; height: 100%; object-fit: contain; }
  </style>
</head>
<body>
  <video id="video" controls autoplay playsinline></video>
  <script src="https://cdn.jsdelivr.net/npm/hls.js@latest"></script>
  <script>
    const video = document.getElementById('video');
    const src = "${streamUrl}";
    if (Hls.isSupported()) {
      const hls = new Hls();
      hls.loadSource(src);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => video.play());
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src;
      video.play();
    }
  </script>
</body>
</html>
`;

export default function FullPlayerScreen({ navigation, route }) {
  const { streamUrl, title, channelName } = route.params || {};
  const [loading, setLoading] = useState(true);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* Top bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>✕</Text>
        </TouchableOpacity>
        <View style={styles.topInfo}>
          <Text style={styles.topTitle} numberOfLines={1}>{title}</Text>
          <Text style={styles.topChannel}>{channelName}</Text>
        </View>
        <View style={styles.livePill}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>LIVE</Text>
        </View>
      </View>

      {/* Video Player */}
      <View style={styles.playerContainer}>
        {loading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>جاري تحميل البث...</Text>
          </View>
        )}
        <WebView
          source={{ html: buildPlayerHTML(streamUrl) }}
          style={styles.webview}
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          javaScriptEnabled
          domStorageEnabled
          onLoad={() => setLoading(false)}
          allowsFullscreenVideo
          scrollEnabled={false}
        />
      </View>

      {/* Info bottom */}
      <View style={styles.bottomBar}>
        <Text style={styles.bottomTitle}>{title}</Text>
        <Text style={styles.bottomChannel}>{channelName}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#000",
  },
  topBar: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
    backgroundColor: colors.background,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.secondary,
    justifyContent: "center",
    alignItems: "center",
  },
  backIcon: {
    color: colors.foreground,
    fontSize: 14,
    fontFamily: fonts.bold,
  },
  topInfo: {
    flex: 1,
    alignItems: "flex-end",
  },
  topTitle: {
    color: colors.foreground,
    fontFamily: fonts.bold,
    fontSize: 15,
    textAlign: "right",
  },
  topChannel: {
    color: colors.mutedForeground,
    fontFamily: fonts.regular,
    fontSize: 12,
    textAlign: "right",
  },
  livePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.live,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: 999,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#fff",
  },
  liveText: {
    color: "#fff",
    fontFamily: fonts.bold,
    fontSize: 11,
  },
  playerContainer: {
    aspectRatio: 16 / 9,
    backgroundColor: "#000",
    position: "relative",
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000",
    zIndex: 10,
    gap: spacing.md,
  },
  loadingText: {
    color: colors.mutedForeground,
    fontFamily: fonts.regular,
    fontSize: 13,
  },
  webview: {
    flex: 1,
    backgroundColor: "#000",
  },
  bottomBar: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    backgroundColor: colors.background,
    alignItems: "flex-end",
  },
  bottomTitle: {
    color: colors.foreground,
    fontFamily: fonts.extraBold,
    fontSize: 20,
    textAlign: "right",
  },
  bottomChannel: {
    color: colors.mutedForeground,
    fontFamily: fonts.regular,
    fontSize: 14,
    textAlign: "right",
    marginTop: 4,
  },
});
