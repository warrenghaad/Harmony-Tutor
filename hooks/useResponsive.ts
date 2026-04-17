import { Platform, useWindowDimensions } from "react-native";

export type Breakpoint = "mobile" | "tablet" | "desktop" | "wide";

export function useResponsive() {
  const { width, height } = useWindowDimensions();
  const isWeb = Platform.OS === "web";

  const breakpoint: Breakpoint =
    width >= 1400 ? "wide" : width >= 1024 ? "desktop" : width >= 700 ? "tablet" : "mobile";

  const isMobile = breakpoint === "mobile";
  const isTablet = breakpoint === "tablet";
  const isDesktop = breakpoint === "desktop" || breakpoint === "wide";
  const isTabletOrLarger = !isMobile;

  const contentMaxWidth = isWeb
    ? breakpoint === "wide"
      ? 1280
      : breakpoint === "desktop"
        ? 1100
        : breakpoint === "tablet"
          ? 760
          : width
    : width;

  const contentPadding = isDesktop ? 32 : isTablet ? 24 : 20;

  return {
    width,
    height,
    breakpoint,
    isMobile,
    isTablet,
    isDesktop,
    isTabletOrLarger,
    isWeb,
    contentMaxWidth,
    contentPadding,
  };
}
