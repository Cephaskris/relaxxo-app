import React, { useState } from "react";
import { ScrollView, View } from "react-native";
import { useQuery } from "convex/react";
import { GraduationCap } from "lucide-react-native";
import { api } from "@/convex/_generated/api";
import { Card, Chip, Loading, Pill, Row, Screen, T } from "@/components/ui";
import { VideoPlayer } from "@/components/VideoPlayer";
import { useTheme } from "@/components/ThemeProvider";
import { F, ICON } from "@/lib/theme";
import { ago } from "@/lib/util";

const CATEGORIES = [
  "All",
  "Swedish Massage",
  "Deep Tissue",
  "Sports Recovery",
  "Aromatherapy",
  "Thai & Stretch",
  "Hot Stone",
  "Reflexology",
  "Prenatal",
  "Lymphatic Drainage",
  "Fundamentals & Safety",
];

export default function MassageSchool() {
  const { colors } = useTheme();
  const [category, setCategory] = useState<string>("All");
  const lessons = useQuery(api.lessons.listPublic, {
    category: category === "All" ? undefined : category,
  });

  return (
    <Screen>
      <Row gap={8}>
        <GraduationCap size={18} strokeWidth={ICON.stroke} color={colors.lime} />
        <T v="label" style={{ textTransform: "uppercase", letterSpacing: 1 }}>
          Relaxxoo Academy
        </T>
      </Row>
      <T v="display" style={{ marginTop: 4 }}>
        Massage School
      </T>
      <T v="body" style={{ color: colors.muted, marginTop: 6 }}>
        Watch guided video lessons to learn massage techniques, hand placement, and body-care fundamentals.
      </T>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8, paddingVertical: 14 }}
      >
        {CATEGORIES.map((c) => (
          <Chip
            key={c}
            label={c}
            active={category === c}
            onPress={() => setCategory(c)}
          />
        ))}
      </ScrollView>

      {lessons === undefined ? (
        <View style={{ paddingVertical: 48 }}>
          <Loading />
        </View>
      ) : lessons.length === 0 ? (
        <Card style={{ marginTop: 12, gap: 8, alignItems: "center", paddingVertical: 32 }}>
          <View
            style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              backgroundColor: colors.soft,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <GraduationCap size={26} strokeWidth={ICON.stroke} color={colors.lime} />
          </View>
          <T v="h2" style={{ textAlign: "center" }}>
            {category === "All" ? "Lessons coming soon" : `No ${category} lessons yet`}
          </T>
          <T v="small" style={{ textAlign: "center", maxWidth: 320 }}>
            New massage training videos uploaded from the Relaxxoo studio will appear right here.
          </T>
        </Card>
      ) : (
        <View style={{ gap: 18, marginTop: 4 }}>
          {lessons.map((l) => (
            <Card key={l._id} style={{ gap: 12, padding: 16 }}>
              <VideoPlayer src={l.videoSrc} poster={l.thumbnailSrc} height={220} />
              <Row style={{ justifyContent: "space-between", flexWrap: "wrap" }}>
                <Row gap={6} style={{ flexWrap: "wrap" }}>
                  <Pill label={l.category} tone="lime" />
                  <Pill label={l.level} />
                </Row>
                <T v="small">{ago(l._creationTime)} ago</T>
              </Row>
              <T v="h2" style={{ fontFamily: F.semibold }}>{l.title}</T>
              <T v="body" style={{ color: colors.muted }}>{l.description}</T>
            </Card>
          ))}
        </View>
      )}
    </Screen>
  );
}
