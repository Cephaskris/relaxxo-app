import React from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { useTheme } from "@/components/ThemeProvider";
import { F, ICON } from "@/lib/theme";

export type NavItem = { name: string; label: string; Icon?: React.ComponentType<{ size?: number; strokeWidth?: number; color?: string }>; initials?: string; badge?: number };

// Floating rounded bar of circles (reference 2): active = lime, others = white, last = avatar.
export function makeFloatingNav(items: NavItem[]) {
  return function FloatingNav({ state, navigation }: BottomTabBarProps) {
    const insets = useSafeAreaInsets();
    const { colors } = useTheme();
    const compact = items.length >= 6;
    const btnSize = compact ? 50 : 64;
    const barHeight = compact ? 66 : 80;
    const iconSize = compact ? 22 : 26;
    return (
      <View
        pointerEvents="box-none"
        style={{ position: "absolute", left: 0, right: 0, bottom: Math.max(insets.bottom, 12) + 4, alignItems: "center" }}
      >
        <View
          style={{
            height: barHeight,
            borderRadius: barHeight / 2,
            backgroundColor: colors.nav,
            borderWidth: 1,
            borderColor: colors.line,
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: compact ? 8 : 8,
            gap: compact ? 6 : 10,
            shadowColor: "#000000",
            shadowOpacity: 0.22,
            shadowRadius: 22,
            shadowOffset: { width: 0, height: 8 },
            elevation: 6,
          }}
        >
          {items.map((item) => {
            const index = state.routes.findIndex((r) => r.name === item.name);
            if (index < 0) return null;
            const focused = state.index === index;
            const onPress = () => {
              const ev = navigation.emit({ type: "tabPress", target: state.routes[index].key, canPreventDefault: true });
              if (!focused && !ev.defaultPrevented) navigation.navigate(state.routes[index].name);
            };
            const isAvatar = !!item.initials;
            return (
              <Pressable
                key={item.name}
                onPress={onPress}
                accessibilityRole="tab"
                accessibilityLabel={item.badge && item.badge > 0 ? `${item.label}, ${item.badge} unread` : item.label}
                accessibilityState={{ selected: focused }}
                style={{
                  width: btnSize,
                  height: btnSize,
                  borderRadius: btnSize / 2,
                  backgroundColor: focused ? colors.lime : isAvatar ? colors.brand : colors.card,
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: isAvatar ? 2.5 : 0,
                  borderColor: focused ? colors.onLime : "#FFFFFF",
                  position: "relative",
                }}
              >
                {isAvatar ? (
                  <Text style={{ fontFamily: F.medium, fontSize: compact ? 14 : 17, color: focused ? colors.onLime : colors.onBrand }}>{item.initials}</Text>
                ) : item.Icon ? (
                  <item.Icon size={iconSize} strokeWidth={ICON.stroke} color={focused ? colors.onLime : colors.ink} />
                ) : null}
                {item.badge && item.badge > 0 ? (
                  <View
                    pointerEvents="none"
                    style={{
                      position: "absolute",
                      top: -2,
                      right: -2,
                      minWidth: 20,
                      height: 20,
                      paddingHorizontal: 5,
                      borderRadius: 10,
                      backgroundColor: focused ? "#FFFFFF" : colors.lime,
                      borderWidth: 2,
                      borderColor: colors.nav,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: F.semibold,
                        fontSize: 11,
                        lineHeight: 13,
                        color: focused ? colors.lime : colors.onLime,
                      }}
                    >
                      {item.badge > 99 ? "99+" : item.badge}
                    </Text>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </View>
    );
  };
}

export function initialsOf(name?: string | null) {
  if (!name) return "Me";
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "Me";
}
