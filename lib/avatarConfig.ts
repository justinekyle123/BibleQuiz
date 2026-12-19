import type {
  AccessoryStyle,
  AvatarConfig,
  HairStyle,
  HatStyle,
  OutfitStyle,
  PropStyle,
} from './types';

export const DEFAULT_AVATAR: AvatarConfig = {
  skinTone: '#F1C29B',
  hairStyle: 'curls',
  hairColor: '#3B2418',
  outfitStyle: 'tunic',
  outfitColor: '#4C33C4',
  accentColor: '#F59E0B',
  hat: 'halo',
  accessory: 'scarf',
  prop: 'bible',
  pedestalColor: '#2A215A',
};

export const AVATAR_STORAGE_KEY = 'selahquest_avatar_v1';
export const GUEST_STATS_STORAGE_KEY = 'selahquest_guest_stats_v1';

export const SKIN_TONES = [
  { label: 'Porcelain', value: '#FDE2CC' },
  { label: 'Warm Sand', value: '#F1C29B' },
  { label: 'Olive', value: '#D69C72' },
  { label: 'Honey', value: '#B87A50' },
  { label: 'Chestnut', value: '#8C5230' },
  { label: 'Espresso', value: '#5B3420' },
];

export const HAIR_STYLES: { id: HairStyle; label: string }[] = [
  { id: 'curls', label: 'Curly Crop' },
  { id: 'short', label: 'Classic Short' },
  { id: 'flowing', label: 'Flowing' },
  { id: 'braids', label: 'Twin Braids' },
  { id: 'tuft', label: 'Hero Tuft' },
  { id: 'bald', label: 'Smooth' },
];

export const HAIR_COLORS = [
  { label: 'Ink Black', value: '#1D1821' },
  { label: 'Dark Roast', value: '#3B2418' },
  { label: 'Amber Brown', value: '#7A4222' },
  { label: 'Golden Flax', value: '#D4A149' },
  { label: 'Copper', value: '#B44B2A' },
  { label: 'Silver Sage', value: '#CBD5E1' },
  { label: 'Royal Plum', value: '#6D28D9' },
  { label: 'Sky Indigo', value: '#2563EB' },
];

export const OUTFIT_STYLES: { id: OutfitStyle; label: string }[] = [
  { id: 'tunic', label: 'Explorer Tunic' },
  { id: 'robe', label: 'Scribe Robe' },
  { id: 'shepherd', label: 'Shepherd Coat' },
  { id: 'royal', label: 'Royal Mantle' },
  { id: 'scholar', label: 'Scholar Cape' },
  { id: 'armor', label: 'Light Armor' },
];

export const OUTFIT_COLORS = [
  { label: 'Royal Indigo', value: '#4C33C4' },
  { label: 'Cobalt Sea', value: '#2563EB' },
  { label: 'Olive Grove', value: '#16A34A' },
  { label: 'Ruby Cloak', value: '#DC2626' },
  { label: 'Warm Gold', value: '#D97706' },
  { label: 'Ivory Linen', value: '#ECE8DF' },
  { label: 'Teal River', value: '#0D9488' },
  { label: 'Night Slate', value: '#1E293B' },
];

export const ACCENT_COLORS = [
  { label: 'Gold', value: '#F59E0B' },
  { label: 'Pearl', value: '#F8FAFC' },
  { label: 'Coral', value: '#FB7185' },
  { label: 'Mint', value: '#34D399' },
  { label: 'Sky', value: '#38BDF8' },
  { label: 'Crimson', value: '#B91C1C' },
];

export const HAT_STYLES: { id: HatStyle; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'halo', label: 'Golden Halo' },
  { id: 'crown', label: 'Royal Crown' },
  { id: 'laurel', label: 'Olive Laurel' },
  { id: 'headwrap', label: 'Desert Wrap' },
  { id: 'wizard', label: 'Star Hat' },
  { id: 'celestial', label: 'Celestial Crown' },
];

export const ACCESSORY_STYLES: { id: AccessoryStyle; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'glasses', label: 'Round Glasses' },
  { id: 'scarf', label: 'Sash Scarf' },
  { id: 'cloak', label: 'Back Cape' },
  { id: 'wings', label: 'Feather Wings' },
  { id: 'necklace', label: 'Gold Medallion' },
  { id: 'radiant', label: 'Radiant Wings' },
];

export const PROP_STYLES: { id: PropStyle; label: string }[] = [
  { id: 'none', label: 'Empty Hand' },
  { id: 'bible', label: 'Golden Bible' },
  { id: 'staff', label: 'Shepherd Staff' },
  { id: 'lantern', label: 'Brass Lantern' },
  { id: 'harp', label: 'David Harp' },
  { id: 'olive', label: 'Olive Branch' },
  { id: 'dove', label: 'Peace Dove' },
  { id: 'scroll', label: 'Wisdom Scroll' },
];

export const PEDESTAL_COLORS = [
  { label: 'Twilight', value: '#2A215A' },
  { label: 'Marble', value: '#CBD5E1' },
  { label: 'Emerald', value: '#115E59' },
  { label: 'Sandstone', value: '#92400E' },
  { label: 'Royal Plum', value: '#581C87' },
  { label: 'Ocean', value: '#1E3A8A' },
  { label: 'Solar Gold', value: '#D97706' },
];

export const PRESET_AVATARS: { name: string; config: AvatarConfig }[] = [
  {
    name: 'Psalms Harpist',
    config: {
      skinTone: '#D69C72',
      hairStyle: 'curls',
      hairColor: '#3B2418',
      outfitStyle: 'royal',
      outfitColor: '#4C33C4',
      accentColor: '#F59E0B',
      hat: 'crown',
      accessory: 'cloak',
      prop: 'harp',
      pedestalColor: '#581C87',
    },
  },
  {
    name: 'Wise Scribe',
    config: {
      skinTone: '#F1C29B',
      hairStyle: 'short',
      hairColor: '#CBD5E1',
      outfitStyle: 'scholar',
      outfitColor: '#1E293B',
      accentColor: '#38BDF8',
      hat: 'none',
      accessory: 'glasses',
      prop: 'bible',
      pedestalColor: '#1E3A8A',
    },
  },
  {
    name: 'Galilee Guide',
    config: {
      skinTone: '#B87A50',
      hairStyle: 'flowing',
      hairColor: '#1D1821',
      outfitStyle: 'shepherd',
      outfitColor: '#0D9488',
      accentColor: '#F8FAFC',
      hat: 'headwrap',
      accessory: 'scarf',
      prop: 'staff',
      pedestalColor: '#115E59',
    },
  },
  {
    name: 'Messenger',
    config: {
      skinTone: '#FDE2CC',
      hairStyle: 'braids',
      hairColor: '#D4A149',
      outfitStyle: 'robe',
      outfitColor: '#ECE8DF',
      accentColor: '#F59E0B',
      hat: 'halo',
      accessory: 'wings',
      prop: 'dove',
      pedestalColor: '#2A215A',
    },
  },
  {
    name: 'Lantern Keeper',
    config: {
      skinTone: '#8C5230',
      hairStyle: 'tuft',
      hairColor: '#1D1821',
      outfitStyle: 'armor',
      outfitColor: '#DC2626',
      accentColor: '#F59E0B',
      hat: 'laurel',
      accessory: 'cloak',
      prop: 'lantern',
      pedestalColor: '#92400E',
    },
  },
];

const HEX_RE = /^#[0-9a-fA-F]{6}$/;

export function sanitizeAvatarConfig(raw: Partial<AvatarConfig> | null | undefined): AvatarConfig {
  const safeHex = (val: unknown, fallback: string) =>
    typeof val === 'string' && HEX_RE.test(val) ? val : fallback;
  const safePick = <T extends string>(val: unknown, list: readonly T[], fallback: T): T =>
    typeof val === 'string' && (list as readonly string[]).includes(val) ? (val as T) : fallback;

  return {
    skinTone: safeHex(raw?.skinTone, DEFAULT_AVATAR.skinTone),
    hairStyle: safePick(raw?.hairStyle, HAIR_STYLES.map((h) => h.id), DEFAULT_AVATAR.hairStyle),
    hairColor: safeHex(raw?.hairColor, DEFAULT_AVATAR.hairColor),
    outfitStyle: safePick(raw?.outfitStyle, OUTFIT_STYLES.map((o) => o.id), DEFAULT_AVATAR.outfitStyle),
    outfitColor: safeHex(raw?.outfitColor, DEFAULT_AVATAR.outfitColor),
    accentColor: safeHex(raw?.accentColor, DEFAULT_AVATAR.accentColor),
    hat: safePick(raw?.hat, HAT_STYLES.map((h) => h.id), DEFAULT_AVATAR.hat),
    accessory: safePick(raw?.accessory, ACCESSORY_STYLES.map((a) => a.id), DEFAULT_AVATAR.accessory),
    prop: safePick(raw?.prop, PROP_STYLES.map((p) => p.id), DEFAULT_AVATAR.prop),
    pedestalColor: safeHex(raw?.pedestalColor, DEFAULT_AVATAR.pedestalColor),
  };
}

export function randomAvatarConfig(): AvatarConfig {
  const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
  const baseHats = HAT_STYLES.filter((h) => h.id !== 'celestial');
  const baseAccessories = ACCESSORY_STYLES.filter((a) => a.id !== 'radiant');
  const baseProps = PROP_STYLES.filter((p) => p.id !== 'scroll');
  const basePedestals = PEDESTAL_COLORS.filter((p) => p.value !== '#D97706');
  return {
    skinTone: pick(SKIN_TONES).value,
    hairStyle: pick(HAIR_STYLES).id,
    hairColor: pick(HAIR_COLORS).value,
    outfitStyle: pick(OUTFIT_STYLES).id,
    outfitColor: pick(OUTFIT_COLORS).value,
    accentColor: pick(ACCENT_COLORS).value,
    hat: pick(baseHats).id,
    accessory: pick(baseAccessories).id,
    prop: pick(baseProps).id,
    pedestalColor: pick(basePedestals).value,
  };
}
