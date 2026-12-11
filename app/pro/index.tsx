import React, { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { useMutation, useQuery } from "convex/react";
import { Wallet, Sun, Moon } from "lucide-react-native";
import { api } from "@/convex/_generated/api";
import { Screen, T, Row, Btn, Card, ErrorNote, Loading, CircleBtn } from "@/components/ui";
import { Sheet } from "@/components/Sheet";
import { Packs } from "@/components/Packs";
import { ProviderStatePicker } from "@/components/ProviderStatePicker";
import { useTheme } from "@/components/ThemeProvider";
import { C, F, ICON } from "@/lib/theme";
import { errorMessage, timeLeft } from "@/lib/util";

export default function TherapistDashboard() {
  const { mode, colors, toggle } = useTheme();
  const me = useQuery(api.users.me);
  const d = useQuery(api.therapists.dashboard);
  const settings = useQuery(api.settings.publicSettings);
  const goOnline = useMutation(api.therapists.goOnline);
  const goOffline = useMutation(api.therapists.goOffline);
  const [pick, setPick] = useState(0);
  const [topUpOpen, setTopUpOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!d || !settings || !me) return <Loading />;
  const online = d.onlineUntil > now;
  const option = settings.onlineOptions[Math.min(pick, settings.onlineOptions.length - 1)];

  async function act() {
    setError(null);
    setBusy(true);
    try {
      if (online) await goOffline({});
      else await goOnline({ optionId: option.id });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <Row style={{ justifyContent: "space-between" }}>
        <ProviderStatePicker kind="therapist" city={d.city} area={d.area} />
        <Row gap={8}>
          <CircleBtn
            size={44}
            label={mode === "dark" ? "Switch to Light" : "Switch to Obsidian"}
            onPress={toggle}
            icon={
              mode === "dark" ? (
                <Sun size={18} strokeWidth={ICON.stroke} color={colors.accent} />
              ) : (
                <Moon size={18} strokeWidth={ICON.stroke} color={colors.ink} />
              )
            }
          />
          <Pressable
            onPress={() => router.push("/pro/wallet")}
            style={{ height: 44, paddingHorizontal: 14, borderRadius: 22, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, flexDirection: "row", alignItems: "center", gap: 6 }}
          >
            <Wallet size={18} strokeWidth={ICON.stroke} color={colors.ink} />
            <T style={{ fontFamily: F.medium }}>{d.credits} CC</T>
          </Pressable>
        </Row>
      </Row>
      <T v="title" style={{ marginTop: 18 }}>Hi, {me.name.split(" ")[0]}</T>

      <Card dark={!online} style={{ marginTop: 18, minHeight: 196, justifyContent: "space-between", backgroundColor: online ? colors.lime : colors.brand, padding: 22, gap: 10 }}>
        <Row style={{ justifyContent: "space-between" }}>
          <T v="label" style={{ color: online ? colors.onLime : colors.onBrand }}>Status</T>
          <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: online ? colors.success : colors.lime }} />
        </Row>
        <T style={{ fontFamily: F.regular, fontSize: 52, lineHeight: 58, letterSpacing: -1.6, color: online ? colors.onLime : colors.onBrand }}>
          {online ? "Online" : "Offline"}
        </T>
        <T style={{ fontFamily: online ? F.medium : F.regular, color: online ? colors.onLime : colors.onBrand }}>
          {online
            ? `⏱ ${timeLeft(d.onlineUntil, now)} left · clients in ${d.area} can find you`
            : "Clients can't see you right now"}
        </T>
      </Card>

      <Row style={{ marginTop: 16 }} gap={10}>
        {[
          { n: d.viewsToday, l: "Profile views today" },
          { n: d.unlocksToday, l: "Unlocks today" },
          { n: d.chatsCount, l: "Active chats" },
        ].map((s) => (
          <Card key={s.l} style={{ flex: 1, padding: 16 }}>
            <T v="value">{s.n}</T>
            <T v="small">{s.l}</T>
          </Card>
        ))}
      </Row>

      <T v="label" style={{ marginTop: 22, marginBottom: 10 }}>
        {online ? "Extend online time by" : "Go online for"}
      </T>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {settings.onlineOptions.map((o, i) => {
          const sel = i === pick;
          return (
            <Pressable
              key={o.id}
              onPress={() => setPick(i)}
              accessibilityRole="radio"
              accessibilityState={{ checked: sel }}
              style={{
                width: "48%",
                flexGrow: 1,
                height: 80,
                borderRadius: 24,
                backgroundColor: sel ? colors.lime : colors.card,
                borderWidth: sel ? 0 : 1,
                borderColor: colors.line,
                justifyContent: "center",
                paddingHorizontal: 18,
              }}
            >
              <T style={{ fontFamily: F.medium, fontSize: 18, color: sel ? colors.onLime : colors.ink }}>{o.label}</T>
              <T v="small" style={{ color: sel ? colors.onLime : colors.muted }}>{o.credits} CC</T>
            </Pressable>
          );
        })}
      </View>
      <T v="small" style={{ marginTop: 8 }}>
        Once the countdown finishes, your profile automatically goes offline.
      </T>

      {d.awaitingReply > 0 ? (
        <Pressable onPress={() => router.push("/pro/inbox")} style={{ marginTop: 14, backgroundColor: C.card, borderRadius: 22, padding: 16 }}>
          <T style={{ fontFamily: F.medium }}>{d.awaitingReply} client{d.awaitingReply > 1 ? "s" : ""} waiting for a reply</T>
          <T v="small">Tap to open your inbox and respond.</T>
        </Pressable>
      ) : null}

      <View style={{ marginTop: 18, gap: 10 }}>
        <ErrorNote text={error} />
        <Btn
          label={online ? "Go offline" : `Go online for ${option.label} · ${option.credits} CC`}
          tone={online ? "light" : "lime"}
          arrow
          loading={busy}
          onPress={act}
        />
        {online ? (
          <Btn
            label={`Extend by ${option.label} (${option.credits} CC)`}
            tone="dark"
            onPress={() => goOnline({ optionId: option.id }).catch((e) => setError(errorMessage(e)))}
          />
        ) : null}
      </View>

      <Sheet visible={topUpOpen} onClose={() => setTopUpOpen(false)} title="Top up Connection Credits (CC)">
        <T v="label">Tap any pack below to add Connection Credits (CC) to your wallet.</T>
        <Packs returnTo="/pro" onSuccess={() => setTopUpOpen(false)} />
      </Sheet>
    </Screen>
  );
}
