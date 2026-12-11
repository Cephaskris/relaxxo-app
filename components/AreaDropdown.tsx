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
  onApply?: (areas: string[]) => void;
  onSelectWholeCity?: () => void;
  onToggleArea?: (areaName: string, index: number) => void;
  multi?: boolean;
  label?: string;
  hint?: string;
};

// Searchable dropdown for picking one or more locations/areas inside a Nigerian state.
// In multi-select mode, selections are staged locally and only applied when tapping "Done".
export function AreaDropdown({
  city,
  selectedAreas,
  isWholeCity,
  onApply,
  onSelectWholeCity,
  onToggleArea,
  multi = true,
  label,
  hint,
}: Props) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [draftWhole, setDraftWhole] = useState(isWholeCity);
  const [draftAreas, setDraftAreas] = useState<string[]>(selectedAreas);

  const areas = CITIES[city] ?? CITIES.Lagos;
  const filtered = areas
    .map((a, idx) => ({ area: a, idx }))
    .filter(({ area }) => area.name.toLowerCase().includes(search.trim().toLowerCase()));

  function openSheet() {
    setSearch("");
    setDraftWhole(isWholeCity);
    setDraftAreas(selectedAreas);
    setOpen(true);
  }

  function toggleDraftArea(name: string, idx: number) {
    if (!multi) {
      onToggleArea?.(name, idx);
      setOpen(false);
      return;
    }
    setDraftWhole(false);
    setDraftAreas((cur) => {
      const next = cur.includes(name) ? cur.filter((x) => x !== name) : [...cur, name];
      if (next.length === 0) setDraftWhole(true);
      return next;
    });
  }

  function selectDraftWhole() {
    if (!multi) {
      onSelectWholeCity?.();
      setOpen(false);
      return;
    }
    setDraftWhole(true);
    setDraftAreas([]);
  }

  function commitDone() {
    setOpen(false);
    const nextAreas = draftWhole ? [] : draftAreas;
    if (onApply) {
      onApply(nextAreas);
      return;
    }
    if (nextAreas.length === 0) {
      onSelectWholeCity?.();
    } else {
      for (const name of nextAreas) {
        const idx = areas.findIndex((a) => a.name === name);
        if (idx >= 0) onToggleArea?.(name, idx);
      }
    }
  }

  const summary = isWholeCity
    ? `Whole of ${city}`
    : selectedAreas.length === 0
      ? `Select a location in ${city}`
      : selectedAreas.length === 1
        ? selectedAreas[0]
        : `${selectedAreas.length} locations in ${city}`;

  const doneLabel = draftWhole || draftAreas.length === 0
    ? `Done · Whole of ${city}`
    : `Done (${draftAreas.length} selected)`;

  return (
    <View style={{ gap: 6 }}>
      <T v="label">{label ?? `Select a location in ${city}`}</T>
      <Pressable
        onPress={openSheet}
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
                onPress={selectDraftWhole}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingHorizontal: 16,
                  paddingVertical: 14,
                  borderRadius: 18,
                  backgroundColor: (multi ? draftWhole : isWholeCity) ? colors.lime : colors.card,
                  borderWidth: (multi ? draftWhole : isWholeCity) ? 0 : 1,
                  borderColor: colors.line,
                }}
              >
                <T style={{ fontFamily: F.medium, fontSize: 15, color: (multi ? draftWhole : isWholeCity) ? colors.onLime : colors.ink }}>
                  Whole of {city}
                </T>
                {(multi ? draftWhole : isWholeCity) ? <Check size={18} strokeWidth={ICON.stroke} color={colors.onLime} /> : null}
              </Pressable>
            ) : null}

            {filtered.map(({ area, idx }) => {
              const active = multi ? !draftWhole && draftAreas.includes(area.name) : !isWholeCity && selectedAreas.includes(area.name);
              return (
                <Pressable
                  key={area.name}
                  onPress={() => toggleDraftArea(area.name, idx)}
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
        {multi ? <Btn label={doneLabel} tone="lime" onPress={commitDone} /> : null}
      </Sheet>
    </View>
  );
}
