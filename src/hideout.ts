import { BUILDINGS, IMPLANTS, ITEMS, RARITIES, SHOP_OFFERS, SKILLS } from './progression.ts';
import type { Progression } from './progression.ts';
import type { AmmoId } from './combat.ts';

const TAB_LABELS = {
  build: 'Bygg',
  arsenal: 'Arsenal',
  character: 'Liv',
  pets: 'Följeslagare',
  journal: 'Journal',
};

type Tab = keyof typeof TAB_LABELS;
type Building = keyof typeof BUILDINGS;
type ItemKind = keyof typeof ITEMS;
type Skill = keyof typeof SKILLS;
type Resource = keyof Progression['state']['resources'];

const RESOURCES: Record<Resource, string> = {
  wood: 'Trä', stone: 'Sten', ore: 'Malm', scrap: 'Skrot', essence: 'Essens',
};

const BUILDING_DESCRIPTION: Record<Building, string> = {
  hearth: 'Röj gläntan och bygg en lägereld.',
  home: 'Bygg Livs stuga med ett tak över bädden.',
  forge: 'Tillverka vapen, delar och runor.',
  shop: 'Byt förnödenheter med återvändande expeditioner.',
  questboard: 'Samla fältrapporter och förbered nästa uppdrag.',
  stash: 'Förvara material och utrustning inför nästa försök.',
  hatchery: 'Kläck ägg och låt dina följeslagare växa.',
  ripperdoc: 'Förbered Liv för svårare expeditioner med teknologi.',
};

const SKILL_DESCRIPTION: Record<Skill, string> = {
  dash: 'Förbättra utrymmet för snabba undanmanövrer.',
  counter: 'Gör den tajmade pareringen till ett offensivt verktyg.',
  'dual-wield': 'Öppna vägen till ett snabbare avståndsbygge.',
  finisher: 'Öppna ett avslut när fiendens balans bryts.',
};

const ATTRIBUTE_LABELS = {
  strength: 'Styrka', agility: 'Smidighet', vitality: 'Uthållighet', precision: 'Precision',
};
const EQUIPMENT_LABELS = { melee: 'Närstrid', ranged: 'Distans', armor: 'Skydd' } as const;
const ITEM_MARKS: Record<keyof typeof ITEMS, string> = {
  katana: 'KAT', pistol: 'PST', shotgun: 'HAG', machinegun: 'KSP', launcher: 'RKT',
  armor: 'VST', 'ember-rune': 'ELD', 'frost-rune': 'IS', optic: 'SIK', magazine: 'MAG',
  barrel: 'PIP', wrap: 'LIN',
};
const AMMO_SETTINGS = 'noll.loadout.ammo';
const INVENTORY_PAGE_SIZE = 60;

export const AMMUNITION = {
  standard: { label: 'Standard', description: 'Vanliga projektiler med vapnets grundegenskaper.' },
  hollow: { label: 'Hålspets', description: 'Högre skada mot lätt skyddade mål.' },
  dumdum: { label: 'Dumdum', description: 'Mer balansskada mot oskyddade mål och sämre verkan mot rustning.' },
  armor: { label: 'Pansarbrytande', description: 'Tränger igenom mål och kringgår tung rustning.' },
  ice: { label: 'Is', description: 'Saktar ner träffade mål.' },
  fire: { label: 'Eld', description: 'Antänder träffade mål.' },
  poison: { label: 'Gift', description: 'Orsakar skada över tid.' },
  electric: { label: 'Elektrisk', description: 'Laddar träffen med elektricitet.' },
} satisfies Partial<Record<AmmoId, { label: string; description: string }>>;
type SelectableAmmo = keyof typeof AMMUNITION;

function isAmmo(value: unknown): value is SelectableAmmo {
  return typeof value === 'string' && Object.hasOwn(AMMUNITION, value);
}

function readAmmo(): Record<string, SelectableAmmo> {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(AMMO_SETTINGS) ?? '{}');
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {};
    return Object.fromEntries(Object.entries(saved).filter((entry): entry is [string, SelectableAmmo] => isAmmo(entry[1])));
  } catch {
    return {};
  }
}

type Attribute = keyof typeof ATTRIBUTE_LABELS;

type InventoryItem = Progression['state']['inventory']['items'][number];
type Pet = Progression['state']['pets'][number];

function keys<T extends object>(record: T): Array<keyof T> {
  return Object.keys(record) as Array<keyof T>;
}

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', value = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value) node.textContent = value;
  return node;
}

function costText(cost: Partial<Record<Resource, number>>): string {
  return keys(RESOURCES)
    .filter(resource => (cost[resource] ?? 0) > 0)
    .map(resource => `${cost[resource]} ${RESOURCES[resource].toLocaleLowerCase('sv-SE')}`)
    .join(' · ');
}

function section(title: string, description = '') {
  const view = element('section', 'hideout-section');
  view.append(element('h3', '', title));
  if (description) view.append(element('p', 'hideout-muted', description));
  return view;
}

function row(title: string, description: string, state = 'ready') {
  const view = element('article', 'hideout-item');
  view.dataset.state = state;
  const text = element('div');
  text.append(element('strong', '', title), element('span', 'hideout-detail', description));
  const actions = element('div', 'hideout-actions');
  view.append(text, actions);
  return { view, text, actions };
}

export class HideoutPanel {
  private root: HTMLElement;
  private progression: Progression;
  private onChange?: () => void;
  private activeTab: Tab = 'build';
  private message = '';
  private selectedItem = '';
  private inventoryPage = 0;
  private ammoByItem = readAmmo();

  constructor(root: HTMLElement, progression: Progression, onChange?: () => void) {
    this.root = root;
    this.progression = progression;
    this.onChange = onChange;
    root.classList.add('hideout-panel');
  }

  select(tab: Tab) {
    this.activeTab = tab;
    this.message = '';
    this.render();
  }

  activeAmmo(): SelectableAmmo {
    const id = this.progression.state.inventory.equipped.ranged;
    const selected = id ? this.ammoByItem[id] : undefined;
    return isAmmo(selected) ? selected : 'standard';
  }

  private selectAmmo(id: string, ammo: SelectableAmmo) {
    this.ammoByItem[id] = ammo;
    try {
      localStorage.setItem(AMMO_SETTINGS, JSON.stringify(this.ammoByItem));
    } catch {
      // The selected ammo remains available for the current browser session.
    }
    this.message = `${AMMUNITION[ammo].label} laddad för nästa expedition.`;
    this.onChange?.();
    this.render();
  }

  render() {
    const active = document.activeElement instanceof HTMLElement && this.root.contains(document.activeElement)
      ? document.activeElement.dataset.campAction : undefined;
    const navigation = element('nav', 'hideout-nav');
    navigation.setAttribute('aria-label', 'Fristaden');
    for (const tab of keys(TAB_LABELS)) {
      const button = element('button', 'hideout-tab', TAB_LABELS[tab]);
      button.type = 'button';
      button.dataset.campAction = `tab-${tab}`;
      button.setAttribute('aria-pressed', String(this.activeTab === tab));
      button.addEventListener('click', () => this.select(tab));
      navigation.append(button);
    }

    const status = element('p', 'hideout-status', this.message);
    status.setAttribute('role', 'status');
    const views = {
      build: () => this.renderBuild(), arsenal: () => this.renderArsenal(),
      character: () => this.renderCharacter(), pets: () => this.renderPets(), journal: () => this.renderJournal(),
    };
    this.root.replaceChildren(navigation, this.renderResources(), status, views[this.activeTab]());
    if (active) {
      const previous = Array.from(this.root.querySelectorAll<HTMLElement>('[data-camp-action]'))
        .find(node => node.dataset.campAction === active);
      if (previous && !previous.hasAttribute('disabled')) previous.focus({ preventScroll: true });
    }
  }

  private action(key: string, label: string, fn: () => unknown, disabled = false, success = '') {
    const button = element('button', 'hideout-action', label);
    button.type = 'button';
    button.dataset.campAction = key;
    button.disabled = disabled;
    button.addEventListener('click', () => {
      try {
        const result = fn();
        const ok = result !== false && result !== null && !(typeof result === 'object' && result !== null && 'ok' in result && result.ok === false);
        this.message = ok ? success : 'Handlingen kan inte genomföras ännu.';
        if (ok) this.onChange?.();
      } catch (error) {
        this.message = error instanceof Error ? error.message : 'Handlingen kunde inte genomföras.';
      }
      this.render();
    });
    return button;
  }

  private canPay(cost: Partial<Record<Resource, number>>) {
    return keys(RESOURCES).every(resource => this.progression.state.resources[resource] >= (cost[resource] ?? 0));
  }

  private renderResources() {
    const display = element('div', 'hideout-inventory');
    display.setAttribute('aria-label', 'Material i förrådet');
    for (const id of keys(RESOURCES)) {
      const cell = element('div', 'hideout-resource');
      cell.append(element('span', '', RESOURCES[id]), element('b', '', String(this.progression.state.resources[id])));
      display.append(cell);
    }
    return display;
  }

  private renderBuild() {
    const view = element('div');
    const gather = section('Samla material');
    const tools = element('div', 'hideout-actions');
    tools.append(
      this.action('gather-wood', 'Samla ved', () => this.progression.gather('wood', 2), false, '+2 trä'),
      this.action('gather-stone', 'Bryt kalksten', () => this.progression.gather('stone', 2), false, '+2 sten'),
      this.action('gather-scrap', 'Röj skrot', () => this.progression.gather('scrap', 1), false, '+1 skrot'),
    );
    gather.append(tools);
    view.append(gather);

    const builds = section('Byggprojekt');
    const list = element('div', 'hideout-list');
    for (const id of keys(BUILDINGS)) {
      const info = this.progression.buildInfo(id);
      const blocked = info.blockedBy.length > 0;
      const ready = !blocked && this.canPay(info.cost);
      const description = info.completed ? 'I drift'
        : blocked ? `${BUILDING_DESCRIPTION[id]} Först ${info.blockedBy.map(requirement => BUILDINGS[requirement].label.toLocaleLowerCase('sv-SE')).join(', ')}.`
          : `${info.next ?? 'Bygg'}${costText(info.cost) ? ` · ${costText(info.cost)}` : ''}`;
      const item = row(info.label, description, info.completed ? 'done' : ready ? 'ready' : 'locked');
      const phases = element('div', 'hideout-construction');
      phases.setAttribute('aria-label', `${info.phase} av ${BUILDINGS[id].phases.length} delsteg`);
      for (let index = 0; index < BUILDINGS[id].phases.length; index += 1) {
        const piece = element('span');
        piece.dataset.built = String(index < info.phase);
        phases.append(piece);
      }
      item.text.append(phases);
      if (!info.completed) item.actions.append(this.action(`build-${id}`, 'Arbeta', () => this.progression.build(id), !ready, `${info.label} uppdaterad.`));
      list.append(item.view);
    }
    builds.append(list);
    view.append(builds);
    return view;
  }

  private renderCharacter() {
    const view = element('div');
    const hero = this.progression.state.hero;
    const stats = section(`Liv · nivå ${hero.level}`, `${hero.rarity} · ${hero.xp} XP · ${hero.attributePoints} attributpoäng`);
    const attributes = element('div', 'hideout-attributes');
    for (const id of keys(ATTRIBUTE_LABELS)) {
      const attribute: Attribute = id;
      const item = row(ATTRIBUTE_LABELS[attribute], String(hero.attributes[attribute]));
      item.actions.append(this.action(`attribute-${attribute}`, '+', () => this.progression.spendAttribute(attribute), hero.attributePoints < 1, `${ATTRIBUTE_LABELS[attribute]} ökade.`));
      item.actions.firstElementChild?.setAttribute('aria-label', `Höj ${ATTRIBUTE_LABELS[attribute].toLocaleLowerCase('sv-SE')}`);
      attributes.append(item.view);
    }
    stats.append(attributes);
    const tree = section('Färdighetsträd', `${hero.skillPoints} färdighetspoäng`);
    for (const id of keys(SKILLS)) {
      const skill = SKILLS[id];
      const known = hero.skills.includes(id);
      const missing = skill.requires.filter(required => !hero.skills.includes(required));
      const notes = missing.length ? ` · Först ${missing.map(required => SKILLS[required].label).join(', ')}` : '';
      const item = row(skill.label, known ? 'Upplåst' : `${SKILL_DESCRIPTION[id]} · ${skill.cost} poäng${notes}`, known ? 'done' : missing.length ? 'locked' : 'ready');
      if (!known) item.actions.append(this.action(`skill-${id}`, 'Lär dig', () => this.progression.learnSkill(id), hero.skillPoints < skill.cost || !!missing.length, `${skill.label} upplåst.`));
      tree.append(item.view);
    }
    view.append(stats, tree);
    const rarity = RARITIES.indexOf(hero.rarity) + 1;
    if (rarity < RARITIES.length) {
      const essence = rarity * 4;
      const requiredLevel = (rarity + 1) * 2;
      const rank = section('Minnesresonans', `Nästa steg ${RARITIES[rarity]} · Nivå ${requiredLevel} · ${essence} essens`);
      rank.append(this.action('ascend-hero', 'Stärk resonansen', () => this.progression.ascendHero(), hero.level < requiredLevel || !this.canPay({ essence }), 'Minnesresonansen har stärkts.'));
      view.append(rank);
    }
    const clinic = this.progression.buildInfo('ripperdoc').completed;
    const implants = section('Implantatklinik', clinic ? 'Installera teknik för nästa expedition.' : 'Bygg implantatkliniken för att installera teknik.');
    if (clinic) {
      for (const id of keys(IMPLANTS)) {
        const implant = IMPLANTS[id];
        const installed = hero.implants.includes(id);
        const item = row(implant.label, installed ? implant.description : `${implant.description} · ${costText(implant.cost)}`, installed ? 'done' : this.canPay(implant.cost) ? 'ready' : 'locked');
        if (!installed) item.actions.append(this.action(`implant-${id}`, 'Installera', () => this.progression.installImplant(id), !this.canPay(implant.cost), `${implant.label} installerad.`));
        implants.append(item.view);
      }
    }
    view.append(implants);
    return view;
  }

  private renderJournal() {
    const stats = this.progression.state.stats;
    const view = section('Fältrapport');
    const first = this.progression.buildInfo('hearth').completed;
    const board = this.progression.buildInfo('questboard').completed;
    view.append(
      row('En plats att vakna på', first ? 'Liv har en plats att återvända till.' : 'Röj tomten och färdigställ lägerelden.', first ? 'done' : 'ready').view,
      row('En signal under Salisbury', board ? 'Välj nästa expedition när du har förberett utrustningen.' : 'Färdigställ uppdragstavlan vid lägret.', board ? 'ready' : 'locked').view,
      row('Dödsfall', String(stats.deaths)).view,
      row('Extraktioner', String(stats.extractions)).view,
      row('Kartsegrar', String(stats.victories)).view,
      row('Endless', this.progression.state.milestones.length ? `Säkrade minuter ${this.progression.state.milestones.join(', ')}` : 'Inga milstolpar säkrade').view,
    );
    return view;
  }

  private renderArsenal() {
    const view = element('div');
    const inventory = this.progression.state.inventory;
    const forge = this.progression.buildInfo('forge').completed;
    const equipment = this.renderEquipment();
    const carried = this.renderInventory(forge);

    const bench = section('Smedja', forge ? 'Välj ett recept.' : 'Färdigställ smedjan innan du kan tillverka och bearbeta utrustning.');
    if (forge) {
      for (const id of keys(ITEMS)) {
        const recipe = ITEMS[id];
        const ready = this.canPay(recipe.cost);
        const entry = row(recipe.label, costText(recipe.cost), ready ? 'ready' : 'locked');
        entry.actions.append(this.action(`forge-${id}`, 'Tillverka', () => this.progression.forge(id), !ready, `${recipe.label} tillverkad.`));
        bench.append(entry.view);
      }
    }
    const shop = this.progression.buildInfo('shop').completed;
    const market = section('Handelsbod', shop ? 'Byt material i disken.' : 'Bygg handelsboden för att börja handla.');
    if (shop) {
      for (const id of keys(SHOP_OFFERS)) {
        const offer = SHOP_OFFERS[id];
        const ready = this.canPay(offer.cost);
        const entry = row(offer.label, `${costText(offer.gain)} för ${costText(offer.cost)}`, ready ? 'ready' : 'locked');
        entry.actions.append(this.action(`trade-${id}`, 'Byt', () => this.progression.trade(id), !ready, 'Material lagt i förrådet.'));
        market.append(entry.view);
      }
    }
    view.append(equipment, carried, bench, market);
    return view;
  }

  private inspectItem(id: string) {
    const items = this.progression.state.inventory.items;
    const index = items.findIndex(item => item.id === id);
    if (index < 0) return;
    this.selectedItem = this.selectedItem === id ? '' : id;
    this.inventoryPage = Math.floor(index / INVENTORY_PAGE_SIZE);
    this.message = '';
    this.render();
  }

  private renderEquipment() {
    const inventory = this.progression.state.inventory;
    const view = section('Utrustad');
    const slots = element('div', 'hideout-equipment');
    for (const slot of keys(EQUIPMENT_LABELS)) {
      const item = inventory.items.find(candidate => candidate.id === inventory.equipped[slot]);
      if (!item) {
        const empty = element('div', 'hideout-slot hideout-slot-empty');
        empty.append(element('span', '', EQUIPMENT_LABELS[slot]), element('strong', '', 'Tom plats'));
        slots.append(empty);
        continue;
      }
      const button = element('button', 'hideout-slot');
      button.type = 'button';
      button.dataset.campAction = `slot-${slot}`;
      button.dataset.rarity = item.rarity.toLowerCase();
      button.setAttribute('aria-pressed', String(this.selectedItem === item.id));
      button.setAttribute('aria-label', `${EQUIPMENT_LABELS[slot]}, ${ITEMS[item.kind].label}, ${item.rarity}`);
      button.append(element('span', '', EQUIPMENT_LABELS[slot]), element('strong', '', ITEMS[item.kind].label));
      button.addEventListener('click', () => this.inspectItem(item.id));
      slots.append(button);
    }
    view.append(slots);
    const rangedId = inventory.equipped.ranged;
    if (rangedId) {
      const selected = this.activeAmmo();
      const ammo = element('div', 'hideout-ammo');
      const select = this.pick('Ammunition till distansvapnet', keys(AMMUNITION).map(id => ({
        id, label: AMMUNITION[id].label,
      })));
      select.id = 'hideout-ammo-select';
      select.dataset.campAction = 'ammo';
      select.value = selected;
      select.addEventListener('change', () => {
        if (isAmmo(select.value)) this.selectAmmo(rangedId, select.value);
      });
      const label = element('label', '', 'Ammunition');
      label.htmlFor = select.id;
      const description = element('p', 'hideout-muted', AMMUNITION[selected].description);
      description.id = 'hideout-ammo-description';
      select.setAttribute('aria-describedby', description.id);
      ammo.append(label, select, description);
      view.append(ammo);
    }
    return view;
  }

  private renderInventory(forge: boolean) {
    const inventory = this.progression.state.inventory;
    const count = inventory.items.length;
    const pageCount = Math.max(1, Math.ceil(count / INVENTORY_PAGE_SIZE));
    this.inventoryPage = Math.min(this.inventoryPage, pageCount - 1);
    const first = this.inventoryPage * INVENTORY_PAGE_SIZE;
    const items = inventory.items.slice(first, first + INVENTORY_PAGE_SIZE);
    const equipped = new Set(Object.values(inventory.equipped));
    const view = section('Ryggsäck', `${count} föremål`);
    const grid = element('div', 'hideout-pack');
    grid.setAttribute('aria-label', 'Ryggsäck, tio kolumner och sex rader');
    for (let index = 0; index < INVENTORY_PAGE_SIZE; index += 1) {
      const item = items[index];
      if (!item) {
        const empty = element('span', 'hideout-pack-empty');
        empty.setAttribute('aria-hidden', 'true');
        grid.append(empty);
        continue;
      }
      const button = element('button', 'hideout-pack-cell', ITEM_MARKS[item.kind]);
      button.type = 'button';
      button.dataset.campAction = `item-${item.id}`;
      button.dataset.rarity = item.rarity.toLowerCase();
      button.dataset.equipped = String(equipped.has(item.id));
      button.setAttribute('aria-pressed', String(this.selectedItem === item.id));
      const label = `${ITEMS[item.kind].label}, ${item.rarity}, nivå ${item.level}${equipped.has(item.id) ? ', utrustad' : ''}`;
      button.title = label;
      button.setAttribute('aria-label', label);
      button.addEventListener('click', () => this.inspectItem(item.id));
      grid.append(button);
    }
    view.append(grid);
    if (pageCount > 1) {
      const pages = element('div', 'hideout-actions');
      const navigate = (direction: number) => {
        this.inventoryPage += direction;
        this.selectedItem = '';
      };
      pages.append(
        this.action('inventory-prev', 'Föregående', () => navigate(-1), this.inventoryPage === 0),
        element('span', 'hideout-muted', `${this.inventoryPage + 1} / ${pageCount}`),
        this.action('inventory-next', 'Nästa', () => navigate(1), this.inventoryPage >= pageCount - 1),
      );
      view.append(pages);
    }
    const selected = items.find(item => item.id === this.selectedItem);
    if (selected) {
      const active = equipped.has(selected.id);
      const description = `${selected.rarity} · Tier ${selected.tier} · Nivå ${selected.level}${active ? ' · Utrustad' : ''}`;
      const details = row(ITEMS[selected.kind].label, description, active ? 'done' : 'ready');
      details.view.dataset.rarity = selected.rarity.toLowerCase();
      view.append(details.view, this.renderItemActions(selected, forge, active));
    }
    return view;
  }

  private renderItemActions(item: InventoryItem, forge: boolean, equipped: boolean) {
    const options = element('div', 'hideout-item-options');
    const actions = element('div', 'hideout-actions');
    const details = ITEMS[item.kind];
    const equippable = ['melee', 'ranged', 'armor'].includes(details.slot);
    if (equippable) {
      actions.append(this.action(`equip-${item.id}`, 'Utrusta', () => this.progression.equip(item.id), equipped, `${details.label} utrustad.`));
    }
    if (!forge) {
      options.append(actions);
      return options;
    }
    actions.append(
      this.action(`upgrade-${item.id}`, `Uppgradera · ${item.level + 1} skrot`, () => this.progression.upgradeItem(item.id), item.level >= item.tier * 3 || !this.canPay({ scrap: item.level + 1 }), 'Föremålet fick en ny nivå.'),
      this.action(`ascend-${item.id}`, `Höj tier · ${costText({ ore: item.tier * 3, essence: item.tier * 2 })}`, () => this.progression.ascendItem(item.id), item.level < item.tier * 3 || item.tier >= 5 || !this.canPay({ ore: item.tier * 3, essence: item.tier * 2 }), 'Föremålet har nått nästa tier.'),
    );
    options.append(actions);
    const inventory = this.progression.state.inventory.items;
    const mounted = this.mountedIds();
    const donors = inventory.filter(candidate => candidate.id !== item.id && candidate.kind === item.kind && candidate.tier === item.tier && candidate.rarity === item.rarity && !mounted.has(candidate.id) && !Object.values(this.progression.state.inventory.equipped).includes(candidate.id));
    const nextRarity = RARITIES[RARITIES.indexOf(item.rarity) + 1];
    if (donors.length && nextRarity) {
      const picker = this.pick('Välj förbrukad kopia', donors.map((donor, index) => ({ id: donor.id, label: `${details.label} ${index + 1} · Nivå ${donor.level}` })));
      const controls = element('div', 'hideout-actions');
      controls.append(picker, this.action(`merge-${item.id}`, `Slå ihop · ${nextRarity}`, () => this.progression.mergeItems(item.id, picker.value), false, 'Kopiorna förenades.'));
      options.append(controls);
    }
    const runes = inventory.filter(candidate => ITEMS[candidate.kind].slot === 'rune' && !mounted.has(candidate.id));
    const socketed = inventory.find(candidate => candidate.id === item.runeId);
    if (socketed) {
      options.append(this.action(`unsocket-${item.id}`, `Ta loss ${ITEMS[socketed.kind].label}`, () => this.progression.socketRune(item.id), false, 'Runan ligger nu lös i förrådet.'));
    }
    if (runes.length && equippable) {
      const picker = this.pick('Välj runa', runes.map(rune => ({ id: rune.id, label: `${ITEMS[rune.kind].label} · ${rune.rarity}` })));
      const controls = element('div', 'hideout-actions');
      controls.append(picker, this.action(`socket-${item.id}`, 'Sätt i runa', () => this.progression.socketRune(item.id, picker.value), false, 'Runan är infattad.'));
      options.append(controls);
    }
    for (const slot of details.mods ?? []) {
      const attached = inventory.find(candidate => candidate.id === item.mods[slot]);
      const compatible = inventory.filter(candidate => ITEMS[candidate.kind].slot === slot && !mounted.has(candidate.id));
      const controls = element('div', 'hideout-actions');
      if (attached) {
        controls.append(this.action(`detach-${item.id}-${slot}`, `Ta loss ${ITEMS[attached.kind].label}`, () => this.progression.attachMod(item.id, slot), false, 'Delen ligger nu lös i förrådet.'));
      }
      if (compatible.length) {
        const picker = this.pick('Välj kompatibel del', compatible.map(part => ({ id: part.id, label: ITEMS[part.kind].label })));
        controls.append(picker, this.action(`attach-${item.id}-${slot}`, 'Montera', () => this.progression.attachMod(item.id, slot, picker.value), false, 'Delen monterades.'));
      }
      if (controls.childElementCount) options.append(controls);
    }
    if (!equipped && !mounted.has(item.id)) {
      const confirmation = element('details', 'hideout-salvage');
      confirmation.append(element('summary', '', 'Bryt ned föremålet'), element('p', 'hideout-muted', `${details.label} förbrukas och blir material.`));
      confirmation.append(this.action(`salvage-${item.id}`, 'Bekräfta nedbrytning', () => this.progression.salvageItem(item.id), false, 'Material lagt i förrådet.'));
      options.append(confirmation);
    }
    return options;
  }

  private mountedIds() {
    const ids = new Set<string>();
    for (const item of this.progression.state.inventory.items) {
      if (item.runeId) ids.add(item.runeId);
      for (const modId of Object.values(item.mods)) ids.add(modId);
    }
    return ids;
  }

  private pick(label: string, choices: { id: string; label: string }[]) {
    const select = element('select', 'hideout-select');
    select.setAttribute('aria-label', label);
    for (const choice of choices) {
      const option = element('option', '', choice.label);
      option.value = choice.id;
      select.append(option);
    }
    return select;
  }

  private renderPets() {
    const pets = this.progression.state.pets;
    const hatchery = this.progression.buildInfo('hatchery').completed;
    const view = section('Djurhuset', hatchery ? 'Sköt om djuren och välj vem som följer med ut.' : 'Bygg ett djurhus för att ta hand om dina fynd.');
    if (!pets.length) view.append(element('p', 'hideout-empty', 'Inga ägg ännu. Skaffa essens under en expedition.'));
    for (const pet of pets) view.append(this.renderPet(pet, hatchery));
    if (hatchery) {
      const supplies = element('div', 'hideout-actions');
      const empty = this.progression.state.resources.essence < 1;
      supplies.append(
        this.action('egg-mossling', 'Kalkrävsägg · 1 essens', () => this.progression.findEgg('mossling'), empty, 'Kalkrävsägget ligger i djurhuset.'),
        this.action('egg-sparkwing', 'Gnisterägg · 1 essens', () => this.progression.findEgg('sparkwing'), empty, 'Gnisterägget ligger i djurhuset.'),
      );
      view.append(supplies);
    }
    return view;
  }

  private renderPet(pet: Pet, hatchery: boolean) {
    const species = pet.species === 'mossling' ? 'Kalkräv' : 'Gnistervinge';
    const stages: Record<string, string> = { egg: 'Ägg', juvenile: 'Unge', adult: 'Vuxen' };
    const assignments: Record<string, string> = { home: 'Vila', patrol: 'Patrull', expedition: 'Expedition' };
    const entry = row(species, [stages[pet.stage], assignments[pet.assignment]].filter(Boolean).join(' · '), pet.assignment === 'expedition' ? 'done' : 'ready');
    if (hatchery) {
      const essence = this.progression.state.resources.essence;
      if (pet.stage !== 'adult') {
        const careLabel = pet.stage === 'egg' ? 'Kläck · 1 essens' : 'Mata · 1 essens';
        entry.actions.append(this.action(`care-${pet.id}`, careLabel, () => this.progression.petCare(pet.id), essence < 1, `${species} växte.`));
      }
      if (pet.stage === 'adult') {
        const assignmentsList = [
          { id: 'home', label: 'Vila' }, { id: 'patrol', label: 'Patrull' }, { id: 'expedition', label: 'Expedition' },
        ] as const;
        const activePet = this.progression.state.pets.some(other => other.id !== pet.id && other.assignment === 'expedition');
        for (const assignment of assignmentsList) {
          const disabled = pet.assignment === assignment.id || (assignment.id === 'expedition' && activePet);
          entry.actions.append(this.action(`pet-${pet.id}-${assignment.id}`, assignment.label, () => this.progression.assignPet(pet.id, assignment.id), disabled, `${species} tilldelad ${assignment.label.toLocaleLowerCase('sv-SE')}.`));
        }
        const candidates = this.progression.state.pets.filter(other => other.stage === 'adult' && other.species === pet.species && other.id !== pet.id && other.assignment === 'home');
        if (candidates.length && pet.assignment === 'home') {
          const picker = this.pick('Välj förälder', candidates.map((candidate, index) => ({ id: candidate.id, label: `${species} ${index + 1}` })));
          entry.actions.append(picker, this.action(`breed-${pet.id}`, 'Avla · 3 essens', () => this.progression.breedPets(pet.id, picker.value), essence < 3, 'Ett nytt ägg har lagts till.'));
        }
      }
    }
    return entry.view;
  }
}
