export type Style = "classical" | "jazz" | "pop" | "composition";

export interface ChordChange {
  id: string;
  name: string;
  numerals: string;
  key: string;
  voicings: string;
  feel: string;
  style: Style;
  rung: number;
  songIds: string[];
  chartIds: string[];
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  key: string;
  style: Style;
  changes: string;
  notes: string;
  rung: number;
  changeIds: string[];
  chartIds: string[];
}

export interface Chart {
  id: string;
  title: string;
  description: string;
  style: Style;
  category: "voicing" | "scale" | "arpeggio" | "moveable";
  diagram: string;
  rung: number;
  changeIds: string[];
  songIds: string[];
}

export const CHORD_CHANGES: ChordChange[] = [
  { id: "cc-1", name: "ii–V–I", numerals: "Dm7 · G7 · Cmaj7", key: "C major", voicings: "Drop-2 on strings 4-3-2-1", feel: "Resolution. The classical home-coming.", style: "jazz", rung: 4, songIds: ["s-1", "s-5"], chartIds: ["ch-1", "ch-8"] },
  { id: "cc-2", name: "I–V–vi–IV", numerals: "C · G · Am · F", key: "C major", voicings: "Open shapes, thumb bass", feel: "Pop forever. The longing four.", style: "pop", rung: 2, songIds: ["s-3", "s-8"], chartIds: ["ch-6"] },
  { id: "cc-3", name: "I–vi–IV–V", numerals: "C · Am · F · G", key: "C major", voicings: "First-position open chords", feel: "50s slow dance.", style: "pop", rung: 2, songIds: ["s-8"], chartIds: ["ch-2", "ch-6"] },
  { id: "cc-4", name: "Chromatic Planing", numerals: "Cmaj7 → Bmaj7 → Bbmaj7 → Amaj7", key: "Free", voicings: "Identical shape, slide one fret at a time", feel: "Shape stays, color shifts. Pure voice-leading.", style: "composition", rung: 5, songIds: ["s-7"], chartIds: ["ch-7", "ch-1"] },
  { id: "cc-5", name: "Andalusian Cadence", numerals: "Am · G · F · E", key: "A minor", voicings: "Open + thumb bass walking down", feel: "Spanish gravity. Bass falls, motif holds.", style: "classical", rung: 3, songIds: ["s-6", "s-2"], chartIds: ["ch-2"] },
  { id: "cc-6", name: "Backdoor ii–V", numerals: "Fm7 · Bb7 · Cmaj7", key: "C major", voicings: "Three adjacent strings, no stretches", feel: "Sneaks home through the back door.", style: "jazz", rung: 5, songIds: ["s-5"], chartIds: ["ch-8", "ch-1"] },
  { id: "cc-7", name: "Modal Vamp (Dorian)", numerals: "Dm7 · G7 · Dm7 · G7", key: "D dorian", voicings: "Two voicings, alternate feel", feel: "Floaty. No resolution — just color.", style: "composition", rung: 4, songIds: ["s-7"], chartIds: ["ch-3"] },
  { id: "cc-8", name: "Circle of Fifths Run", numerals: "Cmaj7 · Fmaj7 · Bm7b5 · E7 · Am7", key: "C major", voicings: "Walk through close voicings", feel: "Each chord a step closer to home.", style: "jazz", rung: 6, songIds: ["s-1"], chartIds: ["ch-1", "ch-8"] },
];

export const SONGS: Song[] = [
  { id: "s-1", title: "Autumn Leaves", artist: "Joseph Kosma", key: "E minor", style: "jazz", changes: "Am7 · D7 · Gmaj7 · Cmaj7 · F#m7b5 · B7 · Em", notes: "ii–V everywhere. Great for hearing functional motion.", rung: 4, changeIds: ["cc-1", "cc-8"], chartIds: ["ch-1", "ch-8"] },
  { id: "s-2", title: "Bourée in E minor", artist: "J.S. Bach", key: "E minor", style: "classical", changes: "Em · B7 · Em · Am · Em · B7 · Em", notes: "Two-voice writing. Thumb bass + treble line.", rung: 1, changeIds: ["cc-5"], chartIds: ["ch-5"] },
  { id: "s-3", title: "Wonderwall", artist: "Oasis", key: "F#m (capo 2)", style: "pop", changes: "Em7 · G · Dsus4 · A7sus4", notes: "Drone strings ringing through. Sus chords as motif.", rung: 2, changeIds: ["cc-2"], chartIds: ["ch-6"] },
  { id: "s-4", title: "Blackbird", artist: "The Beatles", key: "G major", style: "pop", changes: "G · Am7 · G/B · C · C#dim · D", notes: "Counterpoint — bass walks while motif holds.", rung: 5, changeIds: ["cc-4"], chartIds: ["ch-2", "ch-7"] },
  { id: "s-5", title: "Misty", artist: "Erroll Garner", key: "Eb major", style: "jazz", changes: "Ebmaj7 · Bbm7 · Eb7 · Abmaj7 · Abm7 · Db7", notes: "Lush ballad. Drop-2 voicings shine.", rung: 5, changeIds: ["cc-1", "cc-6"], chartIds: ["ch-1", "ch-8"] },
  { id: "s-6", title: "Spanish Romance", artist: "Anonymous", key: "E minor", style: "classical", changes: "Em · B7 · Em · E · Am · Em · B7 · Em", notes: "Arpeggiated triads. Right-hand legato study.", rung: 2, changeIds: ["cc-5"], chartIds: ["ch-5", "ch-2"] },
  { id: "s-7", title: "Drifting Motif", artist: "Original", key: "Free", style: "composition", changes: "Hold a 4-note motif on B string. Bass walks: E · D · C · B", notes: "The Grid in action. Motif fixed, bass moves.", rung: 5, changeIds: ["cc-4", "cc-7"], chartIds: ["ch-7", "ch-2"] },
  { id: "s-8", title: "Yesterday", artist: "The Beatles", key: "F major", style: "pop", changes: "F · Em7 · A7 · Dm · Bb · C7 · F", notes: "Simple but every chord earns its place.", rung: 3, changeIds: ["cc-2", "cc-3"], chartIds: ["ch-6", "ch-2"] },
];

export const CHARTS: Chart[] = [
  { id: "ch-1", title: "Drop-2 Maj7 (strings 4-3-2-1)", description: "Four shapes covering the neck. Adjacent strings only.", style: "jazz", category: "voicing", diagram: "x-3-2-4-3-x  →  x-5-4-5-3-x  →  x-7-5-7-5-x  →  x-10-9-10-8-x", rung: 4, changeIds: ["cc-1", "cc-6", "cc-8"], songIds: ["s-1", "s-5"] },
  { id: "ch-2", title: "Triads on top 3 strings", description: "Major, minor, diminished triads as moveable shapes.", style: "composition", category: "voicing", diagram: "Maj: x-x-x-5-5-3   Min: x-x-x-5-6-3   Dim: x-x-x-5-6-2", rung: 3, changeIds: ["cc-3", "cc-5"], songIds: ["s-4", "s-6", "s-7", "s-8"] },
  { id: "ch-3", title: "Dorian mode (one position)", description: "D dorian on the 5th fret. Two-string boxes for legato.", style: "jazz", category: "scale", diagram: "5-7 · 5-7 · 5-7 · 4-5-7 · 5-7 · 5-7", rung: 4, changeIds: ["cc-7"], songIds: [] },
  { id: "ch-4", title: "Pentatonic boxes (5 shapes)", description: "Linked across the neck. Slides connect each box.", style: "pop", category: "scale", diagram: "Box 1 → slide → Box 2 → slide → Box 3...", rung: 2, changeIds: [], songIds: ["s-3"] },
  { id: "ch-5", title: "Maj7 arpeggio (sweep-friendly)", description: "Three-string arpeggio. Single direction, no jumps.", style: "classical", category: "arpeggio", diagram: "Cmaj7: 8-9-10 (G·B·E strings)", rung: 3, changeIds: [], songIds: ["s-2", "s-6"] },
  { id: "ch-6", title: "Moveable I–IV–V (key of E)", description: "Shift the same shape group up the neck for new keys.", style: "pop", category: "moveable", diagram: "E (open) · A (5th fret barre) · B (7th fret barre)", rung: 2, changeIds: ["cc-2", "cc-3"], songIds: ["s-3", "s-8"] },
  { id: "ch-7", title: "Chromatic planing template", description: "Same Maj7 voicing, slide chromatically for color.", style: "composition", category: "moveable", diagram: "x-3-2-4-3-x  slide  x-4-3-5-4-x  slide  x-5-4-6-5-x", rung: 5, changeIds: ["cc-4"], songIds: ["s-4", "s-7"] },
  { id: "ch-8", title: "Shell voicings (root, 3rd, 7th)", description: "Three notes only. Tremor-friendly, classic jazz.", style: "jazz", category: "voicing", diagram: "Cmaj7: x-3-x-4-5-x   C7: x-3-x-3-5-x   Cm7: x-3-x-3-4-x", rung: 4, changeIds: ["cc-1", "cc-6", "cc-8"], songIds: ["s-1", "s-5"] },
];

export function getStyleColor(style: Style): string {
  const map: Record<Style, string> = {
    classical: "#8B7355",
    jazz: "#D4A843",
    pop: "#5B8DBE",
    composition: "#9B7FB5",
  };
  return map[style];
}

export function getChange(id: string): ChordChange | undefined {
  return CHORD_CHANGES.find((c) => c.id === id);
}
export function getSong(id: string): Song | undefined {
  return SONGS.find((s) => s.id === id);
}
export function getChart(id: string): Chart | undefined {
  return CHARTS.find((c) => c.id === id);
}
