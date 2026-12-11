import React, { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { Check, ChevronDown, MapPin } from "lucide-react-native";
import { Btn, Field, Row, T } from "@/components/ui";
import { Sheet } from "@/components/Sheet";
import { useTheme } from "@/components/ThemeProvider";
import { CITIES } from "@/lib/areas";
import { F, ICON, R } from "@/lib/theme";

type Props = {
  city: string;
  selectedAreas: string[];
  isWholeCity: boolean;
  onSelectWholeCity: () => void;
  onToggleArea: (areaName: string, index: number) => void;
  multi?: boolean;
  label?: string;
  hint?: string;
};

// Searchable dropdown for picking one or more locations/areas inside a Nigerian state.
export function AreaDropdown({
  city,
  selectedAreas,
  isWholeCity,
  onSelectWholeCity,
  onToggleArea,
  multi = true,
  label,
  hint,
}: Props) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const areas = CITIES[city] ?? CITIES.Lagos;
  const filtered = areas
    .map((a, idx) => ({ area: a, idx }))
    .filter(({ area }) => area.name.toLowerCase().includes(search.trim().toLowerCase()));

  const summary = isWholeCity
    ? `Whole of ${city}`
    : selectedAreas.length === 0
      ? `Select a location in ${city}`
      : selectedAreas.length === 1
        ? selectedAreas[0]
        : `${selectedAreas.length} locations in ${city}`;

  return (
    <View style={{ gap: 6 }}>
      <T v="label">{label ?? `Select a location in ${city}`}</T>
      <Pressable
        onPress={() => {
          setSearch("");
          setOpen(true);
        }}
        accessibilityRole="button"
        accessibilityLabel={`Select a location in ${city}`}
        style={{
          height: 52,
          paddingHorizontal: 16,
          borderRadius: R.field,
          backgroundColor: colors.card,
          borderWidth: 1,
          borderColor: colors.line,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
        }}
      >
        <Row gap={8} style={{ flexShrink: 1 }}>
          <MapPin size={17} strokeWidth={ICON.stroke} color={colors.lime} />
          <T style={{ fontFamily: F.medium, fontSize: 15 }} numberOfLines={1}>
            {summary}
          </T>
        </Row>
        <ChevronDown size={18} strokeWidth={ICON.stroke} color={colors.muted} />
      </Pressable>
      {hint ? <T v="small" style={{ color: colors.muted }}>{hint}</T> : null}

      <Sheet visible={open} onClose={() => setOpen(false)} title={`Locations in ${city}`}>
        <Field
          label="Search location"
          placeholder={`Search an area in ${city}…`}
          value={search}
          onChangeText={setSearch}
        />
        <ScrollView style={{ maxHeight: 320 }} showsVerticalScrollIndicator>
          <View style={{ gap: 6, paddingVertical: 4 }}>
            {!search.trim() ? (
              <Pressable
                onPress={() => {
                  onSelectWholeCity();
                  if (!multi) setOpen(false);
                }}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingHorizontal: 16,
                  paddingVertical: 14,
                  borderRadius: 18,
                  backgroundColor: isWholeCity ? colors.lime : colors.card,
                  borderWidth: isWholeCity ? 0 : 1,
                  borderColor: colors.line,
                }}
              >
                <T style={{ fontFamily: F.medium, fontSize: 15, color: isWholeCity ? colors.onLime : colors.ink }}>
                  Whole of {city}
                </T>
                {isWholeCity ? <Check size={18} strokeWidth={ICON.stroke} color={colors.onLime} /> : null}
              </Pressable>
            ) : null}

            {filtered.map(({ area, idx }) => {
              const active = !isWholeCity && selectedAreas.includes(area.name);
              return (
                <Pressable
                  key={area.name}
                  onPress={() => {
                    onToggleArea(area.name, idx);
                    if (!multi) setOpen(false);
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
                    {area.name}
                  </T>
                  {active ? <Check size={18} strokeWidth={ICON.stroke} color={colors.onLime} /> : null}
                </Pressable>
              );
            })}

            {filtered.length === 0 ? (
              <T v="small" style={{ textAlign: "center", paddingVertical: 20 }}>
                No location matching "{search}"
              </T>
            ) : null}
          </View>
        </ScrollView>
        {multi ? <Btn label="Done" tone="lime" onPress={() => setOpen(false)} /> : null}
      </Sheet>
    </View>
  );
}
