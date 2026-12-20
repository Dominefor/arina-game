import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHRONICLE_MILESTONE_NIGHTS,
  FOREST_CHRONICLE_CHAPTERS,
  computeUnlockedChronicles,
  getChronicleChapterByNight,
  isChronicleChapterUnlocked,
} from './forestChronicle';
import {BOSS_MILESTONE_BY_NIGHT} from '../games/math-forest/content/bossChronicles';
import {BOSS_MONSTERS} from '../games/math-forest/content/biomesAndMonsters';

test('Forest Chronicle has exactly 12 chapters on the required milestone nights', () => {
  const expectedNights = [1, 5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 99];
  assert.deepEqual(CHRONICLE_MILESTONE_NIGHTS, expectedNights);
  assert.equal(FOREST_CHRONICLE_CHAPTERS.length, 12);

  const bossIds = new Set(BOSS_MONSTERS.map((b) => b.id));
  const seenNights = new Set<number>();

  FOREST_CHRONICLE_CHAPTERS.forEach((ch, idx) => {
    assert.equal(ch.chapter, idx + 1);
    assert.equal(ch.night, expectedNights[idx]);
    assert.ok(!seenNights.has(ch.night));
    seenNights.add(ch.night);
    assert.ok(ch.emoji.trim().length > 0, `Chapter ${ch.chapter} missing emoji`);
    assert.ok(ch.title.trim().length >= 5, `Chapter ${ch.chapter} missing title`);
    assert.ok(ch.teaser.trim().length >= 10, `Chapter ${ch.chapter} missing teaser`);
    assert.ok(ch.text.trim().length >= 100, `Chapter ${ch.chapter} text too short`);
    assert.ok(bossIds.has(ch.bossId), `Chapter ${ch.chapter} bossId ${ch.bossId} not found`);

    const milestone = BOSS_MILESTONE_BY_NIGHT[ch.night];
    assert.ok(milestone, `Missing boss milestone for chronicle night ${ch.night}`);
    assert.equal(milestone.bossId, ch.bossId);
    assert.equal(milestone.chronicleText, ch.text);
  });

  // Night 85 stays in boss milestones even though Chronicle has 12 chapters
  assert.equal(BOSS_MILESTONE_BY_NIGHT[85]?.bossId, 'b15');
  assert.equal(getChronicleChapterByNight(85), undefined);
});

test('computeUnlockedChronicles auto-unlocks already completed nights without losing saved ones', () => {
  // Brand new player on Night 1 has passed 0 nights
  assert.deepEqual(computeUnlockedChronicles(1, []), []);
  assert.equal(isChronicleChapterUnlocked(1, 1, []), false);

  // After winning Night 1 (now on Night 2), chapter 1 unlocks
  assert.deepEqual(computeUnlockedChronicles(2, []), [1]);
  assert.equal(isChronicleChapterUnlocked(1, 2, []), true);
  assert.equal(isChronicleChapterUnlocked(5, 2, []), false);

  // Existing save migrated at Night 16 automatically sees chapters 1, 5, 10, 15
  assert.deepEqual(computeUnlockedChronicles(16, []), [1, 5, 10, 15]);

  // Explicitly unlocked chapter is preserved even if nightsSurvived hasn't exceeded it
  assert.deepEqual(computeUnlockedChronicles(5, [5]), [1, 5]);
  assert.equal(isChronicleChapterUnlocked(5, 5, [5]), true);

  // After beating Night 99 (nightsSurvived = 100), all 12 chapters are unlocked
  assert.deepEqual(computeUnlockedChronicles(100, []), [1, 5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 99]);
});
