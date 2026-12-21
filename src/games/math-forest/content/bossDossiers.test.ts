import test from 'node:test';
import assert from 'node:assert/strict';
import {BOSS_DOSSIERS, getBossDossier} from './bossDossiers';

test('all 40 bosses (b01..b40) have unique, non-empty, distinct dossiers', () => {
  const expectedIds = Array.from({length: 40}, (_, i) => `b${String(i + 1).padStart(2, '0')}`);
  assert.equal(Object.keys(BOSS_DOSSIERS).length, 40);

  const stories = new Set<string>();
  const strengths = new Set<string>();
  const weaknesses = new Set<string>();
  const likes = new Set<string>();
  const dislikes = new Set<string>();
  const funFacts = new Set<string>();

  for (const id of expectedIds) {
    const dossier = getBossDossier(id);
    assert.ok(dossier, `missing dossier for ${id}`);
    assert.equal(dossier.id, id);
    assert.ok(dossier.story.trim().length > 20, `${id} story too short`);
    assert.ok(dossier.strength.trim().length > 5, `${id} strength too short`);
    assert.ok(dossier.weakness.trim().length > 5, `${id} weakness too short`);
    assert.ok(dossier.likes.trim().length > 5, `${id} likes too short`);
    assert.ok(dossier.dislikes.trim().length > 5, `${id} dislikes too short`);
    assert.ok(dossier.funFact.trim().length > 10, `${id} funFact too short`);

    assert.ok(!stories.has(dossier.story), `duplicate story on ${id}`);
    assert.ok(!strengths.has(dossier.strength), `duplicate strength on ${id}`);
    assert.ok(!weaknesses.has(dossier.weakness), `duplicate weakness on ${id}`);
    assert.ok(!likes.has(dossier.likes), `duplicate likes on ${id}`);
    assert.ok(!dislikes.has(dossier.dislikes), `duplicate dislikes on ${id}`);
    assert.ok(!funFacts.has(dossier.funFact), `duplicate funFact on ${id}`);

    stories.add(dossier.story);
    strengths.add(dossier.strength);
    weaknesses.add(dossier.weakness);
    likes.add(dossier.likes);
    dislikes.add(dossier.dislikes);
    funFacts.add(dossier.funFact);
  }
});
