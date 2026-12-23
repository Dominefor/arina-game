import type {
  ContentPack,
  ExpeditionConfig,
  FactStat,
  MathOperation,
  QuestionFormat,
  SrsFactEntry,
} from '../../types/game';
import {pickRandomLogicProblem} from './content/logicProblems';
import {SRS_DUE_WAVE_CHANCE, getDueSrsFacts, parseFactKey} from './srsLogic';

export interface MathProblem {
  id: string;
  prompt: string;
  format: QuestionFormat;
  operation: MathOperation;
  isAttention: boolean;
  isWordProblem?: boolean;
  tableNumber?: number;
  factKey?: string;
  correctAnswer: string;
  choices: string[];
  inputKind: 'number' | 'operator' | 'boolean';
  hintTitle: string;
  hintExplanation: string;
  visualGrid?: {rows: number; cols: number};
  divisionVisual?: {dividend: number; divisor: number; quotient: number};
  orderOpsSteps?: {
    ruleNote: string;
    step1: string;
    step2: string;
  };
  isRevanche?: boolean;
}

export function pickSmartTables(factStats: Record<string, FactStat>): number[] {
  const scores: Array<{table: number; score: number; attempts: number}> = [];
  for (let a = 2; a <= 9; a++) {
    let totalAtt = 0;
    let totalCorr = 0;
    for (let b = 2; b <= 9; b++) {
      const k1 = `${a}x${b}`;
      const k2 = `${b}x${a}`;
      const s1 = factStats[k1];
      const s2 = factStats[k2];
      if (s1) {
        totalAtt += s1.attempts;
        totalCorr += s1.correct;
      }
      if (s2 && k1 !== k2) {
        totalAtt += s2.attempts;
        totalCorr += s2.correct;
      }
    }
    const accuracy = totalAtt > 0 ? totalCorr / totalAtt : 0.55;
    // Lower accuracy or untested tricky tables (6,7,8,9) get priority
    const difficultyBias = a >= 6 ? 0.08 : 0;
    scores.push({table: a, score: accuracy - difficultyBias, attempts: totalAtt});
  }

  const hasData = scores.some((s) => s.attempts > 0);
  if (!hasData) {
    return [3, 4, 6, 7];
  }

  scores.sort((x, y) => x.score - y.score);
  return scores
    .slice(0, 4)
    .map((s) => s.table)
    .sort((a, b) => a - b);
}

export function parseCustomPackLines(lines: string[]): Array<{
  prompt: string;
  answer: string;
  isWordProblem: boolean;
}> {
  const parsed: Array<{prompt: string; answer: string; isWordProblem: boolean}> = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || !line.includes('=')) continue;
    const eqIndex = line.lastIndexOf('=');
    const left = line.slice(0, eqIndex).trim();
    const right = line.slice(eqIndex + 1).trim();
    if (!left || !right) continue;

    const formattedLeft = left.replace(/\*/g, '×').replace(/\//g, '÷');
    const isWordProblem = /[а-яА-Яa-zA-Z]{2,}/.test(left);
    const prompt = isWordProblem ? formattedLeft : `${formattedLeft} = ?`;
    parsed.push({
      prompt,
      answer: right,
      isWordProblem,
    });
  }
  return parsed;
}

export function buildNumberDistractors(
  correct: number,
  rng: () => number = Math.random,
  isMulOrDiv = false,
  factorA?: number,
  factorB?: number
): string[] {
  const candidates: number[] = [];

  // 1. Digit-swapped lookalike twin (e.g. 42 -> 24, 56 -> 65)
  if (correct >= 12 && correct <= 99) {
    const tens = Math.floor(correct / 10);
    const ones = correct % 10;
    if (ones !== 0 && ones !== tens) {
      candidates.push(ones * 10 + tens);
    }
  }

  // 2. Adjacent multiplication table traps (e.g. 6*7=42 -> 48, 36, 35, 49)
  if (factorA && factorB) {
    const tableNeighbors = [
      factorA * (factorB + 1),
      factorA * Math.max(1, factorB - 1),
      (factorA + 1) * factorB,
      Math.max(1, factorA - 1) * factorB,
      correct + 2,
      correct - 2,
    ];
    for (const val of tableNeighbors) {
      if (val > 0 && val !== correct) {
        candidates.push(val);
      }
    }
  }

  // 3. Lookalike same-tens / close offset distractors (e.g. 48 -> 46, 54, 38)
  const lookalikeOffsets = isMulOrDiv
    ? [2, -2, 6, -6, 4, -4, 10, -10, 1, -1]
    : [10, -10, 2, -2, 1, -1, 5, -5, 3, -3];
  for (const off of lookalikeOffsets) {
    const v = correct + off;
    if (v > 0 && v !== correct) {
      candidates.push(v);
    }
  }

  // Shuffle candidate pool softly while preserving high priority of traps
  const uniqueTraps = Array.from(new Set(candidates)).filter(
    (v) => v >= 0 && v !== correct
  );
  const set = new Set<number>([correct]);
  const topSlice = uniqueTraps.slice(0, 6);
  for (let i = topSlice.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [topSlice[i], topSlice[j]] = [topSlice[j], topSlice[i]];
  }
  for (const v of topSlice) {
    if (set.size >= 4) break;
    set.add(v);
  }
  for (const v of uniqueTraps) {
    if (set.size >= 4) break;
    set.add(v);
  }

  let fallback = correct + 1;
  while (set.size < 4) {
    if (!set.has(fallback)) set.add(fallback);
    fallback++;
  }

  const arr = Array.from(set).map(String);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function makeProblemId(rng: () => number): string {
  return `q_${Math.floor(rng() * 1e9).toString(36)}`;
}

export interface SmartMixContext {
  unlockedOps: MathOperation[];
  unlockedFormats: QuestionFormat[];
  isStrictWarmup?: boolean;
  isCustom?: boolean;
  maxTable?: 5 | 9;
  preferAttentionChance?: number;
  srsFacts?: Record<string, SrsFactEntry>;
  todayKey?: string;
  nightsSurvived?: number;
  allowOrderOpsMix?: boolean;
}

function buildOrderOpsChoices(
  correct: number,
  mandatoryTrap: number | undefined,
  extraTraps: number[],
  rng: () => number
): string[] {
  const chosen = new Set<number>([correct]);
  if (
    mandatoryTrap !== undefined &&
    Number.isInteger(mandatoryTrap) &&
    mandatoryTrap > 0 &&
    mandatoryTrap !== correct
  ) {
    chosen.add(mandatoryTrap);
  }

  for (const val of extraTraps) {
    if (chosen.size >= 4) break;
    if (Number.isInteger(val) && val > 0 && val !== correct) {
      chosen.add(val);
    }
  }

  const offsets = [2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 10, -10, 1, -1, 8, -8, 12];
  for (const off of offsets) {
    if (chosen.size >= 4) break;
    const candidate = correct + off;
    if (candidate > 0 && candidate !== correct) {
      chosen.add(candidate);
    }
  }

  let fallback = 1;
  while (chosen.size < 4) {
    if (!chosen.has(fallback) && fallback > 0) {
      chosen.add(fallback);
    }
    fallback++;
  }

  const arr = Array.from(chosen).map(String);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function generateOrderOpsProblem(
  nightsSurvived = 1,
  rng: () => number = Math.random
): MathProblem {
  const templateCount = nightsSurvived >= 20 ? 6 : 5;
  const tpl = Math.floor(rng() * templateCount);

  // 1. a + b × c (b, c in [2..9], a in [5..45])
  if (tpl === 0) {
    const b = 2 + Math.floor(rng() * 8);
    const c = 2 + Math.floor(rng() * 8);
    const a = 5 + Math.floor(rng() * 41);
    const prod = b * c;
    const answer = a + prod;
    const naiveTrap = (a + b) * c;
    return {
      id: makeProblemId(rng),
      prompt: `${a} + ${b} × ${c} = ?`,
      format: 'order-ops',
      operation: '×',
      isAttention: false,
      factKey: 'order:add_mul',
      correctAnswer: String(answer),
      choices: buildOrderOpsChoices(
        answer,
        naiveTrap,
        [answer + 2, answer - 2, prod + b, a + b + c],
        rng
      ),
      inputKind: 'number',
      hintTitle: 'Порядок действий',
      hintExplanation: `Сначала умножаем: ${b} × ${c} = ${prod}, затем складываем: ${a} + ${prod} = ${answer}.`,
      orderOpsSteps: {
        ruleNote: 'Сначала выполняем умножение (×) или деление (÷), а потом сложение (+) и вычитание (−)!',
        step1: `1) ${b} × ${c} = ${prod}`,
        step2: `2) ${a} + ${prod} = ${answer}`,
      },
    };
  }

  // 2. a − b × c (guaranteed a > b × c, result in [2..60])
  if (tpl === 1) {
    const b = 2 + Math.floor(rng() * 8);
    const c = 2 + Math.floor(rng() * 8);
    const prod = b * c;
    const answer = 2 + Math.floor(rng() * 59); // 2..60
    const a = prod + answer;
    const naiveTrap = a > b ? (a - b) * c : undefined;
    return {
      id: makeProblemId(rng),
      prompt: `${a} − ${b} × ${c} = ?`,
      format: 'order-ops',
      operation: '×',
      isAttention: false,
      factKey: 'order:sub_mul',
      correctAnswer: String(answer),
      choices: buildOrderOpsChoices(
        answer,
        naiveTrap,
        [answer + 4, answer - 4, answer + 10, Math.max(2, a - b - c)],
        rng
      ),
      inputKind: 'number',
      hintTitle: 'Порядок действий',
      hintExplanation: `Сначала умножаем: ${b} × ${c} = ${prod}, затем вычитаем: ${a} − ${prod} = ${answer}.`,
      orderOpsSteps: {
        ruleNote: 'Сначала выполняем умножение (×) или деление (÷), а потом сложение (+) и вычитание (−)!',
        step1: `1) ${b} × ${c} = ${prod}`,
        step2: `2) ${a} − ${prod} = ${answer}`,
      },
    };
  }

  // 3. a + b ÷ c (exact division: b = c × q, c, q in [2..9], a in [5..45])
  if (tpl === 2) {
    const c = 2 + Math.floor(rng() * 8);
    const q = 2 + Math.floor(rng() * 8);
    const b = c * q;
    const a = 5 + Math.floor(rng() * 41);
    const answer = a + q;
    const leftSum = a + b;
    const naiveExact = leftSum % c === 0 ? Math.floor(leftSum / c) : undefined;
    return {
      id: makeProblemId(rng),
      prompt: `${a} + ${b} ÷ ${c} = ?`,
      format: 'order-ops',
      operation: '÷',
      isAttention: false,
      factKey: 'order:add_div',
      correctAnswer: String(answer),
      choices: buildOrderOpsChoices(
        answer,
        naiveExact,
        [answer + c, Math.max(2, answer - 2), a + c, answer + 10],
        rng
      ),
      inputKind: 'number',
      hintTitle: 'Порядок действий',
      hintExplanation: `Сначала делим: ${b} ÷ ${c} = ${q}, затем складываем: ${a} + ${q} = ${answer}.`,
      orderOpsSteps: {
        ruleNote: 'Сначала выполняем умножение (×) или деление (÷), а потом сложение (+) и вычитание (−)!',
        step1: `1) ${b} ÷ ${c} = ${q}`,
        step2: `2) ${a} + ${q} = ${answer}`,
      },
    };
  }

  // 4. (a + b) × c (a + b in [4..12], c in [2..9])
  if (tpl === 3) {
    const sum = 4 + Math.floor(rng() * 9); // 4..12
    const a = 1 + Math.floor(rng() * (sum - 2));
    const b = sum - a;
    const c = 2 + Math.floor(rng() * 8);
    const answer = sum * c;
    const noParenTrap = a + b * c;
    return {
      id: makeProblemId(rng),
      prompt: `(${a} + ${b}) × ${c} = ?`,
      format: 'order-ops',
      operation: '×',
      isAttention: false,
      factKey: 'order:paren_add_mul',
      correctAnswer: String(answer),
      choices: buildOrderOpsChoices(
        answer,
        noParenTrap,
        [answer + c, Math.max(2, answer - c), a * c + b, answer + 2],
        rng
      ),
      inputKind: 'number',
      hintTitle: 'Скобки — главные!',
      hintExplanation: `Сначала считаем в скобках: ${a} + ${b} = ${sum}, затем умножаем: ${sum} × ${c} = ${answer}.`,
      orderOpsSteps: {
        ruleNote: 'Сначала выполняем действие в (скобках), а потом умножение (×) или деление (÷)!',
        step1: `1) ${a} + ${b} = ${sum}`,
        step2: `2) ${sum} × ${c} = ${answer}`,
      },
    };
  }

  // 5. (a − b) × c (a − b in [2..10], c in [2..9])
  if (tpl === 4) {
    const diff = 2 + Math.floor(rng() * 9); // 2..10
    const b = 2 + Math.floor(rng() * 13);
    const a = b + diff;
    const c = 2 + Math.floor(rng() * 8);
    const answer = diff * c;
    const extraTrap = a * c - b;
    return {
      id: makeProblemId(rng),
      prompt: `(${a} − ${b}) × ${c} = ?`,
      format: 'order-ops',
      operation: '×',
      isAttention: false,
      factKey: 'order:paren_sub_mul',
      correctAnswer: String(answer),
      choices: buildOrderOpsChoices(
        answer,
        undefined,
        [answer + c, Math.max(2, answer - c), extraTrap, answer + 4],
        rng
      ),
      inputKind: 'number',
      hintTitle: 'Скобки — главные!',
      hintExplanation: `Сначала считаем в скобках: ${a} − ${b} = ${diff}, затем умножаем: ${diff} × ${c} = ${answer}.`,
      orderOpsSteps: {
        ruleNote: 'Сначала выполняем действие в (скобках), а потом умножение (×) или деление (÷)!',
        step1: `1) ${a} − ${b} = ${diff}`,
        step2: `2) ${diff} × ${c} = ${answer}`,
      },
    };
  }

  // 6. Night 20+: (a + b) ÷ c (exact division: a + b = c × q, c, q in [2..9])
  const c = 2 + Math.floor(rng() * 8);
  const q = 2 + Math.floor(rng() * 8);
  const sum = c * q;
  const a = 1 + Math.floor(rng() * (sum - 2));
  const b = sum - a;
  return {
    id: makeProblemId(rng),
    prompt: `(${a} + ${b}) ÷ ${c} = ?`,
    format: 'order-ops',
    operation: '÷',
    isAttention: false,
    factKey: 'order:paren_add_div',
    correctAnswer: String(q),
    choices: buildOrderOpsChoices(
      q,
      undefined,
      [q + 2, Math.max(2, q - 1), c, q + 4],
      rng
    ),
    inputKind: 'number',
    hintTitle: 'Скобки — главные!',
    hintExplanation: `Сначала считаем в скобках: ${a} + ${b} = ${sum}, затем делим: ${sum} ÷ ${c} = ${q}.`,
    orderOpsSteps: {
      ruleNote: 'Сначала выполняем действие в (скобках), а потом умножение (×) или деление (÷)!',
      step1: `1) ${a} + ${b} = ${sum}`,
      step2: `2) ${sum} ÷ ${c} = ${q}`,
    },
  };
}

function getWeakFactors(
  factStats: Record<string, FactStat>,
  allowedTables: number[]
): Array<{a: number; b: number}> {
  const weak: Array<{a: number; b: number; acc: number}> = [];
  for (const a of allowedTables) {
    for (let b = 2; b <= 9; b++) {
      const s = factStats[`${a}x${b}`];
      if (s && s.attempts > 0) {
        const acc = s.correct / s.attempts;
        if (acc < 0.85) {
          weak.push({a, b, acc});
        }
      }
    }
  }
  weak.sort((x, y) => x.acc - y.acc);
  return weak.slice(0, 8).map(({a, b}) => ({a, b}));
}

export function generateProblem(
  config: ExpeditionConfig,
  factStats: Record<string, FactStat>,
  contentPacks: ContentPack[],
  rng: () => number = Math.random,
  mixContext?: SmartMixContext
): MathProblem {
  // Check if custom content pack is selected
  if (config.contentPackId) {
    const pack = contentPacks.find((p) => p.id === config.contentPackId);
    if (pack) {
      if (pack.mode === 'custom-lines' && pack.customLines && pack.customLines.length > 0) {
        const items = parseCustomPackLines(pack.customLines);
        if (items.length > 0) {
          const picked = items[Math.floor(rng() * items.length)];
          const numAns = Number(picked.answer);
          const isNumeric = !Number.isNaN(numAns) && /^\d+$/.test(picked.answer);
          const choices = isNumeric
            ? buildNumberDistractors(numAns, rng, true)
            : [picked.answer, 'Другое', 'Не знаю', '0'];
          return {
            id: makeProblemId(rng),
            prompt: picked.prompt,
            format: 'classic',
            operation: '×',
            isAttention: picked.isWordProblem,
            isWordProblem: picked.isWordProblem,
            correctAnswer: picked.answer,
            choices,
            inputKind: 'number',
            hintTitle: 'Подсказка из набора',
            hintExplanation: `Внимательно перечитай условие: правильный ответ — ${picked.answer}.`,
          };
        }
      } else if (pack.mode === 'rules' && pack.rules) {
        config = {
          ...config,
          operations: pack.rules.operations.length ? pack.rules.operations : config.operations,
          tables: pack.rules.tables.length ? pack.rules.tables : config.tables,
          addSubRange: pack.rules.addSubRange || config.addSubRange,
          formats: pack.rules.formats.length ? pack.rules.formats : config.formats,
          contentPackId: undefined,
        };
      }
    }
  }

  const baseOps = config.operations.length > 0 ? config.operations : (['×'] as MathOperation[]);
  const baseFormats = config.formats.length > 0 ? config.formats : (['classic'] as QuestionFormat[]);
  const maxTbl = mixContext?.isCustom ? 9 : mixContext?.maxTable ?? 9;
  const clampedConfigTables = (config.tables.length > 0 ? config.tables : [2, 3, 4, 5, 6, 7, 8, 9]).filter(
    (t) => t <= maxTbl
  );
  const tables = clampedConfigTables.length > 0 ? clampedConfigTables : [2, 3, 4, 5];

  // Dedicated targeted training run for top-3 tricky facts (+ mirror pairs!)
  if (config.focusFacts && config.focusFacts.length > 0) {
    const parsedPairs = config.focusFacts
      .map((k) => parseFactKey(k))
      .filter((p): p is {a: number; b: number} => p !== null);
    if (parsedPairs.length > 0) {
      const picked = parsedPairs[Math.floor(rng() * parsedPairs.length)];
      const swap = rng() < 0.5;
      const fa = swap ? picked.b : picked.a;
      const fb = swap ? picked.a : picked.b;
      const useDiv = config.operations.includes('÷') && rng() < 0.35;
      if (useDiv) {
        const dividend = fa * fb;
        const divisor = fa;
        const quotient = fb;
        return {
          id: makeProblemId(rng),
          prompt: `${dividend} ÷ ${divisor} = ?`,
          format: 'classic',
          operation: '÷',
          isAttention: false,
          tableNumber: divisor,
          factKey: `${Math.min(picked.a, picked.b)}x${Math.max(picked.a, picked.b)}`,
          correctAnswer: String(quotient),
          choices: buildNumberDistractors(quotient, rng, true, divisor, quotient),
          inputKind: 'number',
          hintTitle: 'Разделим поровну',
          hintExplanation: `Разделили ${dividend} кристалла поровну в ${divisor} корзинок → в каждой по ${quotient}! (${divisor} × ${quotient} = ${dividend})`,
          visualGrid: {rows: Math.min(divisor, 9), cols: Math.min(quotient, 9)},
          divisionVisual: {dividend, divisor, quotient},
        };
      }
      const product = fa * fb;
      const part1 = fa * 5;
      const part2 = fa * (fb - 5);
      return {
        id: makeProblemId(rng),
        prompt: `${fa} × ${fb} = ?`,
        format: 'classic',
        operation: '×',
        isAttention: false,
        tableNumber: fa,
        factKey: `${Math.min(picked.a, picked.b)}x${Math.max(picked.a, picked.b)}`,
        correctAnswer: String(product),
        choices: buildNumberDistractors(product, rng, true, fa, fb),
        inputKind: 'number',
        hintTitle: fb > 5 ? 'Секрет пятёрки' : 'Считаем группами',
        hintExplanation:
          fb > 5
            ? `${fa} × ${fb} = ${fa} × 5 + ${fa} × ${fb - 5} = ${part1} + ${part2} = ${product}`
            : `${fb} раз(а) по ${fa} — получается ровно ${product}.`,
        visualGrid: {rows: Math.min(fa, 9), cols: Math.min(fb, 9)},
      };
    }
  }

  // SRS spaced-repetition priority: up to ~28% of waves pull due tricky facts!
  if (
    mixContext &&
    !mixContext.isStrictWarmup &&
    !mixContext.isCustom &&
    mixContext.srsFacts &&
    mixContext.todayKey &&
    rng() < SRS_DUE_WAVE_CHANCE
  ) {
    const dueList = getDueSrsFacts(mixContext.srsFacts, mixContext.todayKey, tables);
    if (dueList.length > 0) {
      const pickDue = dueList[Math.floor(rng() * Math.min(dueList.length, 5))];
      const swap = rng() < 0.5;
      const fa = swap ? pickDue.b : pickDue.a;
      const fb = swap ? pickDue.a : pickDue.b;
      const useDiv =
        (baseOps.includes('÷') || mixContext.unlockedOps.includes('÷')) && rng() < 0.3;
      if (useDiv) {
        const dividend = fa * fb;
        const divisor = fa;
        const quotient = fb;
        return {
          id: makeProblemId(rng),
          prompt: `${dividend} ÷ ${divisor} = ?`,
          format: 'classic',
          operation: '÷',
          isAttention: false,
          tableNumber: divisor,
          factKey: `${Math.min(pickDue.a, pickDue.b)}x${Math.max(pickDue.a, pickDue.b)}`,
          correctAnswer: String(quotient),
          choices: buildNumberDistractors(quotient, rng, true, divisor, quotient),
          inputKind: 'number',
          hintTitle: 'Разделим поровну',
          hintExplanation: `Разделили ${dividend} кристалла поровну в ${divisor} корзинок → в каждой по ${quotient}! (${divisor} × ${quotient} = ${dividend})`,
          visualGrid: {rows: Math.min(divisor, 9), cols: Math.min(quotient, 9)},
          divisionVisual: {dividend, divisor, quotient},
        };
      }
      const product = fa * fb;
      const part1 = fa * 5;
      const part2 = fa * (fb - 5);
      return {
        id: makeProblemId(rng),
        prompt: `${fa} × ${fb} = ?`,
        format: 'classic',
        operation: '×',
        isAttention: false,
        tableNumber: fa,
        factKey: `${Math.min(pickDue.a, pickDue.b)}x${Math.max(pickDue.a, pickDue.b)}`,
        correctAnswer: String(product),
        choices: buildNumberDistractors(product, rng, true, fa, fb),
        inputKind: 'number',
        hintTitle: fb > 5 ? 'Секрет пятёрки' : 'Считаем группами',
        hintExplanation:
          fb > 5
            ? `${fa} × ${fb} = ${fa} × 5 + ${fa} × ${fb - 5} = ${part1} + ${part2} = ${product}`
            : `${fb} раз(а) по ${fa} — получается ровно ${product}.`,
        visualGrid: {rows: Math.min(fa, 9), cols: Math.min(fb, 9)},
      };
    }
  }

  const enableSmartMix = Boolean(mixContext && !mixContext.isStrictWarmup && !mixContext.isCustom);
  const bucketRoll = enableSmartMix ? rng() : 0.2;
  // 0..0.50 => preset theme / weak facts; 0.50..0.80 => unlocked mix; 0.80..1.00 => easy confidence
  const bucket: 'theme' | 'unlocked' | 'easy' =
    bucketRoll < 0.5 ? 'theme' : bucketRoll < 0.8 ? 'unlocked' : 'easy';

  let op: MathOperation = baseOps[Math.floor(rng() * baseOps.length)];
  let format: QuestionFormat = baseFormats[Math.floor(rng() * baseFormats.length)];

  if (enableSmartMix && bucket === 'unlocked' && mixContext) {
    if (mixContext.unlockedOps.length > 0) {
      op = mixContext.unlockedOps[Math.floor(rng() * mixContext.unlockedOps.length)];
    }
    if (mixContext.unlockedFormats.length > 0) {
      format = mixContext.unlockedFormats[Math.floor(rng() * mixContext.unlockedFormats.length)];
    }
  } else if (enableSmartMix && bucket === 'easy') {
    format = 'classic';
    if (baseOps.includes('×') || mixContext?.unlockedOps.includes('×')) {
      op = rng() < 0.6 && baseOps.includes('×') ? '×' : baseOps[Math.floor(rng() * baseOps.length)];
    }
  }

  // Хитрюга status effect: nudge toward attention / pattern problems when formats exist
  if (
    mixContext?.preferAttentionChance &&
    !mixContext.isStrictWarmup &&
    rng() < mixContext.preferAttentionChance
  ) {
    const attentionPool = mixContext.unlockedFormats.filter(
      (f) => f === 'find-operator' || f === 'true-false'
    );
    if (attentionPool.length > 0) {
      format = attentionPool[Math.floor(rng() * attentionPool.length)];
    } else if (mixContext.unlockedFormats.includes('missing')) {
      format = 'missing';
    }
  }

  // Explicit or mixed order-ops format handling
  const onlyOrderOps = baseFormats.length === 1 && baseFormats[0] === 'order-ops';
  if (onlyOrderOps) {
    return generateOrderOpsProblem(mixContext?.nightsSurvived ?? 1, rng);
  }

  // Once Порядок действий (Hall 7) is unlocked, smoothly mix into general runs (~15%, capped in BattleArena)
  if (
    enableSmartMix &&
    mixContext?.allowOrderOpsMix &&
    mixContext.unlockedFormats.includes('order-ops') &&
    config.presetId !== 'logic_stories' &&
    rng() < 0.15
  ) {
    return generateOrderOpsProblem(mixContext.nightsSurvived ?? 1, rng);
  }

  if (format === 'order-ops') {
    return generateOrderOpsProblem(mixContext?.nightsSurvived ?? 1, rng);
  }

  if (format === 'logic-life') {
    const logicProb = pickRandomLogicProblem(rng);
    return {
      id: makeProblemId(rng),
      prompt: logicProb.prompt,
      format: 'logic-life',
      operation: '×',
      isAttention: true,
      isWordProblem: true,
      correctAnswer: String(logicProb.answer),
      choices: buildNumberDistractors(logicProb.answer, rng, true),
      inputKind: 'number',
      hintTitle: 'Разбор задачи по шагам',
      hintExplanation: logicProb.explanation,
    };
  }

  let a = 0;
  let b = 0;
  let res = 0;
  let tableNumber: number | undefined;
  let factKey: string | undefined;

  if (op === '×') {
    const weakPairs = bucket === 'theme' ? getWeakFactors(factStats, tables) : [];
    if (bucket === 'easy') {
      const easyPool = tables.filter((t) => t <= 5);
      const src = easyPool.length > 0 ? easyPool : [2, 3, 5];
      a = src[Math.floor(rng() * src.length)];
      b = [2, 3, 4, 5][Math.floor(rng() * 4)];
    } else if (weakPairs.length > 0 && rng() < 0.55) {
      const pair = weakPairs[Math.floor(rng() * weakPairs.length)];
      a = pair.a;
      b = pair.b;
    } else {
      a = tables[Math.floor(rng() * tables.length)];
      const bCandidates = [2, 3, 4, 5, 6, 7, 8, 9];
      b = bCandidates[Math.floor(rng() * bCandidates.length)];
    }
    const displaySwap = rng() < 0.4;
    tableNumber = a;
    factKey = `${a}x${b}`;
    if (displaySwap) {
      const tmp = a;
      a = b;
      b = tmp;
    }
    res = a * b;
  } else if (op === '÷') {
    const easyDiv = tables.filter((t) => t <= 5);
    const divisorPool = bucket === 'easy' && easyDiv.length > 0 ? easyDiv : tables;
    const divisor = divisorPool[Math.floor(rng() * divisorPool.length)];
    const quotient = bucket === 'easy' ? 2 + Math.floor(rng() * 4) : 2 + Math.floor(rng() * 8);
    a = divisor * quotient;
    b = divisor;
    res = quotient;
    tableNumber = divisor;
    factKey = `${divisor}x${quotient}`;
  } else if (op === '+') {
    const max = bucket === 'easy' ? Math.min(30, config.addSubRange) : config.addSubRange;
    a = 3 + Math.floor(rng() * Math.max(10, Math.floor(max * 0.7)));
    b = 2 + Math.floor(rng() * Math.max(5, max - a));
    res = a + b;
  } else {
    // '-'
    const max = bucket === 'easy' ? Math.min(30, config.addSubRange) : config.addSubRange;
    a = 10 + Math.floor(rng() * Math.max(10, max - 10));
    b = 2 + Math.floor(rng() * Math.max(2, a - 1));
    res = a - b;
  }

  // Build hint
  let hintTitle = 'Разложим по шагам';
  let hintExplanation = `${a} ${op} ${b} = ${res}`;
  let visualGrid: {rows: number; cols: number} | undefined;
  let divisionVisual: {dividend: number; divisor: number; quotient: number} | undefined;

  if (op === '×') {
    visualGrid = {rows: Math.min(a, 9), cols: Math.min(b, 9)};
    if (b > 5) {
      const part1 = a * 5;
      const part2 = a * (b - 5);
      hintTitle = `Секрет пятёрки`;
      hintExplanation = `${a} × ${b} = ${a} × 5 + ${a} × ${b - 5} = ${part1} + ${part2} = ${res}`;
    } else {
      hintTitle = `Считаем группами`;
      hintExplanation = `${b} раз(а) по ${a} — получается ровно ${res}.`;
    }
  } else if (op === '÷') {
    visualGrid = {rows: Math.min(b, 9), cols: Math.min(res, 9)};
    divisionVisual = {dividend: a, divisor: b, quotient: res};
    hintTitle = 'Разделим поровну';
    hintExplanation = `Разделили ${a} кристалла поровну в ${b} корзинок → в каждой по ${res}! (${b} × ${res} = ${a})`;
  } else if (op === '+') {
    hintTitle = 'Удобный счёт';
    hintExplanation = `Сложи сначала десятки, потом единицы: ${a} + ${b} = ${res}.`;
  } else {
    hintTitle = 'Проверка сложением';
    hintExplanation = `Чтобы найти разность: ${res} + ${b} = ${a}, значит ${a} - ${b} = ${res}.`;
  }

  // Format question
  if (format === 'find-operator') {
    // Ensure operator is unambiguous (e.g. avoid 2+2 === 2*2)
    let safeA = a;
    let safeB = b;
    let safeRes = res;
    let safeOp = op;
    if (safeA === 2 && safeB === 2 && (safeOp === '+' || safeOp === '×')) {
      safeA = 3;
      safeRes = safeOp === '+' ? 5 : 6;
    }
    if (safeB === 1 && (safeOp === '×' || safeOp === '÷')) {
      safeB = 3;
      safeRes = safeOp === '×' ? safeA * 3 : safeA;
      if (safeOp === '÷') safeA = safeRes * 3;
    }
    return {
      id: makeProblemId(rng),
      prompt: `${safeA} [?] ${safeB} = ${safeRes}`,
      format: 'find-operator',
      operation: safeOp,
      isAttention: true,
      tableNumber,
      factKey,
      correctAnswer: safeOp,
      choices: ['+', '-', '×', '÷'],
      inputKind: 'operator',
      hintTitle: 'Подбери знак',
      hintExplanation: `Проверь знак «${safeOp}»: ${safeA} ${safeOp} ${safeB} = ${safeRes}.`,
      visualGrid,
      divisionVisual,
    };
  }

  if (format === 'true-false') {
    const isTrue = rng() < 0.5;
    let shownRes = res;
    if (!isTrue) {
      if (op === '×' && res >= 12) {
        const swapped = (res % 10) * 10 + Math.floor(res / 10);
        const adjacent = rng() < 0.5 ? a * (b + 1) : a * Math.max(2, b - 1);
        shownRes = res % 10 !== 0 && swapped !== res && rng() < 0.45 ? swapped : adjacent;
      } else {
        const shift = rng() < 0.5 ? (op === '×' ? tableNumber || 2 : 2) : -(op === '×' ? tableNumber || 2 : 2);
        shownRes = Math.max(1, res + (shift === 0 ? 3 : shift));
      }
      if (shownRes === res) shownRes = res + 2;
    }
    return {
      id: makeProblemId(rng),
      prompt: `${a} ${op} ${b} = ${shownRes}`,
      format: 'true-false',
      operation: op,
      isAttention: true,
      tableNumber,
      factKey,
      correctAnswer: isTrue ? 'Верно!' : 'Ловушка!',
      choices: ['Верно!', 'Ловушка!'],
      inputKind: 'boolean',
      hintTitle: isTrue ? 'Это правда!' : 'Монстр схитрил!',
      hintExplanation: `На самом деле ${a} ${op} ${b} = ${res}${isTrue ? ', всё верно!' : `, а не ${shownRes}!`}`,
      visualGrid,
      divisionVisual,
    };
  }

  if (format === 'missing') {
    const hideFirst = rng() < 0.5;
    if (hideFirst) {
      return {
        id: makeProblemId(rng),
        prompt: `? ${op} ${b} = ${res}`,
        format: 'missing',
        operation: op,
        isAttention: false,
        tableNumber,
        factKey,
        correctAnswer: String(a),
        choices: buildNumberDistractors(a, rng, op === '×' || op === '÷'),
        inputKind: 'number',
        hintTitle,
        hintExplanation,
        visualGrid,
        divisionVisual,
      };
    }
    return {
      id: makeProblemId(rng),
      prompt: `${a} ${op} ? = ${res}`,
      format: 'missing',
      operation: op,
      isAttention: false,
      tableNumber,
      factKey,
      correctAnswer: String(b),
      choices: buildNumberDistractors(b, rng, op === '×' || op === '÷'),
      inputKind: 'number',
      hintTitle,
      hintExplanation,
      visualGrid,
      divisionVisual,
    };
  }

  // Classic
  return {
    id: makeProblemId(rng),
    prompt: `${a} ${op} ${b} = ?`,
    format: 'classic',
    operation: op,
    isAttention: false,
    tableNumber,
    factKey,
    correctAnswer: String(res),
    choices: buildNumberDistractors(
      res,
      rng,
      op === '×' || op === '÷',
      op === '×' ? a : undefined,
      op === '×' ? b : undefined
    ),
    inputKind: 'number',
    hintTitle,
    hintExplanation,
    visualGrid,
    divisionVisual,
  };
}

export function normalizePromptKey(prompt: string): string {
  return prompt.replace(/\s+/g, ' ').trim().toLowerCase();
}

export function generateUniqueProblem(
  config: ExpeditionConfig,
  factStats: Record<string, FactStat>,
  contentPacks: ContentPack[],
  avoidPrompts: Iterable<string>,
  rng: () => number = Math.random,
  mixContext?: SmartMixContext
): MathProblem {
  const blocked = new Set<string>();
  for (const p of avoidPrompts) {
    blocked.add(normalizePromptKey(p));
  }
  let candidate = generateProblem(config, factStats, contentPacks, rng, mixContext);
  for (let attempt = 0; attempt < 18; attempt++) {
    if (!blocked.has(normalizePromptKey(candidate.prompt))) {
      return candidate;
    }
    candidate = generateProblem(config, factStats, contentPacks, rng, mixContext);
  }
  return candidate;
}

// Re-queue a missed problem 2..3 turns later as a "РЕВАНШ!"
export function scheduleRevanche(
  queue: MathProblem[],
  missed: MathProblem
): MathProblem[] {
  const revancheProblem: MathProblem = {
    ...missed,
    id: `${missed.id}_rev_${Date.now()}`,
    isRevanche: true,
  };
  const copy = [...queue];
  const insertAt = Math.min(copy.length, 2);
  copy.splice(insertAt, 0, revancheProblem);
  return copy;
}

/**
 * Smooth automatic progression from 4 crystals to manual keypad in story expeditions:
 * - Nights 1-3 (<3 wins): 0% keypad
 * - Nights 4-6 (3-5 wins): 20% keypad
 * - Nights 7-14 (6-14 wins): 35% keypad
 * - Night 15+ (15+ wins): 50% keypad
 */
export function getStoryKeypadTargetRatio(nightsSurvived: number, totalWins: number): number {
  const nights = Math.max(1, nightsSurvived || 1);
  const wins = Math.max(0, totalWins || 0);
  if (nights <= 3 && wins < 3) return 0;
  if (nights <= 6 && wins < 6) return 0.2;
  if (nights <= 14 && wins < 15) return 0.35;
  return 0.5;
}

function hashString01(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 1000) / 1000;
}

export function shouldUseKeypadForProblem(
  problem: Pick<MathProblem, 'id' | 'prompt' | 'inputKind' | 'isWordProblem' | 'operation' | 'format'> | undefined,
  config: Pick<ExpeditionConfig, 'answerMode' | 'isManualAnswerMode' | 'presetId'>,
  nightsSurvived: number,
  totalWins: number,
  isBossStage: boolean
): boolean {
  if (!problem || problem.inputKind !== 'number' || problem.isWordProblem) {
    return false;
  }

  // Respect explicit player choice in "Настроить" 100%
  if (config.isManualAnswerMode) {
    if (config.answerMode === 'keypad') return true;
    if (config.answerMode === 'crystals') return false;
    return isBossStage;
  }

  const ratio = getStoryKeypadTargetRatio(nightsSurvived, totalWins);
  if (ratio <= 0) return false;
  if (config.answerMode === 'keypad') return true;

  const isPriorityOp =
    problem.operation === '×' ||
    problem.operation === '÷' ||
    problem.format === 'order-ops';

  let effectiveThreshold = ratio;
  if (ratio === 0.2) {
    effectiveThreshold = isPriorityOp ? 0.24 : 0.1;
  } else if (ratio === 0.35) {
    effectiveThreshold = isPriorityOp ? 0.42 : 0.22;
  } else {
    // Night 15+ (50%+): prioritize × / ÷ / order-ops and guarantee >= 50% on boss
    effectiveThreshold = isBossStage
      ? isPriorityOp
        ? 0.62
        : 0.52
      : isPriorityOp
      ? 0.55
      : 0.4;
  }

  if (isBossStage && ratio >= 0.35 && config.presetId === 'night_deer_boss') {
    effectiveThreshold = Math.max(effectiveThreshold, 0.55);
  }

  const roll = hashString01(`${problem.id}|${problem.prompt}`);
  return roll < effectiveThreshold;
}
