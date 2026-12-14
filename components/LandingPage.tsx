import React, { useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { router } from "expo-router";
import { useConvexAuth, useQuery } from "convex/react";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import {
  ArrowUpRight,
  BadgeCheck,
  BedDouble,
  ChevronDown,
  Clock,
  LocateFixed,
  MapPin,
  MessageCircle,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Wallet,
} from "lucide-react-native";
import { api } from "@/convex/_generated/api";
import { Btn, Card, Chip, Row, T } from "@/components/ui";
import { StateDropdown } from "@/components/StateDropdown";
import { AreaDropdown } from "@/components/AreaDropdown";
import { useLoc } from "@/components/LocationProvider";
import { useTheme } from "@/components/ThemeProvider";
import { CITIES } from "@/lib/areas";
import { C, F, ICON, R } from "@/lib/theme";
import { naira } from "@/lib/util";

const HERO_PORTRAIT = require("../assets/welcome-hero.jpg");
const HERO_LANDSCAPE = require("../assets/welcome-landscape.jpg");

const SERVICES = [
  { name: "Swedish Massage", tag: "Gentle full-body relaxation & circulation" },
  { name: "Deep Tissue Massage", tag: "Targeted pressure for muscle tension & knots" },
  { name: "Sports Recovery", tag: "Mobility, flexibility & post-workout relief" },
  { name: "Aromatherapy", tag: "Calming botanical oils & sensory balance" },
  { name: "Thai & Assisted Stretch", tag: "Rhythmic pressure & assisted yoga stretches" },
  { name: "Hot Stone Therapy", tag: "Warm basalt stones to melt deep stiffness" },
  { name: "Reflexology", tag: "Focused foot & hand pressure-point therapy" },
  { name: "Prenatal Massage", tag: "Gentle, supportive maternity body care" },
  { name: "Lymphatic Drainage", tag: "Light rhythmic strokes for detox & recovery" },
];

const FAQS = [
  {
    q: "How are therapists and hotels verified on Relaxxo?",
    a: "Every therapist submits a government-issued ID, a live selfie, and portfolio photos reviewed manually by our team before going live. Hotels submit property details and real room photographs before approval.",
  },
  {
    q: "How do Connection Credits (CC) and unlocks work?",
    a: "Browsing therapists and stays is completely free. To message or call a therapist directly, you use Connection Credits (CC) to unlock a direct connection. CC never expire and stay in your wallet.",
  },
  {
    q: "Can I book a home visit or visit a studio / hotel?",
    a: "Yes. Filter therapists by 'Home visit' or 'Studio', or browse 'Stays' to find vetted hotels in Lagos and Abuja with available short-stay or overnight rooms right now.",
  },
];

export function LandingPage() {
  const { width, height } = useWindowDimensions();
  const { colors } = useTheme();
  const isWide = width >= 860;
  const heroH = Math.max(height, isWide ? 560 : 540);
  const mobileCompact = !isWide && heroH < 720;
  const mobileTight = !isWide && heroH < 630;
  const deskShort = isWide && heroH < 780;
  const deskTight = isWide && heroH < 670;
  const deskHeadlineSize = heroH >= 900 ? 60 : heroH >= 780 ? 50 : heroH >= 670 ? 42 : 34;
  const deskHeadlineLH = Math.round(deskHeadlineSize * 1.08);
  const deskPortraitMaxW = Math.min(460, Math.max(280, Math.round((heroH - 130) * 0.62)));
  const loc = useLoc();
  const { isAuthenticated } = useConvexAuth();
  const me = useQuery(api.users.me, isAuthenticated ? {} : "skip");
  const settings = useQuery(api.settings.publicSettings);

  const [selectedCity, setSelectedCity] = useState<string>("Lagos");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const areas = CITIES[selectedCity] ?? CITIES.Lagos;
  const packs = settings?.packs ?? [
    { id: "p5", credits: 5, priceNaira: 2500 },
    { id: "p12", credits: 12, priceNaira: 5000 },
    { id: "p30", credits: 30, priceNaira: 10000 },
  ];

  function jumpToArea(city: string, index: number) {
    loc.setCity(city);
    setTimeout(() => loc.setArea(index), 0);
    router.push("/home");
  }

  function jumpToAllAreas(city: string) {
    loc.setCity(city);
    setTimeout(() => loc.setAllAreas(), 0);
    router.push("/home");
  }

  function primaryDestination() {
    if (!isAuthenticated || !me) return "/auth/sign-in";
    if (me.role === "admin") return "/admin";
    if (me.role === "therapist") return "/pro";
    if (me.role === "hotel") return "/host";
    return "/home";
  }

  function schoolDestination() {
    if (isAuthenticated && me?.role === "therapist") return "/pro/school";
    if (isAuthenticated && me?.role === "admin") return "/admin/school";
    return "/auth/sign-in?as=therapist";
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.bg }}
      contentContainerStyle={{ paddingBottom: 80 }}
      showsVerticalScrollIndicator
    >
      {/* ---------- 1. HERO SECTION (Fits 100% Viewport on Any Screen Size) ---------- */}
      {!isWide ? (
        <View style={{ height: heroH, backgroundColor: "#161616", position: "relative", overflow: "hidden" }}>
          <Image
            source={HERO_PORTRAIT}
            resizeMode="cover"
            accessibilityLabel="Relaxing massage therapy session in Lagos"
            style={[StyleSheet.absoluteFillObject, { width: "100%", height: "100%" }]}
          />
          <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
            <Svg width="100%" height="100%" preserveAspectRatio="none">
              <Defs>
                <LinearGradient id="mobileHeroScrim" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0%" stopColor="#0C0D0A" stopOpacity="0.78" />
                  <Stop offset="38%" stopColor="#0C0D0A" stopOpacity="0.42" />
                  <Stop offset="62%" stopColor="#0C0D0A" stopOpacity="0.32" />
                  <Stop offset="100%" stopColor="#0C0D0A" stopOpacity="0.90" />
                </LinearGradient>
              </Defs>
              <Rect x="0" y="0" width="100%" height="100%" fill="url(#mobileHeroScrim)" />
            </Svg>
          </View>

          <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
            <View
              style={{
                flex: 1,
                width: "100%",
                maxWidth: 540,
                alignSelf: "center",
                paddingHorizontal: mobileTight ? 18 : 24,
                paddingVertical: mobileTight ? 14 : mobileCompact ? 18 : 24,
                justifyContent: "space-between",
              }}
            >
              {/* Top Bar */}
              <Row style={{ justifyContent: "space-between" }}>
                <Row gap={10}>
                  <Image
                    source={require("../assets/relaxxoo-wordmark.png")}
                    style={{ width: mobileTight ? 116 : 136, height: mobileTight ? 30 : 36 }}
                    resizeMode="contain"
                  />
                </Row>
                <Pressable
                  onPress={() => router.push(primaryDestination() as never)}
                  style={{
                    height: mobileTight ? 36 : 40,
                    paddingHorizontal: 16,
                    borderRadius: 20,
                    backgroundColor: "rgba(255,255,255,0.18)",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <T style={{ fontFamily: F.medium, fontSize: 13, color: "#FFFFFF" }}>
                    {isAuthenticated ? "Dashboard" : "Log in"}
                  </T>
                </Pressable>
              </Row>

              {/* Headline */}
              <View style={{ gap: mobileTight ? 8 : 12 }}>
                <T
                  v="display"
                  style={{
                    color: "#FFFFFF",
                    fontSize: mobileTight ? 30 : mobileCompact ? 34 : 40,
                    lineHeight: mobileTight ? 34 : mobileCompact ? 38 : 44,
                    textShadowColor: "rgba(0, 0, 0, 0.55)",
                    textShadowOffset: { width: 0, height: 2 },
                    textShadowRadius: 8,
                  }}
                >
                  Verified massage{"\n"}therapists & stays{"\n"}near you.
                </T>
                <T
                  v="body"
                  style={{
                    fontSize: mobileTight ? 14 : 15,
                    lineHeight: mobileTight ? 20 : 22,
                    color: "rgba(255, 255, 255, 0.92)",
                    textShadowColor: "rgba(0, 0, 0, 0.5)",
                    textShadowOffset: { width: 0, height: 1 },
                    textShadowRadius: 4,
                  }}
                >
                  Browse ID-verified professionals and boutique stays with available rooms in Lagos & Abuja. Connect directly in under 2 minutes.
                </T>
              </View>

              {/* Bottom CTA Cluster */}
              <View style={{ gap: mobileTight ? 8 : 12 }}>
                <Btn
                  label="Find a therapist or stay"
                  tone="lime"
                  arrow
                  style={mobileTight ? { height: 52 } : undefined}
                  onPress={() => router.push("/home")}
                />
                <Btn
                  label={isAuthenticated ? "Open my account" : "Log in"}
                  tone="light"
                  style={mobileTight ? { height: 50 } : undefined}
                  onPress={() => router.push(primaryDestination() as never)}
                />
                <Row style={{ justifyContent: "center", marginTop: mobileTight ? 2 : 6 }} gap={20}>
                  <Pressable onPress={() => router.push("/auth/sign-in?as=therapist")} accessibilityRole="link">
                    <T style={{ fontFamily: F.medium, fontSize: mobileTight ? 13 : 14, color: "#FFFFFF", textDecorationLine: "underline" }}>
                      Join as a Therapist
                    </T>
                  </Pressable>
                  <T v="small" style={{ color: "rgba(255, 255, 255, 0.7)" }}>·</T>
                  <Pressable onPress={() => router.push("/auth/sign-in?as=hotel")} accessibilityRole="link">
                    <T style={{ fontFamily: F.medium, fontSize: mobileTight ? 13 : 14, color: "#FFFFFF", textDecorationLine: "underline" }}>
                      List your Hotel
                    </T>
                  </Pressable>
                </Row>
              </View>
            </View>
          </SafeAreaView>
        </View>
      ) : (
        /* Desktop Navigation + Split Editorial Hero (Fits 100% Viewport) */
        <View
          style={{
            height: heroH,
            width: "100%",
            maxWidth: 1200,
            alignSelf: "center",
            paddingHorizontal: 32,
            paddingTop: deskTight ? 12 : 20,
            paddingBottom: deskTight ? 14 : 24,
            overflow: "hidden",
          }}
        >
          {/* Top Navigation Bar */}
          <Row
            style={{
              justifyContent: "space-between",
              backgroundColor: colors.card,
              borderWidth: 1,
              borderColor: colors.line,
              paddingHorizontal: 22,
              paddingVertical: deskTight ? 10 : 12,
              borderRadius: R.pill,
            }}
          >
            <Row gap={14}>
              <Image
                source={require("../assets/relaxxoo-logo.png")}
                style={{ width: deskTight ? 36 : 40, height: deskTight ? 36 : 40, borderRadius: 10 }}
              />
              <T style={{ fontFamily: F.semibold, fontSize: 22, letterSpacing: -0.6 }}>Relaxxoo</T>
              <View style={{ backgroundColor: colors.lime, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 }}>
                <T style={{ fontFamily: F.medium, fontSize: 12, color: colors.onLime }}>Lagos · Abuja</T>
              </View>
            </Row>

            <Row gap={24}>
              <Pressable onPress={() => router.push("/home")}>
                <T style={{ fontFamily: F.medium, fontSize: 14 }}>Explore Therapists</T>
              </Pressable>
              <Pressable onPress={() => router.push("/home/stays")}>
                <T style={{ fontFamily: F.medium, fontSize: 14 }}>Available Stays</T>
              </Pressable>
              <Pressable onPress={() => router.push(schoolDestination() as never)}>
                <T style={{ fontFamily: F.medium, fontSize: 14 }}>Massage School</T>
              </Pressable>
              <Pressable onPress={() => router.push("/auth/sign-in?as=therapist")}>
                <T style={{ fontFamily: F.medium, fontSize: 14 }}>For Therapists</T>
              </Pressable>
              <Pressable onPress={() => router.push("/auth/sign-in?as=hotel")}>
                <T style={{ fontFamily: F.medium, fontSize: 14 }}>For Hotels</T>
              </Pressable>
            </Row>

            <Row gap={10}>
              <Pressable
                onPress={() => router.push(primaryDestination() as never)}
                style={{
                  height: deskTight ? 40 : 44,
                  paddingHorizontal: 18,
                  borderRadius: 22,
                  backgroundColor: colors.bg,
                  borderWidth: 1,
                  borderColor: colors.line,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <T style={{ fontFamily: F.medium, fontSize: 14 }}>{isAuthenticated ? "Dashboard" : "Log in"}</T>
              </Pressable>
              <Pressable
                onPress={() => router.push("/home")}
                style={{
                  height: deskTight ? 40 : 44,
                  paddingHorizontal: 20,
                  borderRadius: 22,
                  backgroundColor: colors.lime,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <T style={{ fontFamily: F.medium, fontSize: 14, color: colors.onLime }}>Browse now</T>
              </Pressable>
            </Row>
          </Row>

          {/* Hero Split Content — flex: 1 fills exact remaining viewport height */}
          <Row style={{ flex: 1, minHeight: 0, marginTop: deskTight ? 14 : deskShort ? 20 : 28, gap: 32, alignItems: "stretch" }}>
            {/* Left Column: Copy + CTAs + Trust Metrics */}
            <View style={{ flex: 1.15, justifyContent: "space-between", paddingVertical: deskTight ? 4 : 8, gap: deskTight ? 10 : 18 }}>
              <View style={{ gap: deskTight ? 10 : deskShort ? 12 : 16 }}>
                <Row gap={10}>
                  <View style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 14, paddingVertical: deskTight ? 6 : 8, borderRadius: R.pill, flexDirection: "row", alignItems: "center", gap: 6 }}>
                    <BadgeCheck size={16} strokeWidth={ICON.stroke} color={colors.lime} />
                    <T style={{ fontFamily: F.medium, fontSize: 13 }}>100% ID & Selfie Verified</T>
                  </View>
                  <View style={{ backgroundColor: colors.lime, paddingHorizontal: 14, paddingVertical: deskTight ? 6 : 8, borderRadius: R.pill }}>
                    <T style={{ fontFamily: F.medium, fontSize: 13, color: colors.onLime }}>Live in Lagos & Abuja</T>
                  </View>
                </Row>

                <T style={{ fontFamily: F.regular, fontSize: deskHeadlineSize, lineHeight: deskHeadlineLH, letterSpacing: deskTight ? -1.4 : -2.0 }}>
                  Verified massage{"\n"}therapists & stays{"\n"}near you.
                </T>

                <T v="label" style={{ fontSize: deskTight ? 14 : deskShort ? 16 : 18, lineHeight: deskTight ? 20 : 25, maxWidth: 520, color: colors.muted }}>
                  Skip middleman agencies and endless waiting. Browse online massage therapists for home or studio sessions, or discover boutique stays with free rooms right now.
                </T>
              </View>

              <View style={{ gap: deskTight ? 8 : 12, maxWidth: 460 }}>
                <Btn
                  label="Find a therapist or stay"
                  tone="lime"
                  arrow
                  style={deskTight ? { height: 52 } : undefined}
                  onPress={() => router.push("/home")}
                />
                <Row gap={12}>
                  <View style={{ flex: 1 }}>
                    <Btn
                      label="Join as a Therapist"
                      tone="dark"
                      style={deskTight ? { height: 48 } : undefined}
                      onPress={() => router.push("/auth/sign-in?as=therapist")}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Btn
                      label="List your Hotel"
                      tone="light"
                      style={deskTight ? { height: 48 } : undefined}
                      onPress={() => router.push("/auth/sign-in?as=hotel")}
                    />
                  </View>
                </Row>
              </View>

              {/* Stats Row */}
              <Row gap={12}>
                {[
                  { value: "< 2 min", label: "Direct chat & WhatsApp unlock" },
                  { value: "100%", label: "ID & live selfie vetted" },
                  { value: "0% cut", label: "Direct rates with providers" },
                ].map((s) => (
                  <Card key={s.label} style={{ flex: 1, padding: deskTight ? 12 : deskShort ? 14 : 18, gap: 4 }}>
                    <T style={{ fontFamily: F.semibold, fontSize: deskTight ? 18 : deskShort ? 20 : 24, letterSpacing: -0.5 }}>{s.value}</T>
                    <T v="small" numberOfLines={2}>{s.label}</T>
                  </Card>
                ))}
              </Row>
            </View>

            {/* Right Column: Dynamic Portrait Visual Frame (expands/compresses to viewport height) */}
            <View
              style={{
                width: deskPortraitMaxW,
                height: "100%",
                borderRadius: 32,
                overflow: "hidden",
                backgroundColor: colors.card,
                borderWidth: 1,
                borderColor: colors.line,
                padding: 6,
                position: "relative",
              }}
            >
              <View style={{ flex: 1, borderRadius: 26, overflow: "hidden" }}>
                <Image
                  source={HERO_PORTRAIT}
                  resizeMode="cover"
                  accessibilityLabel="Luxury massage session in Lagos"
                  style={{ width: "100%", height: "100%" }}
                />
                <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
                  <Svg width="100%" height="100%" preserveAspectRatio="none">
                    <Defs>
                      <LinearGradient id="cardScrim" x1="0" y1="0" x2="0" y2="1">
                        <Stop offset="0%" stopColor="#0C0D0A" stopOpacity="0.35" />
                        <Stop offset="50%" stopColor="#0C0D0A" stopOpacity="0.0" />
                        <Stop offset="100%" stopColor="#0C0D0A" stopOpacity="0.75" />
                      </LinearGradient>
                    </Defs>
                    <Rect x="0" y="0" width="100%" height="100%" fill="url(#cardScrim)" />
                  </Svg>
                </View>

                <Row
                  style={{
                    position: "absolute",
                    top: 16,
                    left: 16,
                    backgroundColor: "rgba(22,22,22,0.82)",
                    paddingHorizontal: 14,
                    paddingVertical: 8,
                    borderRadius: 20,
                  }}
                  gap={8}
                >
                  <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.lime }} />
                  <T style={{ color: "#FFFFFF", fontFamily: F.medium, fontSize: 13 }}>Online now · Ikoyi & Maitama</T>
                </Row>

                <View
                  style={{
                    position: "absolute",
                    bottom: 14,
                    left: 14,
                    right: 14,
                    backgroundColor: "rgba(22,22,22,0.88)",
                    borderWidth: 1,
                    borderColor: "rgba(255,255,255,0.14)",
                    borderRadius: 22,
                    padding: deskTight ? 12 : 16,
                    gap: 6,
                  }}
                >
                  <Row style={{ justifyContent: "space-between" }}>
                    <Row gap={6} style={{ flex: 1 }}>
                      <T style={{ fontFamily: F.semibold, fontSize: deskTight ? 14 : 16, color: "#FFFFFF" }}>Swedish & Deep Tissue</T>
                      <BadgeCheck size={16} strokeWidth={ICON.stroke} color={colors.lime} />
                    </Row>
                    <View style={{ backgroundColor: colors.lime, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }}>
                      <T style={{ fontFamily: F.medium, fontSize: 12, color: colors.onLime }}>From ₦20,000</T>
                    </View>
                  </Row>
                  <T v="small" style={{ color: "#CBCAC8" }}>Home visit or private studio · Replies in under 5 mins</T>
                </View>
              </View>
            </View>
          </Row>
        </View>
      )}

      {/* ---------- MAIN CONTAINER FOR BELOW-THE-FOLD SECTIONS (Apple-Style Minimalist Editorial) ---------- */}
      <View
        style={{
          width: "100%",
          maxWidth: 1080,
          alignSelf: "center",
          paddingHorizontal: isWide ? 32 : 20,
          marginTop: isWide ? 96 : 64,
          gap: isWide ? 96 : 64,
        }}
      >
        {/* ---------- 2. EXPLORE BY LOCATION ---------- */}
        <View style={{ gap: 28, alignItems: "center" }}>
          <View style={{ gap: 8, alignItems: "center", maxWidth: 560 }}>
            <T style={{ fontFamily: F.semibold, fontSize: 12, letterSpacing: 1.8, textTransform: "uppercase", color: colors.lime }}>
              36 States + Abuja
            </T>
            <T
              style={{
                fontFamily: F.semibold,
                fontSize: isWide ? 42 : 30,
                lineHeight: isWide ? 46 : 34,
                letterSpacing: -1.2,
                textAlign: "center",
              }}
            >
              Find someone nearby.
            </T>
            <T v="body" style={{ color: colors.muted, textAlign: "center", fontSize: 16 }}>
              Pick your state and neighborhood to see who is online right now.
            </T>
          </View>

          <View
            style={{
              width: "100%",
              maxWidth: 720,
              backgroundColor: colors.card,
              borderWidth: 1,
              borderColor: colors.line,
              borderRadius: 28,
              padding: isWide ? 24 : 18,
              flexDirection: isWide ? "row" : "column",
              gap: 14,
            }}
          >
            <View style={{ flex: 1 }}>
              <StateDropdown
                label="Select a state"
                value={selectedCity}
                onChange={(s) => s && setSelectedCity(s)}
              />
            </View>
            <View style={{ flex: 1 }}>
              <AreaDropdown
                city={selectedCity}
                selectedAreas={[]}
                isWholeCity={false}
                multi={false}
                label={`Select a location in ${selectedCity}`}
                onSelectWholeCity={() => jumpToAllAreas(selectedCity)}
                onToggleArea={(_, idx) => jumpToArea(selectedCity, idx)}
              />
            </View>
          </View>
        </View>

        {/* ---------- 3. HOW IT WORKS (3 STEPS) ---------- */}
        <View style={{ gap: 32 }}>
          <View style={{ gap: 8, alignItems: "center" }}>
            <T style={{ fontFamily: F.semibold, fontSize: 12, letterSpacing: 1.8, textTransform: "uppercase", color: colors.lime }}>
              How it works
            </T>
            <T
              style={{
                fontFamily: F.semibold,
                fontSize: isWide ? 42 : 30,
                lineHeight: isWide ? 46 : 34,
                letterSpacing: -1.2,
                textAlign: "center",
              }}
            >
              Three steps to calm.
            </T>
          </View>

          <View style={{ flexDirection: isWide ? "row" : "column", gap: 16 }}>
            {[
              {
                step: "01",
                icon: LocateFixed,
                title: "Choose your area",
                body: "Select your state, pick a neighborhood, or tap Near Me to see verified therapists online now.",
              },
              {
                step: "02",
                icon: MessageCircle,
                title: "Unlock direct access",
                body: "View real profiles and menus, then use Connection Credits to open direct chat and phone.",
              },
              {
                step: "03",
                icon: Sparkles,
                title: "Meet on your terms",
                body: "Book a home visit, visit a private studio, or pair your session with a vetted stay nearby.",
              },
            ].map((item) => (
              <View
                key={item.step}
                style={{
                  flex: 1,
                  backgroundColor: colors.card,
                  borderWidth: 1,
                  borderColor: colors.line,
                  borderRadius: 28,
                  padding: 28,
                  gap: 14,
                }}
              >
                <Row style={{ justifyContent: "space-between" }}>
                  <View
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 22,
                      backgroundColor: "rgba(218, 13, 18, 0.14)",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <item.icon size={20} strokeWidth={ICON.stroke} color={colors.lime} />
                  </View>
                  <T style={{ fontFamily: F.semibold, fontSize: 13, letterSpacing: 1, color: colors.muted }}>
                    {item.step}
                  </T>
                </Row>
                <T style={{ fontFamily: F.semibold, fontSize: 20, letterSpacing: -0.4, marginTop: 4 }}>
                  {item.title}
                </T>
                <T style={{ fontSize: 15, lineHeight: 23, color: colors.muted }}>{item.body}</T>
              </View>
            ))}
          </View>
        </View>

        {/* ---------- 4. WELLNESS MENU (TYPES OF MASSAGE) ---------- */}
        <View style={{ gap: 32 }}>
          <View style={{ gap: 8, alignItems: "center" }}>
            <T style={{ fontFamily: F.semibold, fontSize: 12, letterSpacing: 1.8, textTransform: "uppercase", color: colors.lime }}>
              Wellness menu
            </T>
            <T
              style={{
                fontFamily: F.semibold,
                fontSize: isWide ? 42 : 30,
                lineHeight: isWide ? 46 : 34,
                letterSpacing: -1.2,
                textAlign: "center",
              }}
            >
              Every style of relief.
            </T>
            <T v="body" style={{ color: colors.muted, textAlign: "center", fontSize: 16 }}>
              Explore the massage disciplines offered by verified professionals on Relaxxoo.
            </T>
          </View>

          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 14 }}>
            {SERVICES.map((svc) => (
              <Pressable
                key={svc.name}
                onPress={() => router.push("/therapists")}
                style={{
                  width: isWide ? "31.8%" : "100%",
                  flexGrow: 1,
                  backgroundColor: colors.card,
                  borderWidth: 1,
                  borderColor: colors.line,
                  borderRadius: 24,
                  padding: 22,
                  gap: 6,
                }}
              >
                <Row style={{ justifyContent: "space-between" }}>
                  <T style={{ fontFamily: F.semibold, fontSize: 18, letterSpacing: -0.3 }}>{svc.name}</T>
                  <ArrowUpRight size={16} strokeWidth={ICON.stroke} color={colors.muted} />
                </Row>
                <T style={{ fontSize: 14, lineHeight: 20, color: colors.muted }}>{svc.tag}</T>
              </Pressable>
            ))}
          </View>

          <Row style={{ justifyContent: "center", flexWrap: "wrap" }} gap={12}>
            <Pressable
              onPress={() => router.push("/therapists")}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                backgroundColor: colors.card,
                borderWidth: 1,
                borderColor: colors.line,
                paddingHorizontal: 22,
                paddingVertical: 14,
                borderRadius: R.pill,
              }}
            >
              <T style={{ fontFamily: F.medium, fontSize: 14 }}>Browse online therapists</T>
              <ArrowUpRight size={16} strokeWidth={ICON.stroke} color={colors.ink} />
            </Pressable>
            <Pressable
              onPress={() => router.push(schoolDestination() as never)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                backgroundColor: colors.lime,
                paddingHorizontal: 22,
                paddingVertical: 14,
                borderRadius: R.pill,
              }}
            >
              <T style={{ fontFamily: F.medium, fontSize: 14, color: colors.onLime }}>Relaxxoo Massage School</T>
              <ArrowUpRight size={16} strokeWidth={ICON.stroke} color={colors.onLime} />
            </Pressable>
          </Row>
        </View>

        {/* ---------- 5. TRUST, PRIVACY & VERIFIED STAYS ---------- */}
        <View
          style={{
            backgroundColor: colors.card,
            borderWidth: 1,
            borderColor: colors.line,
            borderRadius: 32,
            padding: isWide ? 44 : 24,
            flexDirection: isWide ? "row" : "column",
            gap: isWide ? 44 : 28,
            alignItems: "center",
          }}
        >
          <View style={{ flex: 1.15, gap: 18 }}>
            <T style={{ fontFamily: F.semibold, fontSize: 12, letterSpacing: 1.8, textTransform: "uppercase", color: colors.lime }}>
              Privacy & safety
            </T>
            <T
              style={{
                fontFamily: F.semibold,
                fontSize: isWide ? 36 : 28,
                lineHeight: isWide ? 40 : 32,
                letterSpacing: -1,
              }}
            >
              Human-verified.{"\n"}Built for discretion.
            </T>
            <T style={{ fontSize: 15, lineHeight: 23, color: colors.muted }}>
              Every therapist and boutique hotel is manually reviewed before appearing on Relaxxoo—so you book with total confidence.
            </T>

            <View style={{ gap: 14, marginTop: 4 }}>
              {[
                { icon: ShieldCheck, text: "Government ID & live selfie verification for every therapist" },
                { icon: Clock, text: "Inbox messages automatically clear after 48 hours for privacy" },
                { icon: BedDouble, text: "Vetted short-stay & overnight rooms with live availability" },
                { icon: Star, text: "Verified client reviews and direct one-tap reporting" },
              ].map((row) => (
                <Row key={row.text} gap={12}>
                  <View
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 17,
                      backgroundColor: "rgba(218, 13, 18, 0.14)",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <row.icon size={17} strokeWidth={ICON.stroke} color={colors.lime} />
                  </View>
                  <T style={{ fontSize: 14, lineHeight: 20, flex: 1 }}>{row.text}</T>
                </Row>
              ))}
            </View>
          </View>

          <View style={{ flex: 0.95, width: "100%", height: isWide ? 340 : 240, borderRadius: 24, overflow: "hidden" }}>
            <Image
              source={HERO_LANDSCAPE}
              resizeMode="cover"
              accessibilityLabel="Serene wellness room"
              style={{ width: "100%", height: "100%" }}
            />
          </View>
        </View>

        {/* ---------- 6. SIMPLE CREDITS PRICING ---------- */}
        <View style={{ gap: 32 }}>
          <View style={{ gap: 8, alignItems: "center" }}>
            <T style={{ fontFamily: F.semibold, fontSize: 12, letterSpacing: 1.8, textTransform: "uppercase", color: colors.lime }}>
              Connection Credits
            </T>
            <T
              style={{
                fontFamily: F.semibold,
                fontSize: isWide ? 42 : 30,
                lineHeight: isWide ? 46 : 34,
                letterSpacing: -1.2,
                textAlign: "center",
              }}
            >
              Pay only when you connect.
            </T>
            <T v="body" style={{ color: colors.muted, textAlign: "center", fontSize: 16 }}>
              Browsing is free. Credits never expire. Instant checkout via Paystack.
            </T>
          </View>

          <View style={{ flexDirection: isWide ? "row" : "column", gap: 16 }}>
            {packs.map((p, idx) => {
              const best = idx === packs.length - 1;
              return (
                <View
                  key={p.id}
                  style={{
                    flex: 1,
                    backgroundColor: best ? colors.lime : colors.card,
                    borderWidth: best ? 0 : 1,
                    borderColor: colors.line,
                    borderRadius: 28,
                    padding: 28,
                    gap: 14,
                    justifyContent: "space-between",
                  }}
                >
                  <View style={{ gap: 10 }}>
                    <Row style={{ justifyContent: "space-between" }}>
                      <Row gap={8}>
                        <Wallet size={18} strokeWidth={ICON.stroke} color={best ? colors.onLime : colors.lime} />
                        <T style={{ fontFamily: F.medium, fontSize: 15, color: best ? colors.onLime : colors.ink }}>
                          {p.credits} CC
                        </T>
                      </Row>
                      {best ? (
                        <View style={{ backgroundColor: "#161616", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }}>
                          <T style={{ color: "#FFFFFF", fontSize: 11, fontFamily: F.semibold, letterSpacing: 0.6 }}>
                            BEST VALUE
                          </T>
                        </View>
                      ) : null}
                    </Row>
                    <T
                      style={{
                        fontFamily: F.semibold,
                        fontSize: 38,
                        lineHeight: 42,
                        letterSpacing: -1.2,
                        color: best ? colors.onLime : colors.ink,
                      }}
                    >
                      {naira(p.priceNaira)}
                    </T>
                    <T v="small" style={{ color: best ? "rgba(255,255,255,0.85)" : colors.muted }}>
                      {naira(Math.round(p.priceNaira / p.credits))} per CC · Never expires
                    </T>
                  </View>

                  <Pressable
                    onPress={() => router.push(isAuthenticated ? "/home/wallet" : "/auth/sign-in")}
                    style={{
                      height: 48,
                      borderRadius: 24,
                      backgroundColor: best ? "#161616" : colors.soft,
                      borderWidth: best ? 0 : 1,
                      borderColor: colors.line,
                      alignItems: "center",
                      justifyContent: "center",
                      marginTop: 8,
                    }}
                  >
                    <T style={{ fontFamily: F.medium, fontSize: 15, color: "#FFFFFF" }}>Get started</T>
                  </Pressable>
                </View>
              );
            })}
          </View>
        </View>

        {/* ---------- 7. FOR THERAPISTS & HOTELS ---------- */}
        <View style={{ gap: 32 }}>
          <View style={{ gap: 8, alignItems: "center" }}>
            <T style={{ fontFamily: F.semibold, fontSize: 12, letterSpacing: 1.8, textTransform: "uppercase", color: colors.lime }}>
              Partner with Relaxxoo
            </T>
            <T
              style={{
                fontFamily: F.semibold,
                fontSize: isWide ? 42 : 30,
                lineHeight: isWide ? 46 : 34,
                letterSpacing: -1.2,
                textAlign: "center",
              }}
            >
              Work on your own terms.
            </T>
          </View>

          <View style={{ flexDirection: isWide ? "row" : "column", gap: 16 }}>
            <View
              style={{
                flex: 1,
                backgroundColor: colors.card,
                borderWidth: 1,
                borderColor: colors.line,
                borderRadius: 28,
                padding: 32,
                gap: 20,
                justifyContent: "space-between",
              }}
            >
              <View style={{ gap: 10 }}>
                <T style={{ fontFamily: F.semibold, fontSize: 12, letterSpacing: 1.4, textTransform: "uppercase", color: colors.lime }}>
                  For Massage Therapists
                </T>
                <T style={{ fontFamily: F.semibold, fontSize: 26, lineHeight: 32, letterSpacing: -0.6 }}>
                  Keep 100% of your session rates.
                </T>
                <T style={{ fontSize: 15, lineHeight: 23, color: colors.muted }}>
                  Go online whenever you're ready, set your own prices, and access training videos inside Relaxxoo Massage School.
                </T>
              </View>
              <Btn label="Join as a Therapist" tone="lime" arrow onPress={() => router.push("/auth/sign-in?as=therapist")} />
            </View>

            <View
              style={{
                flex: 1,
                backgroundColor: colors.card,
                borderWidth: 1,
                borderColor: colors.line,
                borderRadius: 28,
                padding: 32,
                gap: 20,
                justifyContent: "space-between",
              }}
            >
              <View style={{ gap: 10 }}>
                <T style={{ fontFamily: F.semibold, fontSize: 12, letterSpacing: 1.4, textTransform: "uppercase", color: colors.muted }}>
                  For Hotels & Short-Stays
                </T>
                <T style={{ fontFamily: F.semibold, fontSize: 26, lineHeight: 32, letterSpacing: -0.6 }}>
                  Fill empty rooms tonight with zero cut.
                </T>
                <T style={{ fontSize: 15, lineHeight: 23, color: colors.muted }}>
                  Toggle live room availability in one tap and receive direct phone and WhatsApp inquiries from nearby guests.
                </T>
              </View>
              <Btn label="List your Hotel" tone="light" arrow onPress={() => router.push("/auth/sign-in?as=hotel")} />
            </View>
          </View>
        </View>

        {/* ---------- 8. MINIMAL FAQ ---------- */}
        <View style={{ gap: 28, alignItems: "center" }}>
          <View style={{ gap: 8, alignItems: "center" }}>
            <T style={{ fontFamily: F.semibold, fontSize: 12, letterSpacing: 1.8, textTransform: "uppercase", color: colors.lime }}>
              FAQ
            </T>
            <T
              style={{
                fontFamily: F.semibold,
                fontSize: isWide ? 38 : 28,
                lineHeight: isWide ? 42 : 32,
                letterSpacing: -1,
                textAlign: "center",
              }}
            >
              Questions, answered.
            </T>
          </View>

          <View style={{ width: "100%", maxWidth: 760, borderTopWidth: 1, borderTopColor: colors.line }}>
            {FAQS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <Pressable
                  key={item.q}
                  onPress={() => setOpenFaq(open ? null : idx)}
                  style={{
                    borderBottomWidth: 1,
                    borderBottomColor: colors.line,
                    paddingVertical: 22,
                    gap: 10,
                  }}
                >
                  <Row style={{ justifyContent: "space-between" }} gap={12}>
                    <T style={{ fontFamily: F.medium, fontSize: 17, flex: 1 }}>{item.q}</T>
                    <ChevronDown
                      size={20}
                      strokeWidth={ICON.stroke}
                      color={colors.muted}
                      style={{ transform: [{ rotate: open ? "180deg" : "0deg" }] }}
                    />
                  </Row>
                  {open ? <T style={{ fontSize: 15, lineHeight: 23, color: colors.muted }}>{item.a}</T> : null}
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* ---------- 9. FOOTER ---------- */}
        <View
          style={{
            borderTopWidth: 1,
            borderTopColor: colors.line,
            paddingTop: 32,
            gap: 20,
            flexDirection: isWide ? "row" : "column",
            justifyContent: "space-between",
            alignItems: isWide ? "center" : "flex-start",
          }}
        >
          <View style={{ gap: 4 }}>
            <T style={{ fontFamily: F.semibold, fontSize: 20 }}>Relaxxoo</T>
            <T v="small">Verified massage therapists & boutique stays · Nigeria.</T>
          </View>

          <Row style={{ flexWrap: "wrap" }} gap={20}>
            <Pressable onPress={() => router.push("/home")}>
              <T v="small" style={{ color: colors.ink, fontFamily: F.medium }}>Explore</T>
            </Pressable>
            <Pressable onPress={() => router.push("/therapists")}>
              <T v="small" style={{ color: colors.ink, fontFamily: F.medium }}>Online Therapists</T>
            </Pressable>
            <Pressable onPress={() => router.push("/home/stays")}>
              <T v="small" style={{ color: colors.ink, fontFamily: F.medium }}>Available Stays</T>
            </Pressable>
            <Pressable onPress={() => router.push("/auth/sign-in?as=therapist")}>
              <T v="small" style={{ color: colors.ink, fontFamily: F.medium }}>Therapist Sign-up</T>
            </Pressable>
            <Pressable onPress={() => router.push("/auth/sign-in?as=hotel")}>
              <T v="small" style={{ color: colors.ink, fontFamily: F.medium }}>Hotel Sign-up</T>
            </Pressable>
          </Row>
        </View>
      </View>
    </ScrollView>
  );
}

