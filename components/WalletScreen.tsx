import React from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { useConvexAuth, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Screen, T, Row, Btn, Card, Loading } from "@/components/ui";
import { Packs } from "@/components/Packs";
import { useTheme } from "@/components/ThemeProvider";
import { F } from "@/lib/theme";
import { ago } from "@/lib/util";

const REASON: Record<string, string> = {
  purchase: "Bought Connection Credits",
  unlock: "Connected with a therapist",
  online: "Went online",
  refund: "Refund",
  bonus: "Welcome bonus",
  admin: "Adjustment by Relaxxo",
};

export function WalletScreen() {
  const { isAuthenticated } = useConvexAuth();
  const { colors } = useTheme();
  const w = useQuery(api.wallet.overview, isAuthenticated ? {} : "skip");
  if (!isAuthenticated)
    return (
      <Screen>
        <T v="display">Wallet</T>
        <T v="label" style={{ marginTop: 8, marginBottom: 20 }}>Sign in to buy and use Connection Credits (CC).</T>
        <Btn label="Sign in" arrow onPress={() => router.push("/auth/sign-in")} />
      </Screen>
    );
  if (w === undefined) return <Loading />;
  return (
    <Screen>
      <T v="label">Wallet · Connection Credits (CC)</T>
      <Row style={{ marginTop: 10 }} gap={12}>
        <Card style={{ flex: 1, backgroundColor: colors.lime, gap: 6, paddingVertical: 22 }}>
          <T v="label" style={{ color: colors.onLime }}>Balance</T>
          <T style={{ fontFamily: F.regular, fontSize: 48, lineHeight: 54, letterSpacing: -1.5, color: colors.onLime, marginVertical: 2 }}>{w.credits}</T>
          <T v="small" style={{ color: colors.onLime }}>CC</T>
        </Card>
        <Card dark style={{ flex: 1, gap: 6, paddingVertical: 22 }}>
          <T v="label" style={{ color: colors.onBrand }}>Used this month</T>
          <T style={{ fontFamily: F.regular, fontSize: 48, lineHeight: 54, letterSpacing: -1.5, color: colors.onBrand, marginVertical: 2 }}>
            {w.history.filter((h) => h.delta < 0 && h.at > Date.now() - 30 * 86400000).reduce((n, h) => n - h.delta, 0)}
          </T>
          <T v="small" style={{ color: colors.onBrand }}>CC</T>
        </Card>
      </Row>

      <T v="h2" style={{ marginTop: 24, marginBottom: 10 }}>Buy Connection Credits (CC)</T>
      <Packs />

      <Row style={{ justifyContent: "space-between", marginTop: 28, marginBottom: 10 }}>
        <T v="h2">History</T>
        <T v="small">Kept for 90 days</T>
      </Row>
      <View style={{ gap: 8 }}>
        {w.history.length === 0 ? <T v="label">No activity yet.</T> : null}
        {w.history.map((h) => (
          <Row key={h._id} style={{ backgroundColor: colors.card, borderRadius: 20, padding: 14, justifyContent: "space-between" }}>
            <View style={{ flex: 1 }}>
              <T>{REASON[h.reason] ?? h.reason}</T>
              <T v="small">{h.note ? `${h.note} · ` : ""}{ago(h.at)} ago</T>
            </View>
            <T style={{ fontFamily: F.medium, color: h.delta > 0 ? colors.accent : colors.ink }}>
              {h.delta > 0 ? "+" : ""}{h.delta} CC
            </T>
          </Row>
        ))}
      </View>
    </Screen>
  );
}
