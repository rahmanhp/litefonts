/**
 * The platforms with a package, in the order of the picker. `id` is in the URL of their setup page (`/setup/android`) and
 * names its MDX file. Client components import this file, so keep it small.
 */
export const PLATFORMS = [
  { id: "web", label: "Web" },
  { id: "apple", label: "iOS, iPadOS, and macOS" },
  { id: "android", label: "Android" },
  { id: "windows", label: "Windows" },
  { id: "react-native", label: "React Native and Expo" },
] as const;

export type PlatformId = (typeof PLATFORMS)[number]["id"];

export const isPlatform = (value: string | undefined): value is PlatformId => PLATFORMS.some(({ id }) => id === value);

/** The platform of a URL, or null on a page that is the same for all of them. */
export function platformOf(pathname: string | null): PlatformId | null {
  const [, section, platform] = pathname?.split("/") ?? [];
  return section === "setup" && isPlatform(platform) ? platform : null;
}

/** The last platform someone looked at, kept for a year. A cookie, because `vercel.json` reads it to open `/setup`. Lite uses the same name. */
export const PLATFORM_COOKIE = "liteds-platform";
