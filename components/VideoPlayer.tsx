import React from "react";
import { Image, Linking, Platform, Pressable, View } from "react-native";
import { Play } from "lucide-react-native";
import { T } from "@/components/ui";
import { useTheme } from "@/components/ThemeProvider";
import { F } from "@/lib/theme";

function toEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = u.pathname.slice(1).split("/")[0];
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (host === "youtube.com" || host === "m.youtube.com") {
      if (u.pathname.startsWith("/embed/")) return url;
      if (u.pathname.startsWith("/shorts/")) {
        const id = u.pathname.split("/")[2];
        return id ? `https://www.youtube.com/embed/${id}` : null;
      }
      const id = u.searchParams.get("v");
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (host === "vimeo.com") {
      const id = u.pathname.slice(1).split("/")[0];
      return id && /^\d+$/.test(id) ? `https://player.vimeo.com/video/${id}` : null;
    }
  } catch {
    return null;
  }
  return null;
}

export function VideoPlayer({
  src,
  poster,
  height = 240,
}: {
  src?: string | null;
  poster?: string | null;
  height?: number;
}) {
  const { colors } = useTheme();
  if (!src) {
    return (
      <View
        style={{
          width: "100%",
          height,
          borderRadius: 20,
          backgroundColor: colors.soft,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <T v="small">No video attached</T>
      </View>
    );
  }

  const embedUrl = toEmbedUrl(src);

  if (Platform.OS === "web") {
    if (embedUrl) {
      return (
        <View style={{ width: "100%", height, borderRadius: 20, overflow: "hidden", backgroundColor: "#000000" }}>
          <iframe
            src={embedUrl}
            style={{ width: "100%", height: "100%", border: 0 }}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title="Massage lesson video"
          />
        </View>
      );
    }

    return (
      <View style={{ width: "100%", height, borderRadius: 20, overflow: "hidden", backgroundColor: "#000000" }}>
        <video
          src={src}
          poster={poster ?? undefined}
          controls
          playsInline
          preload="metadata"
          style={{ width: "100%", height: "100%", objectFit: "contain", backgroundColor: "#000000" }}
        />
      </View>
    );
  }

  // Native fallback: crisp poster card that opens the video stream in the device player.
  return (
    <Pressable
      onPress={() => Linking.openURL(src)}
      accessibilityRole="button"
      accessibilityLabel="Play lesson video"
      style={{
        width: "100%",
        height,
        borderRadius: 20,
        overflow: "hidden",
        backgroundColor: "#161616",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {poster ? (
        <Image source={{ uri: poster }} style={{ position: "absolute", width: "100%", height: "100%", opacity: 0.72 }} resizeMode="cover" />
      ) : null}
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: 32,
          backgroundColor: colors.lime,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Play size={28} color={colors.onLime} fill={colors.onLime} />
      </View>
      <T style={{ color: "#FFFFFF", fontFamily: F.medium, fontSize: 13, marginTop: 10 }}>Tap to watch video</T>
    </Pressable>
  );
}
