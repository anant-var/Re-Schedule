import { useEffect, useRef, useState } from 'react';
import { Animated, Image, Platform, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';
import { formatDay, isRest, itemsOn, ledger, monday } from '../data/model';
import type { PlannerProps } from '../data/model';
import { Button, Field, Heading, Icon, IconButton, Row, Segments, Sheet, c, f, s } from '../components/ui';
import { crops, harvest, plant, settleGarden, spendWater } from '../data/garden-data';
import type { Bed, Crop, GardenData, Scene } from '../data/garden-data';

const pictures = {
  Sprouts: require('../../../assets/garden/Sprouts.png'),
  Harvest: require('../../../assets/garden/Harvest.png'),
  Wilt: require('../../../assets/garden/Wilt.png'),
  Return: require('../../../assets/garden/Return.png'),
  Pip: require('../../../assets/garden/Pip.png'),
  Rain: require('../../../assets/garden/Rain.png'),
};
const positions = [[14, 103], [111, 103], [14, 145], [111, 145]];
type Commit = (next: GardenData, message?: string) => boolean;
type Picked = { slot: number; crop: Crop; progress: Animated.Value };

function condition(b: Bed) {
  if (b.stage === 'Lost') return 'Ready to replant';
  if (!b.crop) return 'Empty';
  if (b.dry >= 2) return b.dry >= 3 ? 'Wilting' : 'Dry';
  return b.stage;
}

// Match the illustration’s 192 × 208 grid. Keep the landscape still and draw the saved beds over it.
function Vegetable({ crop }: { crop: Crop }) {
  if (crop === 'Carrot') return <>
    <Path fill="#ed7023" d="M4 7h8v4h-2v2H9v2H7v-2H6v-2H4z" />
    <Path fill="#ffbd46" d="M5 8h4v2H5z" />
    <Path fill="#377838" d="M2 2h4v3h1V1h2v4h1V2h4v3h-2v2H4V5H2z" />
  </>;
  if (crop === 'Lettuce') return <>
    <Path fill="#357641" d="M1 5h14v7h-3v2H4v-2H1z" />
    <Path fill="#8bc441" d="M2 4h3V2h6v2h3v5h-3v2H5V9H2z" />
    <Path fill="#dfec86" d="M5 3h5v2H5z" />
  </>;
  return <>
    <Path fill={crop === 'Tomato' ? '#be4334' : '#cc641d'} d="M3 4h10v2h2v6h-2v2H3v-2H1V6h2z" />
    <Path fill={crop === 'Tomato' ? '#fe5336' : '#ff9b2b'} d="M3 5h9v2h1v3h-2v2H3z" />
    <Path fill="#ffde6a" d="M4 7h3v2H4z" />
    <Path fill="#38773a" d="M7 1h5v2H9v2h2v1H4V4h3z" />
  </>;
}

function Plot({ bed }: { bed: Bed }) {
  return <Svg width="100%" height="100%" viewBox="0 0 70 39" preserveAspectRatio="none">
    <Path fill="#abd453" d="M0 0h70v39H0z" />
    <Path fill="#703e31" d="M1 6h68v32H1z" />
    <Path fill="#f6b959" d="M2 7h66v29H2z" />
    <Path fill={bed.dry >= 2 ? '#c28d5b' : '#9d5435'} d="M4 9h62v25H4z" />
    <Path fill="#793e2c" d="M7 16h56v4H7zM7 28h56v4H7z" />
    {bed.crop && bed.stage !== 'Lost' && [0, 1, 2, 3, 4, 5, 6, 7].map(i =>
      <G key={i} x={5 + (i % 4) * 15} y={3 + Math.floor(i / 4) * 12}>
        {bed.dry >= 3 ? <Path fill="#e8c371" d="M2 9h4v2H4v2H2zm4-2h2v3h4v2H8v4H6z" /> :
          bed.stage === 'Seed' ? <Path fill="#ffc977" d="M6 13h4v2H6z" /> :
          bed.stage === 'Sprout' ? <Path fill="#abd939" d="M2 9h4v2h2V9h2V7h4v4h-4v2H8v3H6v-4H2z" /> :
          <Vegetable crop={bed.crop!} />}
      </G>)}
    {bed.fenced && <Path fill="#ffda9c" stroke="#844828" strokeWidth={1}
      d="M1 28h68v4H1zM6 25h4v13H6zM24 25h4v13h-4zM42 25h4v13h-4zM60 25h4v13h-4z" />}
  </Svg>;
}

function HarvestArc({ picked, scale }: { picked: Picked; scale: number }) {
  const { progress } = picked;
  const [x, y] = positions[picked.slot];
  return <Animated.View style={{
    position: 'absolute', left: (x + 26) * scale, top: (y + 8) * scale,
    opacity: progress.interpolate({ inputRange: [0, 0.87, 1], outputRange: [1, 1, 0] }),
    transform: [
      { translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [0, (62 - x) * scale] }) },
      { translateY: progress.interpolate({ inputRange: [0, 0.32, 0.6, 1], outputRange: [0, -19 * scale, -11 * scale, (169 - y) * scale] }) },
    ],
  }} pointerEvents="none">
    <Svg width={16 * scale} height={16 * scale} viewBox="0 0 16 16"><Vegetable crop={picked.crop} /></Svg>
  </Animated.View>;
}

function Landscape({ scene, garden, select, picked }: {
  scene: Scene; garden: GardenData; select: (slot: number) => void; picked?: Picked;
}) {
  const [scale, setScale] = useState(2);
  return <View testID="garden-scene" style={styles.landscape} onLayout={e => setScale(e.nativeEvent.layout.width / 192)}>
    <Image source={pictures[scene === 'Pip' ? 'Harvest' : scene]} resizeMode="stretch" style={styles.image} accessible={false} />
    {garden.started && garden.beds.map((bed, slot) => {
      const [x, y] = positions[slot];
      return <Pressable key={slot} accessibilityRole="button" onPress={() => select(slot)}
        accessibilityLabel={`Bed ${slot + 1}, ${bed.crop ?? ''} ${condition(bed)}${bed.fenced ? ', fenced' : ''}`}
        style={({ pressed }) => ({
          position: 'absolute', left: `${(x - 1) / 192 * 100}%`, top: `${(y - 6) / 208 * 100}%`,
          width: '36.46%', height: '18.75%', opacity: pressed ? 0.8 : 1,
        })}><Plot bed={bed} /></Pressable>;
    })}
    {garden.started && <View style={styles.basket} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 24 20">
        <Path fill="none" stroke="#71402e" strokeWidth="2" d="M5 10V6h2V4h2V2h6v2h2v2h2v4" />
        <Path fill="#71402e" d="M1 8h22v4h-2v6h-2v1H5v-1H3v-6H1z" />
        <Path fill="#efab4e" d="M2 9h20v2H2zM5 12h3v5H5zM10 12h4v5h-4zM16 12h3v5h-3z" />
      </Svg>
    </View>}
    {scene === 'Pip' && <View style={styles.rabbit} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 17 14">
        <Path fill="#544037" d="M4 0h2v1h2V0h2v5h1v1h3v1h2v1h1v4h-2v1h-2v1H7v-1H5v1H3v-1H2v-1H1v-2H0V7h1V6h1V5h2z" />
        <Path fill="#fff7da" d="M5 1h1v3h2V2h1v4h2v1h2v1h1v3h-1v2H8v-2H6v1H4v1H3v-2H2v-1H1V8h1V7h1V6h2zM15 9h1v2h-1z" />
        <Path fill="#544037" d="M3 8h1v1H3z" />
        <Path fill="#eb8e82" d="M2 9h1v1H2zM5 2h1v2H5zM8 2h1v2H8z" />
      </Svg>
    </View>}
    {picked && <HarvestArc picked={picked} scale={scale} />}
  </View>;
}

function Toggle({ title, detail, value, change }: {
  title: string; detail: string; value: boolean; change: (on: boolean) => void;
}) {
  return <View style={[s.row, styles.toggle]}>
    <View style={styles.grow}><Text style={s.bold}>{title}</Text><Text style={s.small}>{detail}</Text></View>
    <Switch value={value} accessibilityLabel={title} accessibilityHint={detail} thumbColor={c.white}
      trackColor={{ false: '#869b90', true: c.action }} onValueChange={change} />
  </View>;
}

function Seeds({ garden, choose, selected }: { garden: GardenData; choose: (crop: Crop) => void; selected: Crop }) {
  return <View style={styles.group}>
    <Text style={s.bold}>Choose a seed</Text>
    <View style={styles.seeds} accessibilityRole="radiogroup" accessibilityLabel="Seeds">
      {crops.map(crop => <Pressable key={crop} accessibilityRole="radio" accessibilityLabel={`${crop}, ${garden.seeds[crop]} seeds`}
        accessibilityState={{ checked: selected === crop, disabled: !garden.seeds[crop] }}
        disabled={!garden.seeds[crop]} onPress={() => choose(crop)}
        style={({ pressed }) => [styles.seed, selected === crop && styles.selected,
          (!garden.seeds[crop] || pressed) && { opacity: 0.55 }]}>
        <Svg width={28} height={28} viewBox="0 0 16 16"><Vegetable crop={crop} /></Svg>
        <Text style={styles.caption}>{crop} ×{garden.seeds[crop]}</Text>
      </Pressable>)}
    </View>
  </View>;
}

function Setup({ garden, today, commit }: { garden: GardenData; today: string; commit: Commit }) {
  const [name, setName] = useState(garden.name);
  const [tree, setTree] = useState(garden.tree);
  const [crop, setCrop] = useState<Crop>('Carrot');
  const [submitted, setSubmitted] = useState(false);
  const valid = !!name.trim() && name.trim().length <= 36;
  return <>
    <View style={styles.group}>
      <Text style={s.heading}>Grow a garden with your habits</Text>
      <Text style={s.body}>Each check-in that earns points waters your garden at the end of the day. Even a Micro counts.</Text>
    </View>
    <Field label="Garden name" maxLength={36} value={name} onChangeText={setName} />
    {submitted && !valid && <Text accessibilityRole="alert" style={styles.error}>Give your garden a name of 1 to 36 characters.</Text>}
    <View style={styles.group}>
      <Text style={s.bold}>Choose an apple sapling</Text>
      <Segments label="Apple variety" options={['Gala', 'Honeycrisp', 'Fuji']} value={tree} onChange={setTree} />
    </View>
    <Seeds garden={garden} selected={crop} choose={setCrop} />
    <Button label="Plant my garden" onPress={() => {
      setSubmitted(true);
      if (valid) commit(plant({ ...garden, name: name.trim(), tree }, today, 0, crop, false), 'Your first seed is planted.');
    }} />
  </>;
}

function GardenCare({ garden, commit }: { garden: GardenData; commit: Commit }) {
  const [name, setName] = useState(garden.name);
  const [visitor, setVisitor] = useState(garden.visitor);
  const [submitted, setSubmitted] = useState(false);
  const valid = [name, visitor].every(text => text.trim() && text.trim().length <= 36);
  return <>
    <View style={styles.group}>
      <Text style={s.heading}>What grows with you</Text>
      <Text style={s.body}>The first watering each day tends all four beds. Extras go in the barrel, up to three. Your trees and memories always stay.</Text>
    </View>
    <View>
      <Toggle title="Wildlife visits" detail={garden.visitor + ' may visit when carrots are ripe.'} value={garden.wildlife}
        change={wildlife => commit({ ...garden, wildlife })} />
      <Toggle title="Protect crops" detail="Prevent drying and keep visitors out of the beds." value={garden.protected}
        change={protect => commit({ ...garden, protected: protect })} />
      <Toggle title="Gentle mode" detail="Plants can wilt, but won’t die." value={garden.gentle}
        change={gentle => commit({ ...garden, gentle })} />
    </View>
    <View style={styles.note}>
      <Text style={s.bold}>Rest days protect the garden</Text>
      <Text style={s.small}>Only missed days with a fixed habit or daily limit count toward drying. Your beds dry after two misses and wilt after three.
        {!garden.gentle && ' After four, one plant may turn into compost and a seed.'}</Text>
    </View>
    <Field label="Garden name" maxLength={36} value={name} onChangeText={setName} />
    <Field label="Rabbit’s name" maxLength={36} value={visitor} onChangeText={setVisitor} />
    {submitted && !valid && <Text accessibilityRole="alert" style={styles.error}>Use 1 to 36 characters for each name.</Text>}
    <Button label="Save names" onPress={() => {
      setSubmitted(true);
      if (valid) commit({ ...garden, name: name.trim(), visitor: visitor.trim() }, 'Garden names saved.');
    }} />
  </>;
}

function Journal({ garden, commit }: { garden: GardenData; commit: Commit }) {
  const [onlyPinned, setOnlyPinned] = useState(false);
  const memories = garden.memories.filter(memory => !onlyPinned || memory.pinned);
  const { rings, visits } = garden;
  return <>
    <View style={styles.group}>
      <Text style={s.heading}>{garden.name}</Text>
      <Text style={s.body}>{rings} active {rings === 1 ? 'week' : 'weeks'} · {visits} {visits === 1 ? 'visit' : 'visits'} from {garden.visitor}</Text>
      <Text style={s.small}>{garden.tree} apple tree · {rings >= 8 ? 'In fruit' : rings >= 4 ? 'In bloom' : rings ? 'In leaf' : 'Sapling'}</Text>
    </View>
    <Segments label="Garden memories" options={['All memories', 'Favourites']}
      value={onlyPinned ? 'Favourites' : 'All memories'} onChange={v => setOnlyPinned(v === 'Favourites')} />
    {memories.length === 0 && <Text style={s.body}>Tap the heart beside a memory to keep it here.</Text>}
    {memories.map((memory, index) => <View style={[s.row, styles.memory]} key={index}>
      <Image source={pictures[memory.scene]} style={styles.thumbnail} accessible={false} />
      <View style={styles.grow}>
        <Text style={s.bold}>{memory.title}</Text>
        <Text style={s.small}>{formatDay(memory.day)} · {memory.detail}</Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityState={{ selected: !!memory.pinned }}
        accessibilityLabel={(memory.pinned ? 'Unfavourite ' : 'Favourite ') + memory.title}
        style={({ pressed }) => [styles.heart, memory.pinned && styles.selected, pressed && { opacity: 0.65 }]}
        onPress={() => commit({ ...garden, memories: garden.memories.map(m => m === memory ? { ...m, pinned: !m.pinned } : m) })}>
        <Icon name="heart" color={memory.pinned ? c.action : c.muted} />
      </Pressable>
    </View>)}
  </>;
}

function BedDetail({ garden, slot, today, commit, pick, close, toToday }: {
  garden: GardenData; slot: number; today: string; commit: Commit;
  pick: (slot: number) => void; close: () => void; toToday: () => void;
}) {
  const bed = garden.beds[slot];
  const [crop, setCrop] = useState<Crop>(bed.crop ?? crops.find(seed => garden.seeds[seed] > 0) ?? 'Carrot');
  const [compost, setCompost] = useState(garden.compost > 0);
  const empty = !bed.crop || bed.stage === 'Lost';
  const dry = bed.dry >= 2;
  const canWater = garden.water > 0 && garden.tended !== today;
  return <Sheet title={`Bed ${slot + 1} · ${condition(bed)}`} onClose={close}>
    {empty ? <>
      {bed.stage === 'Lost' && <Text style={s.body}>Your {bed.crop?.toLowerCase()} left a seed and compost. Compost gives the next seed a head start.</Text>}
      <Seeds garden={garden} selected={crop} choose={setCrop} />
      {garden.compost > 0 && <Toggle title="Use compost" detail="Start with a sprout." value={compost} change={setCompost} />}
      <Button label={`Plant ${crop.toLowerCase()}`} disabled={!garden.seeds[crop]} onPress={() => {
        const next = plant(garden, today, slot, crop, compost);
        if (next !== garden && commit(next, crop + ' planted.')) close();
      }} />
    </> : <>
      <Text style={s.heading}>{bed.crop}</Text>
      <Text style={s.body}>{dry ? 'Water this bed to bring it back. Even a Micro check-in earns water at day close.' :
        bed.stage === 'Ripe' ? 'Harvest one vegetable and get a seed back.' :
        bed.stage === 'Seed' ? 'Water once to see a sprout. Water the next day for a harvest.' : 'One more watering until harvest.'}</Text>
      {bed.stage === 'Ripe' && !dry ?
        <Button label={'Harvest ' + bed.crop?.toLowerCase()} onPress={() => pick(slot)} /> :
        canWater ? <Button label={`Use rainwater (${garden.water} left)`} onPress={() => {
          if (commit(spendWater(garden, today), 'All beds watered.')) close();
        }} /> : <Button label="See today’s habits" onPress={toToday} />}
    </>}
    <Toggle title="Fence this bed" detail="Keep rabbits out of this bed." value={bed.fenced}
      change={fenced => commit({ ...garden, beds: garden.beds.map((b, i) => i === slot ? { ...b, fenced } : b) })} />
  </Sheet>;
}

function GardenVisit({ garden, today, commit, select, pick, go, pending, resting }: {
  garden: GardenData; today: string; commit: Commit; select: (slot: number) => void;
  pick: (slot: number) => void; go: PlannerProps['go']; pending: number; resting: boolean;
}) {
  const { beds, water, basket, visitor } = garden;
  const lost = beds.findIndex(b => b.stage === 'Lost');
  const dry = beds.findIndex(b => b.stage !== 'Lost' && b.dry >= 2);
  const ripe = beds.findIndex(b => b.stage === 'Ripe');
  const empty = beds.findIndex(b => !b.crop);
  const latest = garden.memories[0];
  const news = latest.day === today && ['Pip', 'Return', 'Rain', 'Harvest'].includes(latest.scene);
  const title = lost >= 0 ? 'A space for new growth' : dry >= 0 ? `Bed ${dry + 1} needs water` :
    news ? latest.title : ripe >= 0 ? 'Ready to harvest' : garden.name;
  const detail = lost >= 0 ? `Bed ${lost + 1} has a free seed and compost for a new plant.` :
    dry >= 0 ? 'A single check-in can revive the garden at day close.' :
    news ? latest.detail + '.' : ripe >= 0 ? `Your ${beds[ripe].crop?.toLowerCase()} is ready in bed ${ripe + 1}.` :
    'Choose a bed in the picture to check its growth, plant a seed or add a fence.';
  const canWater = water > 0 && garden.tended !== today && beds.some(b => b.crop && b.stage !== 'Lost' && (b.stage !== 'Ripe' || b.dry >= 2));
  return <>
    <View style={styles.group}>
      <Text style={s.heading}>{title}</Text>
      <Text style={s.body}>{detail}</Text>
      <Text style={s.small}>{pending > 0 ? `${pending} ${pending === 1 ? 'watering' : 'waterings'} pending until day close.` :
        garden.tended === today ? 'Watered today from the barrel.' : resting ? 'Your garden is safe while you rest.' :
          'Each credited check-in earns one watering.'}</Text>
    </View>
    <View style={styles.actions}>
      {lost >= 0 ? <Button label="Replant" style={styles.action} onPress={() => select(lost)} /> :
        dry >= 0 ? <Button label="Tend this bed" style={styles.action} onPress={() => select(dry)} /> :
        ripe >= 0 ? <Button label={'Harvest ' + beds[ripe].crop?.toLowerCase()} style={styles.action} onPress={() => pick(ripe)} /> :
        empty >= 0 ? <Button label="Plant a seed" style={styles.action} onPress={() => select(empty)} /> :
        <Button label="Today’s habits" style={styles.action} onPress={() => go('today')} />}
      <Button label="My journal" variant="secondary" style={styles.action} onPress={() => go('journal')} />
    </View>
    <View style={styles.note}>
      <View style={s.between}>
        <Text style={s.bold}>{garden.tree} apple tree</Text>
        <Text style={s.small}>{garden.rings} {garden.rings === 1 ? 'ring' : 'rings'}</Text>
      </View>
      <Text style={s.small}>One ring per active week. Leaves in week 1, blossoms in week 4 and apples in week 8.</Text>
    </View>
    <View>
      <Row icon="droplet" title={`Rain barrel · ${water} of 3`} detail={canWater ? 'Use one watering on all beds' : 'Extra waterings are saved at day close.'}
        onPress={canWater ? () => commit(spendWater(garden, today), 'All beds watered.') : undefined} />
      <Row icon="heart" title={visitor + '’s feeder'}
        detail={garden.feeder ? 'One carrot reserved for the next visit.' : basket.Carrot ? 'Leave one carrot from the basket' : 'Harvest a carrot to leave a snack.'}
        onPress={!garden.feeder && basket.Carrot > 0 ? () => commit({
          ...garden, feeder: true, basket: { ...basket, Carrot: basket.Carrot - 1 },
        }, 'Carrot set aside for ' + visitor + '.') : undefined} />
    </View>
    <View style={styles.group}>
      <Text style={s.heading}>My basket</Text>
      <View style={styles.seeds}>
        {crops.map(crop => <View key={crop} style={styles.stock}>
          <Svg width={24} height={24} viewBox="0 0 16 16"><Vegetable crop={crop} /></Svg>
          <Text style={s.small}>{crop} ×{basket[crop]}</Text>
        </View>)}
      </View>
      {garden.compost > 0 && <Text style={s.small}>Compost ×{garden.compost}</Text>}
    </View>
  </>;
}

export default function Garden({ state, today, save, page, go, wide, reduced }: PlannerProps) {
  const garden = state.garden;
  const [slot, select] = useState<number>();
  const [picked, setPicked] = useState<Picked>();
  const lastAttempt = useRef<GardenData | undefined>(undefined);
  const waterings = new Map<string, number>();
  for (const { day, delta } of ledger(state, today).changes) {
    if (delta === 2 && day >= garden.nextDay) waterings.set(day, (waterings.get(day) ?? 0) + 1);
  }
  const pending = waterings.get(today) ?? 0;
  const due = garden.started && garden.nextDay < today;
  function settle() {
    const next = settleGarden(garden, today, waterings, day => !isRest(state, day) &&
      itemsOn(state, day).some(item => item.kind === 'habit' || item.kind === 'limit'), monday);
    if (next !== garden) save({ ...state, garden: next });
  }
  useEffect(() => {
    if (due && lastAttempt.current !== garden) {
      lastAttempt.current = garden;
      settle();
    }
  });
  function commit(next: GardenData, message?: string) {
    return save({ ...state, garden: next }, message);
  }
  function pick(index: number) {
    const next = harvest(garden, today, index);
    const crop = garden.beds[index].crop;
    if (!crop || next === garden || !commit(next, crop + ' harvested. One seed saved.')) return;
    select(undefined);
    // Run only on a newly saved harvest. Opening the journal or changing motion settings never replays it.
    if (!reduced) {
      const progress = new Animated.Value(0);
      setPicked({ slot: index, crop, progress });
      Animated.timing(progress, { toValue: 1, duration: 260, useNativeDriver: Platform.OS !== 'web' })
        .start(() => setPicked(current => current?.progress === progress ? undefined : current));
    }
  }
  if (due) return <>
    <Heading title="My garden" back={() => go('progress')} />
    <Text style={s.body}>Checking your garden since {formatDay(garden.nextDay)}…</Text>
    <Button label="Retry garden update" onPress={settle} />
  </>;
  const settings = <IconButton name="settings" label="Garden care" onPress={() => go('care')} />;
  if (garden.started && page === 'care') return <>
    <Heading title="Garden care" back={() => go('garden')} />
    <GardenCare garden={garden} commit={commit} />
  </>;
  if (garden.started && page === 'journal') return <>
    <Heading title="Garden journal" back={() => go('garden')} right={settings} />
    <Journal garden={garden} commit={commit} />
  </>;
  const latest = garden.memories[0];
  const scene = garden.beds.some(b => b.dry >= 2) ? 'Wilt' :
    latest?.day === today ? latest.scene : garden.beds.some(b => b.stage === 'Ripe') ? 'Harvest' : 'Sprouts';
  return <>
    <Heading title="My garden" back={() => go('progress')} right={garden.started ? settings : undefined} />
    <View style={wide ? styles.columns : styles.stack}>
      <View style={wide ? styles.grow : styles.bleed}>
        <Landscape scene={scene} garden={garden} select={select} picked={reduced ? undefined : picked} />
      </View>
      <View style={[styles.stack, wide && styles.grow]}>
        {garden.started ? <GardenVisit {...{ garden, today, commit, select, pick, go, pending }} resting={isRest(state, today)} /> :
          <Setup {...{ garden, today, commit }} />}
      </View>
    </View>
    {slot !== undefined && <BedDetail {...{ garden, today, slot, commit, pick }}
      close={() => select(undefined)} toToday={() => { select(undefined); go('today'); }} />}
  </>;
}

const styles = StyleSheet.create({
  grow: { flex: 1, minWidth: 0 },
  columns: { flexDirection: 'row', alignItems: 'flex-start', gap: 32 },
  stack: { gap: 20 },
  group: { gap: 8 },
  bleed: { marginHorizontal: -20 },
  landscape: { aspectRatio: 192 / 208, width: '100%', maxWidth: 460, alignSelf: 'center', overflow: 'hidden' },
  image: { width: '100%', height: '100%' },
  basket: { position: 'absolute', top: '83%', left: '43.75%', width: '12.5%', height: '9.61%' },
  rabbit: { position: 'absolute', top: '56.25%', left: '37.5%', width: '8.86%', height: '6.73%' },
  note: { gap: 6, backgroundColor: c.pale, borderRadius: 16, padding: 16 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  action: { flexGrow: 1, flexBasis: 130 },
  toggle: { paddingVertical: 14, borderBottomWidth: 1, borderColor: c.line },
  memory: { gap: 12, borderRadius: 16, borderWidth: 1, borderColor: c.line, backgroundColor: c.white, padding: 8 },
  thumbnail: { width: 68, height: 74, borderRadius: 7 },
  heart: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', borderRadius: 12, borderWidth: 1, borderColor: 'transparent' },
  seeds: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  seed: { flexGrow: 1, flexBasis: 75, alignItems: 'center', justifyContent: 'center', gap: 4,
    backgroundColor: c.white, paddingVertical: 10, borderWidth: 1, borderColor: c.line, borderRadius: 12 },
  selected: { backgroundColor: c.pale, borderColor: c.action },
  stock: { alignItems: 'center', gap: 4, flexGrow: 1, flexBasis: 76 },
  caption: { color: c.ink, fontFamily: f.medium, fontSize: 12 },
  error: { color: c.red, fontFamily: f.medium, fontSize: 14 },
});
