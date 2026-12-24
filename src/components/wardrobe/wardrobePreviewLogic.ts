import {getItemById} from '../../data/wardrobeCatalog';
import type {AvatarConfig, CatalogItem} from '../../types/game';

export interface PreviewUnownedSummary {
  /** Every unowned item currently shown on the avatar preview */
  allUnowned: CatalogItem[];
  /** Unowned items that can be bought with diamonds (not quest-locked) */
  purchasable: CatalogItem[];
  /** Unowned items locked behind quests/achievements */
  locked: CatalogItem[];
  /** Total diamond cost for all purchasable tried-on items */
  totalPrice: number;
}

const AVATAR_KEYS: Array<keyof AvatarConfig> = [
  'skinTone',
  'hairStyle',
  'hairColor',
  'faceExpr',
  'outfit',
  'headAccessory',
  'backItem',
  'weapon',
  'pet',
];

export function getPreviewUnownedSummary(
  previewLook: AvatarConfig,
  ownedItems: string[]
): PreviewUnownedSummary {
  const ownedSet = new Set(ownedItems);
  const seenIds = new Set<string>();
  const allUnowned: CatalogItem[] = [];
  const purchasable: CatalogItem[] = [];
  const locked: CatalogItem[] = [];
  let totalPrice = 0;

  for (const key of AVATAR_KEYS) {
    const itemId = previewLook[key];
    if (!itemId || ownedSet.has(itemId) || seenIds.has(itemId)) continue;
    const item = getItemById(itemId);
    if (!item) continue;
    seenIds.add(item.id);
    allUnowned.push(item);
    if (item.unlockHint) {
      locked.push(item);
    } else {
      purchasable.push(item);
      totalPrice += Math.max(0, item.price);
    }
  }

  return {
    allUnowned,
    purchasable,
    locked,
    totalPrice,
  };
}

export function applyPreviewItem(
  previewLook: AvatarConfig,
  item: Pick<CatalogItem, 'category' | 'id'>
): AvatarConfig {
  return {
    ...previewLook,
    [item.category]: item.id,
  };
}

export function resetUnownedFromPreview(
  previewLook: AvatarConfig,
  equippedAvatar: AvatarConfig,
  ownedItems: string[]
): AvatarConfig {
  const ownedSet = new Set(ownedItems);
  const next: AvatarConfig = {...previewLook};
  for (const key of AVATAR_KEYS) {
    if (!ownedSet.has(next[key])) {
      next[key] = equippedAvatar[key];
    }
  }
  return next;
}
