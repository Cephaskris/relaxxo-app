import React, { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { ChevronDown, MapPin } from "lucide-react-native";
import { Field, Row, T } from "@/components/ui";
import { Sheet } from "@/components/Sheet";
import { useTheme } from "@/components/ThemeProvider";
import { CITIES, CITY_NAMES } from "@/lib/areas";
import { F, ICON, R } from "@/lib/theme";

type Props = {
  value?: string;
  onChange: (state: string | undefined) => void;
  label?: string;
  allowAll?: boolean;
  allLabel?: string;
  placeholder?: string;
  compact?: boolean;
};

// Clean searchable dropdown for choosing any of the 36 Nigerian States + Abuja.
export function StateDropdown({
  value,
  onChange,
  label,
  allowAll = false,
  allLabel = "All states",
  placeholder = "Select state",
  compact = false,
}: Props) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = CITY_NAMES.filter((s) =>
    s.toLowerCase().includes(search.trim().toLowerCase()),
  );

  const displayLabel = value || (allowAll ? allLabel : placeholder);

  return (
    <View style={{ gap: 6 }}>
      {label ? <T v="label">{label}</T> : null}
      <Pressable
        onPress={() => {
          setSearch("");
          setOpen(true);
        }}
        accessibilityRole="button"
        accessibilityLabel={label || "Select state"}
        style={{
          height: compact ? 44 : 52,
          paddingHorizontal: 16,
          borderRadius: compact ? R.pill : R.field,
          backgroundColor: colors.card,
          borderWidth: 1,
          borderColor: colors.line,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          alignSelf: compact ? "flex-start" : "stretch",
          minWidth: compact ? 190 : undefined,
        }}
      >
        <Row gap={8} style={{ flexShrink: 1 }}>
          <MapPin size={17} strokeWidth={ICON.stroke} color={colors.lime} />
          <T style={{ fontFamily: F.medium, fontSize: compact ? 14 : 15 }} numberOfLines={1}>
            {displayLabel}
          </T>
        </Row>
        <ChevronDown size={18} strokeWidth={ICON.stroke} color={colors.muted} />
      </Pressable>

      <Sheet visible={open} onClose={() => setOpen(false)} title="Choose State (36 States + Abuja)">
        <Field
          label="Search state"
          placeholder="Type state name (e.g. Lagos, Abuja, Rivers…)"
          value={search}
          onChangeText={setSearch}
        />
        <ScrollView style={{ maxHeight: 340 }} showsVerticalScrollIndicator>
          <View style={{ gap: 6, paddingVertical: 4 }}>
            {allowAll && !search.trim() ? (
              <Pressable
                onPress={() => {
                  onChange(undefined);
                  setOpen(false);
                }}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingHorizontal: 16,
                  paddingVertical: 14,
                  borderRadius: 18,
                  backgroundColor: !value ? colors.lime : colors.card,
                  borderWidth: !value ? 0 : 1,
                  borderColor: colors.line,
                }}
              >
                <T style={{ fontFamily: F.medium, fontSize: 15, color: !value ? colors.onLime : colors.ink }}>
                  {allLabel}
                </T>
                <T v="small" style={{ color: !value ? colors.onLime : colors.muted }}>
                  37 locations
                </T>
              </Pressable>
            ) : null}

            {filtered.map((stateName) => {
              const active = value === stateName;
              const citiesCount = (CITIES[stateName] ?? []).length;
              return (
                <Pressable
                  key={stateName}
                  onPress={() => {
                    onChange(stateName);
                    setOpen(false);
                  }}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingHorizontal: 16,
                    paddingVertical: 14,
                    borderRadius: 18,
                    backgroundColor: active ? colors.lime : colors.card,
                    borderWidth: active ? 0 : 1,
                    borderColor: colors.line,
                  }}
                >
                  <T style={{ fontFamily: F.medium, fontSize: 15, color: active ? colors.onLime : colors.ink }}>
                    {stateName}
                  </T>
                  <T v="small" style={{ color: active ? colors.onLime : colors.muted }}>
                    {citiesCount} {citiesCount === 1 ? "city" : "cities"}
                  </T>
                </Pressable>
              );
            })}

            {filtered.length === 0 ? (
              <T v="small" style={{ textAlign: "center", paddingVertical: 20 }}>
                No state matching "{search}"
              </T>
            ) : null}
          </View>
        </ScrollView>
      </Sheet>
    </View>
  );
}
