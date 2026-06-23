// src/screens/MiniPlayerScreen.js
// Screen 3: Mini player (top) + channel playlist (bottom)
// Receives: streamUrl, title, channelName from navigation params
// Fetches full channels list from Supabase

import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from "react-native";
import { WebView } from "react-native-webview";
import { fetchChannels } from "../api/channelsApi";
import ChannelListItem from "../components/ChannelListItem";
import { colors, fonts, spacing, radius } from "../theme/colors";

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

export default function MiniPlayerScreen({ navigation, route }) {
  const {
    streamUrl: initialStreamUrl,
    title: initialTitle,
    channelName: initialChannelName,
  } = route.params || {};

  // Current playing state
  const [currentStream, setCurrentStream] = useState(initialStreamUrl);
  const [currentTitle, setCurrentTitle]   = useState(initialTitle);
  const [currentChannel, setCurrentChannel] = useState(initialChannelName);
  const [activeId, setActiveId]           = useState(null);

  // Channels list
  const [channels, setChannels]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [playerLoading, setPlayerLoading] = useState(true);

  // ── Load channels ─────────────────────────────────────────
  const load = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      const data = await fetchChannels();
      setChannels(data);
    } catch (e) {
      Alert.alert("خطأ", "تعذّر تحميل القنوات.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // ── Switch channel ────────────────────────────────────────
  const handleChannelSelect = (channel) => {
    setCurrentStream(channel.stream_url);
    setCurrentTitle(channel.name);
    setCurrentChannel(channel.category);
    setActiveId(channel.id);
    setPlayerLoading(true);
  };

  // ── Render channel list item ──────────────────────────────
  const renderChannel = ({ item }) => (
    <ChannelListItem
      channel={item}
      isActive={item.id === activeId}
      onPress={() => handleChannelSelect(item)}
    />
  );

  return (
    <SafeAreaView style={styles.safe}>
      {/* ── Mini Player ── */}
      <View style={styles.miniPlayerWrap}>
        {/* Header row */}
        <View style={styles.miniHeader}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backIcon}>✕</Text>
          </TouchableOpacity>
          <View style={styles.miniInfo}>
            <Text style={styles.miniTitle} numberOfLines={1}>{currentTitle}</Text>
            <Text style={styles.miniChannel}>{currentChannel}</Text>
          </View>
          <View style={styles.livePill}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        </View>

        {/* Player */}
        <View style={styles.playerBox}>
          {playerLoading && (
            <View style={styles.playerLoading}>
              <ActivityIndicator color={colors.primary} />
            </View>
          )}
          <WebView
            key={currentStream} // re-mount on stream change
            source={{ html: buildPlayerHTML(currentStream) }}
            style={styles.webview}
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={false}
            javaScriptEnabled
            domStorageEnabled
            onLoad={() => setPlayerLoading(false)}
            scrollEnabled={false}
          />
        </View>
      </View>

      {/* ── Channels List ── */}
      <View style={styles.listWrap}>
        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>القنوات المتاحة</Text>
          <Text style={styles.listCount}>{channels.length} قناة</Text>
        </View>

        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator color={colors.primary} />
          </View>
        ) : (
          <FlatList
            data={channels}
            keyExtractor={(item) => String(item.id)}
            renderItem={renderChannel}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => load(true)}
                tintColor={colors.primary}
              />
            }
            ListFooterComponent={<View style={{ height: 24 }} />}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  miniPlayerWrap: {
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  miniHeader: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  backBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.secondary,
    justifyContent: "center",
    alignItems: "center",
  },
  backIcon: {
    color: colors.foreground,
    fontSize: 13,
  },
  miniInfo: {
    flex: 1,
    alignItems: "flex-end",
  },
  miniTitle: {
    color: colors.foreground,
    fontFamily: fonts.bold,
    fontSize: 14,
    textAlign: "right",
  },
  miniChannel: {
    color: colors.mutedForeground,
    fontFamily: fonts.regular,
    fontSize: 11,
    textAlign: "right",
  },
  livePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.live,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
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
    fontSize: 10,
  },
  playerBox: {
    aspectRatio: 16 / 9,
    backgroundColor: "#000",
    position: "relative",
  },
  playerLoading: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000",
    zIndex: 10,
  },
  webview: {
    flex: 1,
    backgroundColor: "#000",
  },
  listWrap: {
    flex: 1,
  },
  listHeader: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  listTitle: {
    color: colors.foreground,
    fontFamily: fonts.extraBold,
    fontSize: 16,
    textAlign: "right",
  },
  listCount: {
    color: colors.mutedForeground,
    fontFamily: fonts.regular,
    fontSize: 12,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
