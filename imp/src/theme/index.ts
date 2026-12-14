import tokens from '../../design/tokens.json';

// design/tokens.json is the single source of truth for the look.
export const colors = tokens.colors;
export const radius = tokens.radius;
export const blur = tokens.blur;
export const dock = tokens.dock;
export const space = tokens.spacing;

// Custom fonts on Android need one family per weight, so weights map to families.
export const font = {
  400: 'InterTight_400Regular',
  500: 'InterTight_500Medium',
  600: 'InterTight_600SemiBold',
  700: 'InterTight_700Bold',
  800: 'InterTight_800ExtraBold',
} as const;
export type FontWeight = keyof typeof font;

type TypeToken = { size: number; weight?: number; letterSpacing?: number; lineHeight?: number };
// tokens.json gives letterSpacing in em and lineHeight as a multiplier; RN wants px.
function textStyle(t: TypeToken, fallbackWeight: FontWeight = 400) {
  const weight = (t.weight ?? fallbackWeight) as FontWeight;
  return {
    fontFamily: font[weight],
    fontSize: t.size,
    ...(t.letterSpacing != null && { letterSpacing: t.letterSpacing * t.size }),
    ...(t.lineHeight != null && { lineHeight: Math.round(t.lineHeight * t.size) }),
  };
}

export const type = {
  profileName: textStyle(tokens.type.profileName),
  screenTitle: textStyle(tokens.type.screenTitle),
  tabBig: textStyle(tokens.type.tabBig),
  stat: textStyle(tokens.type.stat),
  body: textStyle(tokens.type.body),
  meta: textStyle(tokens.type.meta),
  pill: textStyle(tokens.type.pill),
  // Onboarding questions: big and bold like the profile name, a step down in size.
  question: textStyle({ size: 34, weight: 700, letterSpacing: -0.035, lineHeight: 1.05 }),
};

export const theme = { colors, radius, blur, dock, space, font, type };
