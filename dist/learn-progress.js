// Learn progress is device-local. Card IDs remain stable across deck changes.
export const LEARN_PROFILES_KEY = 'exam-studio.learn-profiles.v1';
export const MATCH_SIZE = 4;
export const LEARN_TABS = ['study','cards','match','glossary'];

export function profileLetter(value) {
 const letter = String(value ?? '').trim().toUpperCase();
 return /^[A-Z]$/.test(letter) ? letter : null;
}

export function readLearnProfiles(storage) {
 let state = {};
 try { state = JSON.parse(storage.getItem(LEARN_PROFILES_KEY) || '{}') || {}; } catch {}
 const profiles = {};
 for (const [key, value] of Object.entries(state.profiles || {})) {
  if (profileLetter(key) === key && value && typeof value === 'object' && !Array.isArray(value)) profiles[key] = value;
 }
 const active = profileLetter(state.active) ?? 'A';
 if (!Object.hasOwn(profiles, active)) profiles[active] = {};
 return {active, profiles};
}

export function restoreDeckOrder(filtered, record) {
 const remaining = new Map(filtered.map(term => [term.id,term]));
 const ordered = [];
 for (const id of Array.isArray(record.deck) ? record.deck : []) {
  const entry = remaining.get(id);
  if (entry) { ordered.push(entry); remaining.delete(id); }
 }
 ordered.push(...remaining.values());
 return ordered;
}

export function mixLearnItems(items) {
 const shuffled = [...items];
 for (let i = shuffled.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));
  [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
 }
 return shuffled;
}

export function createMatchRound(deck, offset = 0) {
 if (!deck.length) return null;
 if (!Number.isInteger(offset) || offset < 0 || offset >= deck.length) offset = 0;
 const ids = deck.slice(offset, offset + MATCH_SIZE).map(term => term.id);
 const terms = mixLearnItems(ids), clues = mixLearnItems(ids);
 if (terms.length > 1 && terms.every((id,i)=>id===clues[i])) [clues[0], clues[1]] = [clues[1], clues[0]];
 return {offset, terms, clues, matched:[], selected:null, hint:null, wrong:null, feedback:''};
}

function validPermutation(actual, expected) {
 return Array.isArray(actual) && actual.length === expected.length && new Set(actual).size === expected.length && actual.every(id=>expected.includes(id));
}

function validMatchPick(pick, round) {
 return Boolean(pick && ['term','clue'].includes(pick.side) &&
  round.terms.includes(pick.id) && !round.matched.includes(pick.id));
}

export function restoreMatchRound(record, deck) {
 if (!record || !Number.isInteger(record.offset) || record.offset < 0 || record.offset >= deck.length || record.offset % MATCH_SIZE) return null;
 const ids = deck.slice(record.offset, record.offset + MATCH_SIZE).map(term => term.id);
 if (!validPermutation(record.terms, ids) || !validPermutation(record.clues, ids)) return null;
 const matched = [...new Set(Array.isArray(record.matched) ? record.matched.filter(id=>ids.includes(id)) : [])];
 const round = {offset:record.offset,terms:[...record.terms],clues:[...record.clues],matched,selected:null,hint:null,wrong:null,feedback:''};
 if (validMatchPick(record.selected,round)) round.selected = record.selected;
 if (round.selected && validMatchPick(record.hint,round) && record.hint.id === round.selected.id && record.hint.side !== round.selected.side) {
  round.hint = record.hint;
  round.feedback = 'hint';
 }
 return round;
}

export function chooseMatch(round, side, id) {
 if (!round || !validMatchPick({side,id},round)) return round;
 const selected = round.selected;
 const next = {...round,hint:null,wrong:null,feedback:''};
 if (!selected || selected.side === side) {
  next.selected = selected?.id === id && selected?.side === side ? null : {side,id};
 } else if (selected.id === id) {
  next.matched = [...round.matched,id];
  next.selected = null;
  next.feedback = 'correct';
 } else {
  next.wrong = {side,id};
  next.feedback = 'wrong';
 }
 return next;
}

export function revealMatchHint(round) {
 if (!round || round.matched.length === round.terms.length) return round;
 const selected = round.selected ?? {side:'term',id:round.terms.find(id=>!round.matched.includes(id))};
 const otherSide = selected.side === 'term' ? 'clue' : 'term';
 return {...round,selected,hint:{side:otherSide,id:selected.id},wrong:null,feedback:'hint'};
}

export const COMPLETION_MODES = ['study','cards','match'];

// Keep cumulative completions and the current pass separate. A completed pass
// stays closed until explicitly restarted, preventing repeat counts on reload.
export function restoreModuleRuns(record, groups) {
 const runs = Object.fromEntries(COMPLETION_MODES.map(mode=>[mode,{}]));
 for (const mode of COMPLETION_MODES) {
  for (const [topic,ids] of groups) {
   const prior = record?.[mode]?.[topic];
   if (!prior || typeof prior !== 'object') continue;
   const count = Number.isSafeInteger(prior.count) && prior.count >= 0 ? prior.count : 0;
   const seen = [...new Set(Array.isArray(prior.seen) ? prior.seen.filter(id=>ids.includes(id)) : [])];
   // A full saved pass is counted only when the last new card is recorded.
   runs[mode][topic] = {count,seen};
  }
 }
 return runs;
}

export function recordModuleTerm(runs, mode, term, groups) {
 if (!COMPLETION_MODES.includes(mode) || !term) return false;
 const ids = groups.get(term.topic);
 if (!ids?.includes(term.id)) return false;
 const run = runs[mode][term.topic] ??= {count:0,seen:[]};
 if (run.seen.includes(term.id)) return false;
 run.seen.push(term.id);
 if (run.seen.length === ids.length) {
  run.count++;
  return true;
 }
 return false;
}

export function restartModulePasses(runs, mode, deck, groups) {
 if (!COMPLETION_MODES.includes(mode)) return;
 const deckIds = new Set(deck.map(term=>term.id));
 for (const [topic,ids] of groups) {
  // A search subset must not reset a whole module's pass.
  if (ids.length && ids.every(id=>deckIds.has(id))) {
   const run = runs[mode][topic] ??= {count:0,seen:[]};
   run.seen = [];
  }
 }
}

export function modulePassCount(runs, mode, topic) {
 return COMPLETION_MODES.includes(mode)
  ? runs[mode]?.[topic]?.count ?? 0
  : COMPLETION_MODES.reduce((sum,m)=>sum+(runs[m]?.[topic]?.count ?? 0),0);
}

export function numberedMatchPick(round, key) {
 if (!round || !/^[1-4]$/.test(key)) return null;
 const side = round.selected?.side === 'term' ? 'clue' : 'term';
 const id = (side === 'term' ? round.terms : round.clues)[Number(key)-1];
 return id && validMatchPick({side,id},round) ? {side,id} : null;
}

export function clearMatchPick(round) {
 if (!round?.selected) return round;
 return {...round,selected:null,hint:null,wrong:null,feedback:''};
}
