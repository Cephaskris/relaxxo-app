import React, { useState } from "react";
import { ActivityIndicator, Pressable, TextInput, View } from "react-native";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { T, Row, Btn, Card, ErrorNote } from "@/components/ui";
import { useTheme } from "@/components/ThemeProvider";
import { F, R } from "@/lib/theme";
import { naira } from "@/lib/util";
import { usePurchase } from "@/lib/usePurchase";

export function Packs({ returnTo, onSuccess }: { returnTo?: string; onSuccess?: () => void } = {}) {
  const { colors } = useTheme();
  const settings = useQuery(api.settings.publicSettings);
  const { buy, busyPack, message, error } = usePurchase({ returnTo, onSuccess });
  const [customInput, setCustomInput] = useState("");

  if (!settings) return <ActivityIndicator color={colors.ink} />;

  const best = settings.packs.reduce((a, b) => (b.priceNaira / b.credits < a.priceNaira / a.credits ? b : a));
  const basePack = settings.packs[0] ?? { credits: 5, priceNaira: 2500 };
  const ratePerCC = Math.max(100, Math.round(basePack.priceNaira / basePack.credits));

  const parsedNaira = Number(customInput.replace(/[^0-9]/g, "")) || 0;
  const customCredits = Math.floor(parsedNaira / ratePerCC);
  const chargeNaira = customCredits * ratePerCC;

  return (
    <View style={{ gap: 10 }}>
      {settings.packs.map((p) => {
        const isBest = p.id === best.id && settings.packs.length > 1;
        return (
          <Pressable
            key={p.id}
            onPress={() => buy(p.id)}
            disabled={!!busyPack}
            accessibilityRole="button"
            accessibilityLabel={`Buy ${p.credits} Connection Credits for ${naira(p.priceNaira)}`}
            style={{
              backgroundColor: isBest ? colors.lime : colors.card,
              borderRadius: 24,
              padding: 18,
              borderWidth: isBest ? 0 : 1,
              borderColor: colors.line,
            }}
          >
            <Row style={{ justifyContent: "space-between" }}>
              <View style={{ gap: 4 }}>
                <T v="value" style={{ color: isBest ? colors.onLime : colors.ink }}>{p.credits} CC</T>
                <T v="small" style={{ color: isBest ? colors.onLime : colors.muted }}>
                  {naira(p.priceNaira / p.credits)} per CC{isBest ? " · best value" : ""}
                </T>
              </View>
              <View style={{ height: 44, paddingHorizontal: 18, borderRadius: 22, backgroundColor: isBest ? "#161616" : colors.brand, justifyContent: "center" }}>
                {busyPack === p.id ? (
                  <ActivityIndicator color={colors.onBrand} />
                ) : (
                  <T style={{ color: colors.onBrand, fontFamily: F.medium }}>{naira(p.priceNaira)}</T>
                )}
              </View>
            </Row>
          </Pressable>
        );
      })}

      {/* Custom Naira amount -> CC top-up */}
      <Card style={{ marginTop: 4, padding: 18, gap: 12 }}>
        <View style={{ gap: 2 }}>
          <T style={{ fontFamily: F.medium, fontSize: 16 }}>Or enter any amount in Naira</T>
          <T v="small" style={{ color: colors.muted }}>
            {naira(ratePerCC)} = 1 CC · Minimum {naira(ratePerCC)}
          </T>
        </View>

        <Row
          style={{
            height: 54,
            borderRadius: R.field,
            backgroundColor: colors.bg,
            borderWidth: 1,
            borderColor: colors.line,
            paddingHorizontal: 16,
            justifyContent: "space-between",
          }}
        >
          <Row gap={6} style={{ flex: 1 }}>
            <T style={{ fontFamily: F.semibold, fontSize: 18, color: colors.muted }}>₦</T>
            <TextInput
              value={customInput}
              onChangeText={(t) => setCustomInput(t.replace(/[^0-9]/g, ""))}
              placeholder="e.g. 1500"
              placeholderTextColor={colors.muted}
              keyboardType="number-pad"
              maxLength={6}
              style={{
                flex: 1,
                fontFamily: F.medium,
                fontSize: 18,
                color: colors.ink,
                paddingVertical: 0,
              }}
            />
          </Row>
          <View
            style={{
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 14,
              backgroundColor: customCredits > 0 ? colors.lime : colors.soft,
            }}
          >
            <T style={{ fontFamily: F.semibold, fontSize: 14, color: customCredits > 0 ? colors.onLime : colors.muted }}>
              {customCredits} CC
            </T>
          </View>
        </Row>

        {parsedNaira > 0 && parsedNaira < ratePerCC ? (
          <T v="small" style={{ color: colors.danger }}>
            Enter at least {naira(ratePerCC)} to get 1 CC.
          </T>
        ) : customCredits > 0 && chargeNaira !== parsedNaira ? (
          <T v="small" style={{ color: colors.muted }}>
            You'll be charged {naira(chargeNaira)} for {customCredits} CC.
          </T>
        ) : null}

        <Btn
          label={customCredits > 0 ? `Buy ${customCredits} CC · ${naira(chargeNaira)}` : "Enter amount to buy CC"}
          tone="lime"
          arrow
          loading={busyPack === "custom"}
          disabled={!!busyPack || customCredits < 1}
          onPress={() => {
            if (customCredits >= 1) {
              void buy("custom", chargeNaira).then(() => setCustomInput(""));
            }
          }}
        />
      </Card>

      {message ? <T v="label" style={{ color: colors.success }}>{message}</T> : null}
      <ErrorNote text={error} />
      <T v="small">Tap any pack or enter a custom Naira amount above to add Connection Credits (CC) to your wallet.</T>
    </View>
  );
}
