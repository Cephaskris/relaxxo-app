import React, { useState } from "react";
import { Image, Pressable, ScrollView, useWindowDimensions, View } from "react-native";
import { router } from "expo-router";
import { useConvexAuth, useQuery } from "convex/react";
import { SafeAreaView } from "react-native-safe-area-context";
import { MapPin, ChevronDown, ChevronsUpDown, LocateFixed, Check } from "lucide-react-native";
import { api } from "@/convex/_generated/api";
import { T, Chip, Row, Btn, CircleBtn, Field, ErrorNote } from "@/components/ui";
import { AreaWheel } from "@/components/AreaWheel";
import { PlaceSearch } from "@/components/PlaceSearch";
import { Sheet } from "@/components/Sheet";
import { useLoc } from "@/components/LocationProvider";
import { useTheme } from "@/components/ThemeProvider";
import { CITIES, CITY_NAMES } from "@/lib/areas";
import { C, F, ICON } from "@/lib/theme";
import { errorMessage } from "@/lib/util";

export default function ClientHome() {
  const { height: winH } = useWindowDimensions();
  const isShort = winH < 740;
  const loc = useLoc();
  const { colors } = useTheme();
  const { isAuthenticated } = useConvexAuth();
  const [mode, setMode] = useState<"therapists" | "stays">("therapists");
  const [stateDropdownOpen, setStateDropdownOpen] = useState(false);
  const [stateFilter, setStateFilter] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wheelAreaH, setWheelAreaH] = useState(260);
  const stateAreas = CITIES[loc.city] ?? CITIES.Lagos;

  const isWholeState = loc.source === "all" || (loc.source === "area" && loc.selectedAreas.length === 0);

  const therapists = useQuery(api.therapists.listNearby, {
    city: loc.city,
    lat: loc.lat,
    lng: loc.lng,
    areas: loc.selectedAreas.length > 0 ? loc.selectedAreas : undefined,
    allAreas: isWholeState,
  });
  const hotels = useQuery(api.hotels.listNearby, {
    city: loc.city,
    lat: loc.lat,
    lng: loc.lng,
    areas: loc.selectedAreas.length > 0 ? loc.selectedAreas : undefined,
    allAreas: isWholeState,
  });

  let cta = "Loading…";
  const data = mode === "therapists" ? therapists : hotels;
  const scopeLabel =
    loc.source === "gps"
      ? "Near you"
      : loc.selectedAreas.length === 0
        ? `All in ${loc.city}`
        : loc.selectedAreas.length === 1
          ? `${loc.selectedAreas[0]}, ${loc.city}`
          : `${loc.selectedAreas.length} cities in ${loc.city}`;

  if (data && !data.open) cta = `Coming soon to ${loc.city}`;
  else if (mode === "therapists" && therapists?.open)
    cta = `${therapists.therapists.length} therapists online · ${scopeLabel}`;
  else if (mode === "stays" && hotels?.open)
    cta = `${hotels.hotels.length} stays with rooms · ${scopeLabel}`;

  function openResults() {
    if (mode === "therapists") router.push("/therapists");
    else router.push("/home/stays");
  }

  async function nearMe() {
    setError(null);
    if (loc.source === "gps") {
      loc.setAllAreas();
      return;
    }
    try {
      await loc.useGPS();
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  const filteredStates = CITY_NAMES.filter((s) =>
    s.toLowerCase().includes(stateFilter.trim().toLowerCase()),
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <View style={{ flex: 1, width: "100%", maxWidth: 560, alignSelf: "center" }}>
        <Row style={{ justifyContent: "space-between", paddingHorizontal: 24, paddingTop: 12 }}>
          <Row gap={10}>
            <Image
              source={require("../../assets/relaxxoo-logo.png")}
              style={{ width: 42, height: 42, borderRadius: 12 }}
            />
            <Pressable
              onPress={() => {
                setStateFilter("");
                setStateDropdownOpen(true);
              }}
              accessibilityRole="button"
              accessibilityLabel="Choose Nigerian State"
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                height: 52,
                paddingHorizontal: 16,
                borderRadius: 26,
                backgroundColor: colors.card,
                borderWidth: 1,
                borderColor: colors.line,
              }}
            >
              <MapPin size={20} strokeWidth={ICON.stroke} color={colors.accent} />
              <T style={{ fontFamily: F.medium, fontSize: 16 }}>{loc.city}</T>
              <ChevronDown size={18} strokeWidth={ICON.stroke} color={colors.ink} />
            </Pressable>
          </Row>
          <Row gap={8}>
            {!isAuthenticated ? (
              <Pressable
                onPress={() => router.push("/auth/sign-in")}
                accessibilityRole="button"
                style={{
                  height: 52,
                  paddingHorizontal: 18,
                  borderRadius: 26,
                  backgroundColor: colors.brand,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <T style={{ color: colors.onBrand, fontSize: 14 }}>Log in</T>
              </Pressable>
            ) : null}
          </Row>
        </Row>

        <T
          v="display"
          style={{
            paddingHorizontal: 24,
            marginTop: isShort ? 10 : 18,
            fontSize: isShort ? 32 : 38,
            lineHeight: isShort ? 36 : 42,
          }}
        >
          Find your calm,{"\n"}close to you
        </T>

        <Row style={{ paddingHorizontal: 24, marginTop: isShort ? 10 : 14, flexWrap: "wrap" }}>
          <Chip
            label="Therapists"
            active={mode === "therapists"}
            onPress={() => setMode("therapists")}
          />
          <Chip
            label="Stays"
            active={mode === "stays"}
            onPress={() => setMode("stays")}
          />
          <Pressable
            onPress={nearMe}
            accessibilityRole="button"
            style={{
              height: 44,
              paddingHorizontal: 16,
              borderRadius: 22,
              backgroundColor: loc.source === "gps" ? colors.lime : colors.card,
              borderWidth: loc.source === "gps" ? 0 : 1,
              borderColor: colors.line,
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
            }}
          >
            <LocateFixed size={18} strokeWidth={ICON.stroke} color={loc.source === "gps" ? colors.onLime : colors.ink} />
            <T style={{ fontSize: 14, fontFamily: loc.source === "gps" ? F.medium : F.regular, color: loc.source === "gps" ? colors.onLime : colors.ink }}>Near me</T>
          </Pressable>
        </Row>
        {error ? (
          <View style={{ paddingHorizontal: 24, marginTop: 8 }}>
            <ErrorNote text={error} />
          </View>
        ) : null}

        {loc.source !== "gps" && loc.source !== "search" ? (
          <Row style={{ paddingHorizontal: 24, marginTop: isShort ? 12 : 18 }} gap={8}>
            <ChevronsUpDown size={16} strokeWidth={ICON.stroke} color={colors.lime} />
            <T v="label" style={{ color: colors.muted }}>
              Scroll to choose a specific area in {loc.city}
            </T>
          </Row>
        ) : null}

        {/* Scroll Dialer for Cities in the Selected State (dynamically sized to available viewport height) */}
        <View
          style={{ flex: 1, minHeight: 0, overflow: "hidden", justifyContent: "center", marginVertical: 8 }}
          onLayout={(e) => {
            const h = Math.floor(e.nativeEvent.layout.height);
            if (h > 0) setWheelAreaH(h);
          }}
        >
          {loc.source === "gps" || loc.source === "search" ? (
            <View style={{ paddingHorizontal: 24, gap: 10 }}>
              <T v="label">Searching around</T>
              <T v="title">{loc.label}</T>
              <Btn label={`Pick a city in ${loc.city} instead`} tone="light" onPress={() => loc.setAllAreas()} />
            </View>
          ) : (
            <AreaWheel
              names={loc.wheelNames}
              selected={loc.wheelIndex}
              onChange={(idx) => loc.setWheelIndex(idx)}
              onSelectActive={openResults}
              height={Math.max(150, Math.min(320, wheelAreaH))}
            />
          )}
        </View>

        <View style={{ paddingHorizontal: 24, paddingTop: 8, paddingBottom: isShort ? 92 : 104 }}>
          <Btn label={cta} arrow disabled={!data?.open} onPress={openResults} />
        </View>
      </View>

      {/* Top-Left Dropdown Sheet for all 36 Nigerian States + Abuja */}
      <Sheet
        visible={stateDropdownOpen}
        onClose={() => setStateDropdownOpen(false)}
        title="Choose your State (36 States + Abuja)"
      >
        <Field
          label="Search state"
          placeholder="Type state name (e.g. Lagos, Abuja, Sokoto, Oyo…)"
          value={stateFilter}
          onChangeText={setStateFilter}
        />
        <ScrollView style={{ maxHeight: 340 }} showsVerticalScrollIndicator>
          <View style={{ gap: 6, paddingVertical: 4 }}>
            {filteredStates.map((stateName) => {
              const active = loc.city === stateName;
              const citiesCount = (CITIES[stateName] ?? []).length;
              return (
                <Pressable
                  key={stateName}
                  onPress={() => {
                    loc.setCity(stateName);
                    setStateDropdownOpen(false);
                  }}
                  accessibilityRole="button"
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingHorizontal: 16,
                    paddingVertical: 14,
                    borderRadius: 18,
                    backgroundColor: active ? C.lime : C.card,
                  }}
                >
                  <View>
                    <T style={{ fontFamily: F.medium, fontSize: 16 }}>{stateName}</T>
                    <T v="small" style={{ color: active ? C.ink : C.muted }}>
                      All in {stateName} · {citiesCount} major cities
                    </T>
                  </View>
                  {active ? <Check size={20} strokeWidth={ICON.stroke} color={C.ink} /> : null}
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      </Sheet>

      <PlaceSearch
        visible={searchOpen}
        onClose={() => setSearchOpen(false)}
        onPick={(p) => {
          loc.setCustom(p.name || p.address, p.lat, p.lng);
          setSearchOpen(false);
        }}
      />
    </SafeAreaView>
  );
}
