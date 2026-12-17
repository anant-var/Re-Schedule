import { shiftDay } from '../../shared/domain';

export const crops = ['Carrot', 'Tomato', 'Lettuce', 'Pumpkin'] as const;
export type Crop = typeof crops[number];
export type Scene = 'Sprouts' | 'Harvest' | 'Rain' | 'Wilt' | 'Return' | 'Pip';
export type Bed = { crop?: Crop; stage: 'Seed' | 'Sprout' | 'Ripe' | 'Lost'; dry: number; fenced: boolean };
type Memory = { day: string; scene: Scene; title: string; detail: string; pinned?: boolean };

export type GardenData = {
  started: boolean; name: string; tree: string; visitor: string;
  gentle: boolean; protected: boolean; wildlife: boolean;
  beds: Bed[]; seeds: Record<Crop, number>; basket: Record<Crop, number>;
  water: number; compost: number; feeder: boolean; visits: number; rings: number;
  nextDay: string; tended?: string; ringWeek?: string; memories: Memory[];
};

export function createGarden(today: string): GardenData {
  return {
    started: false, name: 'Willowbrook', tree: 'Gala', visitor: 'Pip',
    gentle: true, protected: false, wildlife: true,
    beds: Array.from({ length: 4 }, () => ({ stage: 'Seed', dry: 0, fenced: false })),
    seeds: { Carrot: 4, Tomato: 2, Lettuce: 2, Pumpkin: 2 },
    basket: { Carrot: 0, Tomato: 0, Lettuce: 0, Pumpkin: 0 },
    water: 0, compost: 0, feeder: false, visits: 0, rings: 0, nextDay: today, memories: [],
  };
}

// Every action yields a single snapshot for the planner to commit with its journal.
function copy(g: GardenData): GardenData {
  return { ...g, beds: g.beds.map(b => ({ ...b })), basket: { ...g.basket }, seeds: { ...g.seeds }, memories: [...g.memories] };
}

export function plant(current: GardenData, day: string, slot: number, crop: Crop, compost: boolean) {
  const g = copy(current);
  const b = g.beds[slot];
  if ((b.crop && b.stage !== 'Lost') || !g.seeds[crop] || (compost && !g.compost)) return current;
  const replanting = b.stage === 'Lost';
  g.seeds[crop]--;
  if (compost) g.compost--;
  g.beds[slot] = { crop, stage: compost ? 'Sprout' : 'Seed', dry: 0, fenced: b.fenced };
  g.memories.unshift({
    day, scene: replanting ? 'Return' : 'Sprouts',
    title: !g.started ? 'My first garden' : replanting ? 'A fresh start' : 'A new seed',
    detail: !g.started ? `${g.tree} apple tree and a ${crop.toLowerCase()} seed` :
      `${crop} ${compost ? 'sprout' : 'seed'} in bed ${slot + 1}`,
  });
  if (!g.started) {
    g.started = true;
    g.nextDay = day;
  }
  return g;
}

export function harvest(current: GardenData, day: string, slot: number) {
  const { crop, stage, dry, fenced } = current.beds[slot];
  if (!crop || stage !== 'Ripe' || dry >= 2) return current;
  const g = copy(current);
  g.beds[slot] = { stage: 'Seed', dry: 0, fenced };
  g.basket[crop]++;
  g.seeds[crop]++;
  g.memories.unshift({ day, scene: 'Harvest', title: `${crop} harvest`, detail: 'One in the basket and one seed saved' });
  return g;
}

function tend(g: GardenData, day: string) {
  g.tended = day;
  const recovery = g.beds.some(b => b.dry >= 2 && b.stage !== 'Lost');
  for (const b of g.beds) {
    if (!b.crop || b.stage === 'Lost') continue;
    b.dry = 0;
    b.stage = b.stage === 'Seed' ? 'Sprout' : 'Ripe';
  }
  if (recovery) g.memories.unshift({ day, scene: 'Return', title: 'Fresh growth', detail: 'The dry beds recovered with water' });
}

export function spendWater(current: GardenData, day: string) {
  if (current.water < 1 || current.tended === day ||
      !current.beds.some(b => b.crop && b.stage !== 'Lost' && (b.stage !== 'Ripe' || b.dry >= 2))) return current;
  const g = copy(current);
  g.water--;
  tend(g, day);
  g.memories.unshift({ day, scene: 'Rain', title: 'Rainwater for the beds', detail: 'One watering from the barrel' });
  return g;
}

function visit(g: GardenData, day: string) {
  const ripe = g.beds.filter(b => b.crop === 'Carrot' && b.stage === 'Ripe' && b.dry < 2);
  if (!g.wildlife || (!g.feeder && !ripe.length)) return;
  const snack = ripe.find(b => !b.fenced);
  let detail = 'Tiny paw prints by the fence';
  if (g.feeder) {
    g.feeder = false;
    detail = 'A carrot from the feeder';
  } else if (!g.protected && ripe.length > 1 && snack) {
    snack.crop = undefined;
    snack.stage = 'Seed';
    snack.dry = 0;
    g.seeds.Carrot++;
    detail = 'One carrot shared and a seed left behind';
  }
  g.visits++;
  g.memories.unshift({ day, scene: 'Pip', title: `${g.visitor} ${g.visits === 1 ? 'found the garden' : 'came back'}`, detail });
}

// Only closed days produce supplies. The cursor also prevents rerolling visits on refresh.
export function settleGarden(
  current: GardenData, today: string, waterings: ReadonlyMap<string, number>,
  hasFixedPlan: (day: string) => boolean, monday: (day: string) => string,
) {
  if (!current.started || current.nextDay >= today) return current;
  const g = copy(current);
  let lost = false;
  for (let day = g.nextDay; day < today; day = shiftDay(day, 1)) {
    const count = waterings.get(day) ?? 0;
    if (count > 0) {
      const watered = g.tended === day;
      if (!watered) tend(g, day);
      g.water = Math.min(3, g.water + count - (watered ? 0 : 1));
      const week = monday(day);
      if (week !== g.ringWeek) {
        g.ringWeek = week;
        g.rings++;
        const title = ({ 1: 'The first leaves', 4: 'Apple blossoms', 8: 'The first apples' } as Record<number, string>)[g.rings];
        if (title) g.memories.unshift({ day, scene: 'Sprouts', title, detail: `${g.tree} apple tree · Week ${g.rings}` });
      }
    } else if (!g.protected && g.tended !== day && hasFixedPlan(day)) {
      for (const b of g.beds) {
        if (!b.crop || b.stage === 'Lost') continue;
        b.dry = Math.min(4, b.dry + 1);
        if (b.dry === 4 && !lost && !g.gentle) {
          b.stage = 'Lost';
          g.compost++;
          g.seeds[b.crop]++;
          lost = true;
          g.memories.unshift({ day, scene: 'Wilt', title: 'A space for new growth', detail: `${b.crop} seed and compost saved` });
        }
      }
    }
  }
  g.nextDay = today;
  if (!lost) visit(g, today);
  return g;
}
