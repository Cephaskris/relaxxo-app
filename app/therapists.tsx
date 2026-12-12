import React, { useRef, useState } from "react";
import { Image, Linking, PanResponder, Pressable, ScrollView, useWindowDimensions, View } from "react-native";
import { router } from "expo-router";
import { useQuery } from "convex/react";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChevronLeft, ChevronRight, Map as MapIcon, SlidersHorizontal, Star, BadgeCheck } from "lucide-react-native";
import { api } from "@/convex/_generated/api";
import { T, Row, BackBtn, CircleBtn, Btn, Chip, Pill, Placeholder, Loading } from "@/components/ui";
import { useLoc } from "@/components/LocationProvider";
import { AreaDropdown } from "@/components/AreaDropdown";
import { CITIES } from "@/lib/areas";
import { C, F, ICON } from "@/lib/theme";
import { naira, minutesLabel } from "@/lib/util";

type Gender = "female" | "male" | undefined;
type Work = "home" | "studio" | undefined;

export default function TherapistsInArea() {
  const { height: winH } = useWindowDimensions();
  const isShort = winH < 780;
  const isCompact = winH < 680;
  const [deckH, setDeckH] = useState(320);
  const loc = useLoc();
  const settings = useQuery(api.settings.publicSettings);
  const [showFilters, setShowFilters] = useState(false);
  const [category, setCategory] = useState<string | undefined>();
  const [gender, setGender] = useState<Gender>();
  const [workType, setWorkType] = useState<Work>();
  const [maxPrice, setMaxPrice] = useState<number | undefined>();
  const [i, setI] = useState(0);

  const stateAreas = CITIES[loc.city] ?? CITIES.Lagos;
  const isWholeState = loc.source === "all" || (loc.source === "area" && loc.selectedAreas.length === 0);

  const res = useQuery(api.therapists.listNearby, {
    city: loc.city,
    lat: loc.lat,
    lng: loc.lng,
    areas: loc.selectedAreas.length > 0 ? loc.selectedAreas : undefined,
    allAreas: isWholeState,
    category,
    gender,
    workType,
    maxPrice,
  });
  const list = res?.open ? res.therapists : [];
  const t = list[Math.min(i, Math.max(0, list.length - 1))];

  const next = () => setI((x) => (list.length ? (x + 1) % list.length : 0));
  const prev = () => setI((x) => (list.length ? (x - 1 + list.length) % list.length : 0));
  const swipe = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 14 && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderRelease: (_, g) => {
        if (g.dx < -50) nextRef.current();
        else if (g.dx > 50) prevRef.current();
      },
    }),
  ).current;
  const nextRef = useRef(next);
  const prevRef = useRef(prev);
  nextRef.current = next;
  prevRef.current = prev;

  const headerTitle =
    loc.selectedAreas.length === 0
      ? loc.city
      : loc.selectedAreas.length === 1
        ? loc.selectedAreas[0]
        : `${loc.selectedAreas.length} cities in ${loc.city}`;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={["top", "bottom"]}>
      <View style={{ flex: 1, width: "100%", maxWidth: 560, alignSelf: "center" }}>
        <Row style={{ justifyContent: "space-between", paddingHorizontal: 20, paddingTop: isShort ? 6 : 12 }}>
          <BackBtn />
          <T v="label" style={{ fontSize: 14 }}>Online now · {loc.city} State</T>
          <CircleBtn
            size={isShort ? 44 : 52}
            label="Filters"
            tone={showFilters ? "lime" : "light"}
            onPress={() => setShowFilters((s) => !s)}
            icon={<SlidersHorizontal size={isShort ? 20 : ICON.size} strokeWidth={ICON.stroke} color={C.ink} />}
          />
        </Row>

        <T
          style={{
            fontFamily: F.regular,
            fontSize: isCompact ? 30 : isShort ? 36 : 44,
            lineHeight: isCompact ? 34 : isShort ? 40 : 48,
            letterSpacing: -1.2,
            textAlign: "center",
            marginTop: isShort ? 2 : 8,
            paddingHorizontal: 16,
          }}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {headerTitle}
        </T>
        <T v="small" style={{ textAlign: "center", marginTop: 2 }}>
          {res === undefined ? "Loading…" : res.open ? `${list.length} verified therapists available` : "Coming soon"}
        </T>

        {/* Location dropdown for this State */}
        <View style={{ marginTop: isShort ? 8 : 12, paddingHorizontal: 20 }}>
          <AreaDropdown
            city={loc.city}
            selectedAreas={loc.selectedAreas}
            isWholeCity={loc.selectedAreas.length === 0 && loc.source !== "gps"}
            onApply={(next) => {
              loc.setSelectedAreas(next);
              setI(0);
            }}
            label={`Select a location in ${loc.city}`}
          />
        </View>

        {showFilters ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 24, paddingTop: 10 }}>
            <Chip label="Female" active={gender === "female"} onPress={() => setGender(gender === "female" ? undefined : "female")} />
            <Chip label="Male" active={gender === "male"} onPress={() => setGender(gender === "male" ? undefined : "male")} />
            <Chip label="Home visit" active={workType === "home"} onPress={() => setWorkType(workType === "home" ? undefined : "home")} />
            <Chip label="Studio" active={workType === "studio"} onPress={() => setWorkType(workType === "studio" ? undefined : "studio")} />
            {[15000, 25000, 40000].map((p) => (
              <Chip key={p} label={`Under ${naira(p)}`} active={maxPrice === p} onPress={() => setMaxPrice(maxPrice === p ? undefined : p)} />
            ))}
            {(settings?.categories ?? []).map((c) => (
              <Chip key={c} label={c} active={category === c} onPress={() => setCategory(category === c ? undefined : c)} />
            ))}
          </ScrollView>
        ) : null}

        <View
          style={{ flex: 1, minHeight: 0, justifyContent: "center", paddingHorizontal: 20, paddingTop: 22, paddingBottom: 8, overflow: "hidden" }}
          onLayout={(e) => {
            const h = Math.floor(e.nativeEvent.layout.height);
            if (h > 0) setDeckH(h);
          }}
        >
          {res === undefined ? (
            <Loading />
          ) : !res.open ? (
            <View style={{ alignItems: "center", gap: 12 }}>
              <T v="h2" style={{ textAlign: "center" }}>We're onboarding verified therapists in {loc.city}.</T>
              <Btn label="Are you a therapist? Join" tone="dark" onPress={() => router.push("/auth/sign-in?as=therapist")} />
            </View>
          ) : !t ? (
            <View style={{ alignItems: "center", gap: 12 }}>
              <T v="h2" style={{ textAlign: "center" }}>No one online here right now</T>
              <T v="label" style={{ textAlign: "center" }}>
                {loc.selectedAreas.length > 0
                  ? `Tap "Whole of ${loc.city}" above to view everyone across ${loc.city}.`
                  : "Try another state, clear filters, or check back soon."}
              </T>
            </View>
          ) : (
            <View {...swipe.panHandlers}>
              <View style={{ position: "absolute", left: 36, right: 32, top: -16, height: 60, borderRadius: 24, backgroundColor: C.line, transform: [{ rotate: "2deg" }] }} />
              <View style={{ position: "absolute", left: 20, right: 18, top: -8, height: 60, borderRadius: 24, backgroundColor: C.soft, transform: [{ rotate: "-1deg" }] }} />
              <Pressable
                onPress={() => router.push(`/therapist/${t._id}`)}
                accessibilityRole="button"
                accessibilityLabel={`Open ${t.displayName}`}
                style={{
                  backgroundColor: C.card,
                  borderRadius: 26,
                  padding: 4,
                  borderWidth: 1,
                  borderColor: C.line,
                  shadowColor: "#000000",
                  shadowOpacity: 0.14,
                  shadowRadius: 20,
                  shadowOffset: { width: 0, height: 8 },
                  elevation: 4,
                }}
              >
                <View style={{ height: Math.max(135, Math.min(245, deckH - 158)), borderRadius: 22, overflow: "hidden" }}>
                  {t.photo ? (
                    <Image source={{ uri: t.photo }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
                  ) : (
                    <Placeholder seed={i} style={{ flex: 1 }} label="Therapist photo" />
                  )}
                  <Row style={{ position: "absolute", left: 12, top: 12 }} gap={6}>
                    {t.rating ? <Pill tone="dark" label={String(t.rating)} icon={<Star size={14} fill="#F5C443" color="#F5C443" />} /> : null}
                    <Pill tone="dark" label="Verified" icon={<BadgeCheck size={14} strokeWidth={ICON.stroke} color={C.lime} />} />
                  </Row>
                  <View style={{ position: "absolute", right: 12, top: 12 }}>
                    <Pill tone="lime" label={`Online · ${minutesLabel(t.minutesLeft)}`} />
                  </View>
                </View>
                <View style={{ padding: 16, gap: 6 }}>
                  <Row style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                    <View style={{ flex: 1 }}>
                      <T v="h2">{t.displayName}</T>
                      <T v="small" style={{ fontSize: 13 }} numberOfLines={2}>
                        ~{t.distanceKm} km · {t.area} · {t.workType === "both" ? "Home visit + studio" : t.workType === "home" ? "Home visit" : "Studio"}
                      </T>
                    </View>
                    <View style={{ height: 40, paddingHorizontal: 14, borderRadius: 20, backgroundColor: C.soft, justifyContent: "center" }}>
                      <T style={{ fontFamily: F.medium }}>from {naira(t.fromPrice)}</T>
                    </View>
                  </Row>
                  <Row style={{ justifyContent: "space-between", alignItems: "center", marginTop: 4 }} gap={10}>
                    <T v="label" style={{ flex: 1 }} numberOfLines={2}>{t.serviceNames.join(" · ")}</T>
                    <Pressable
                      onPress={() => router.push(`/therapist/${t._id}`)}
                      accessibilityRole="button"
                      accessibilityLabel={`View ${t.displayName}`}
                      style={{
                        height: 38,
                        paddingHorizontal: 18,
                        borderRadius: 19,
                        backgroundColor: C.lime,
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 4,
                      }}
                    >
                      <T style={{ fontFamily: F.medium, fontSize: 14, color: C.onLime }}>View</T>
                      <ChevronRight size={16} strokeWidth={ICON.stroke} color={C.onLime} />
                    </Pressable>
                  </Row>
                </View>
              </Pressable>
            </View>
          )}
        </View>

        {t ? (
          <Row style={{ justifyContent: "space-between", paddingHorizontal: 20, marginBottom: isShort ? 6 : 10 }}>
            <CircleBtn size={isShort ? 44 : 52} label="Previous therapist" onPress={prev} icon={<ChevronLeft size={isShort ? 20 : ICON.size} strokeWidth={ICON.stroke} color={C.ink} />} />
            <T v="small">Swipe · {Math.min(i, list.length - 1) + 1} of {list.length}</T>
            <CircleBtn size={isShort ? 44 : 52} label="Next therapist" onPress={next} icon={<ChevronRight size={isShort ? 20 : ICON.size} strokeWidth={ICON.stroke} color={C.ink} />} />
          </Row>
        ) : null}

        {t ? (
          <View style={{ marginHorizontal: 16, marginBottom: isShort ? 8 : 12, height: isShort ? 68 : 76, borderRadius: 38, backgroundColor: C.nav, borderWidth: 1, borderColor: C.line, flexDirection: "row", alignItems: "center", paddingHorizontal: 8, gap: 8 }}>
            <Btn label="View therapist" arrow style={{ flex: 1, height: isShort ? 54 : 60 }} onPress={() => router.push(`/therapist/${t._id}`)} />
            <CircleBtn
              size={isShort ? 54 : 60}
              label={`Directions to ${t.displayName}'s area`}
              onPress={() =>
                Linking.openURL(
                  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${t.area}, ${loc.city}, Nigeria`)}`,
                )
              }
              icon={<MapIcon size={26} strokeWidth={ICON.stroke} color={C.ink} />}
            />
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}
