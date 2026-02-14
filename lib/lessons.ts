export interface Lesson {
  id: string;
  title: string;
  description: string;
  style: "classical" | "jazz" | "pop" | "composition";
  rung: number;
  concepts: string[];
  storyPrompt: string;
  explorePrompts: string[];
  reflectionQuestion: string;
  order: number;
}

export interface LadderRung {
  rung: number;
  title: string;
  mindset: string;
  description: string;
  readyWhen: string[];
  lessons: Lesson[];
}

export const LADDER_DATA: LadderRung[] = [
  {
    rung: 1,
    title: "Linear Thinking",
    mindset: "Music is moving lines, not chords.",
    description: "Build the foundation with two-voice counterpoint, contrary motion, and motivic imitation. Hear tension before you name it.",
    readyWhen: [
      "You hear tension before you name it",
      "You can sing either voice independently",
    ],
    lessons: [
      {
        id: "r1-1",
        title: "Two-Voice Counterpoint",
        description: "Two independent lines creating harmony through motion",
        style: "classical",
        rung: 1,
        concepts: ["Contrary motion", "Motivic imitation", "Rhythmic independence"],
        storyPrompt: "You are two dancers moving in opposite directions. When one rises, the other descends. The beauty is in the space between.",
        explorePrompts: [
          "Keep one voice still while the other moves",
          "Trade the motif between voices",
          "Let both voices mirror each other",
        ],
        reflectionQuestion: "Where did the two voices feel like they were having a conversation?",
        order: 1,
      },
      {
        id: "r1-2",
        title: "One-String Motif Drift",
        description: "A fixed motif on one string, shifting position to discover chromatic color",
        style: "composition",
        rung: 1,
        concepts: ["Motif as identity", "Positional shifting", "Ear training"],
        storyPrompt: "Pick one string. Create a 4-note motif. Repeat it unchanged, but shift it down a fret each time. The motion itself creates the harmony.",
        explorePrompts: [
          "Try the same motif on a different string",
          "Reverse the direction of the shift",
          "Add a drone on an open string underneath",
        ],
        reflectionQuestion: "At what point did the shifting start to feel like storytelling?",
        order: 2,
      },
    ],
  },
  {
    rung: 2,
    title: "Diatonic Gravity",
    mindset: "Keys are fields of attraction.",
    description: "Feel dominant pull physically. Learn to delay resolution without losing the listener. Cadences, harmonic rhythm, I-V-I.",
    readyWhen: [
      "You feel dominant pull physically",
      "You can delay resolution without losing the listener",
    ],
    lessons: [
      {
        id: "r2-1",
        title: "Cadence Feelings",
        description: "Experience how different cadences create different emotional arrivals",
        style: "classical",
        rung: 2,
        concepts: ["Authentic cadence", "Plagal cadence", "Deceptive cadence"],
        storyPrompt: "Each cadence is a different way of saying goodbye. Some are final, some leave the door open, some surprise you by staying.",
        explorePrompts: [
          "Play V-I and notice how it feels like 'home'",
          "Play IV-I and notice the gentler landing",
          "Play V-vi and notice the surprise",
        ],
        reflectionQuestion: "Which cadence felt most like your natural speaking rhythm?",
        order: 1,
      },
      {
        id: "r2-2",
        title: "Harmonic Rhythm",
        description: "How the speed of chord changes shapes musical energy",
        style: "pop",
        rung: 2,
        concepts: ["Chord duration", "Pacing", "Energy curves"],
        storyPrompt: "Harmony has a pulse. Sometimes it breathes slowly, sometimes it quickens. Feel how changing the pace of chords changes the emotional temperature.",
        explorePrompts: [
          "Hold one chord for 4 bars, then change every bar",
          "Alternate between fast and slow harmonic rhythm",
          "Let the bass note change while the upper voices stay still",
        ],
        reflectionQuestion: "When did the harmonic rhythm feel like breathing?",
        order: 2,
      },
    ],
  },
  {
    rung: 3,
    title: "Chromatic Decoration",
    mindset: "Color does not negate gravity.",
    description: "Insert chromatic passing chords between diatonic ones. Use diminished seventh chords as connective tissue. Chromatic notes feel inevitable, not spicy.",
    readyWhen: [
      "Chromatic notes feel inevitable, not spicy",
      "You stop thinking 'outside the key'",
    ],
    lessons: [
      {
        id: "r3-1",
        title: "Passing Diminished Chords",
        description: "Diminished chords as smooth connectors between harmonic colors",
        style: "jazz",
        rung: 3,
        concepts: ["Diminished as glue", "Chromatic bass motion", "Voice leading"],
        storyPrompt: "A diminished chord is not tension -- it's a hallway between rooms. Walk through it gently. The next room will feel like a discovery.",
        explorePrompts: [
          "Insert a diminished chord between any two major chords",
          "Let the bass walk chromatically while upper voices hold",
          "Play the diminished chord softer than the chords around it",
        ],
        reflectionQuestion: "Did the diminished chord feel like tension, or like transition?",
        order: 1,
      },
      {
        id: "r3-2",
        title: "Chromatic Neighbor Tones",
        description: "Adding chromatic color to diatonic melodies",
        style: "classical",
        rung: 3,
        concepts: ["Upper neighbors", "Lower neighbors", "Enclosures"],
        storyPrompt: "Every note has quiet neighbors a half-step away. Visit them briefly. They add shimmer without changing the address.",
        explorePrompts: [
          "Approach each melody note from a half-step below",
          "Add a chromatic upper neighbor before resolving",
          "Combine both for an enclosure pattern",
        ],
        reflectionQuestion: "Where did the chromatic notes feel like they belonged?",
        order: 2,
      },
    ],
  },
  {
    rung: 4,
    title: "Modal & Parallel Color",
    mindset: "The tonic can change mood without moving.",
    description: "Hold one root, change only chord quality. Write verses that never cadence. Practice drones with shifting upper voices. Mood changes feel structural.",
    readyWhen: [
      "Mood changes feel structural",
      "You stop needing V-I to feel complete",
    ],
    lessons: [
      {
        id: "r4-1",
        title: "Parallel Major/Minor",
        description: "Shifting between major and minor on the same root for emotional color",
        style: "pop",
        rung: 4,
        concepts: ["Parallel keys", "Modal mixture", "Emotional shifts"],
        storyPrompt: "Same room, different light. Hold the root note steady. Change only the third. Notice how the whole world shifts from warm to cool.",
        explorePrompts: [
          "Alternate Cmaj7 and CmMaj7 slowly",
          "Play a melody in major, then replay in minor without changing notes",
          "Add a borrowed flat-VII chord and feel the openness",
        ],
        reflectionQuestion: "Which quality -- major or minor -- felt more like home today?",
        order: 1,
      },
      {
        id: "r4-2",
        title: "Drone & Shifting Voices",
        description: "A fixed bass with upper voices that drift through modes",
        style: "composition",
        rung: 4,
        concepts: ["Pedal point", "Modal drift", "Textural harmony"],
        storyPrompt: "The thumb holds one note like the earth holds gravity. Everything above it is sky -- free to change color, season, light.",
        explorePrompts: [
          "Hold an open bass string and move a motif through different modes above it",
          "Keep the drone for 8 bars while the upper voice visits 3 different moods",
          "Let the drone note change once after a long pause",
        ],
        reflectionQuestion: "What did the drone teach you about patience?",
        order: 2,
      },
    ],
  },
  {
    rung: 5,
    title: "Voice-Leading Harmony",
    mindset: "Harmony is the shadow of moving voices.",
    description: "Chromatic planing, half-step maj7 shifts, symmetrical harmony. Trust your ear more than theory. Feel form without counting bars.",
    readyWhen: [
      "You trust your ear more than theory",
      "You feel form without counting bars",
    ],
    lessons: [
      {
        id: "r5-1",
        title: "Floating Dyads",
        description: "Two-note harmony that drifts chromatically -- maj7 planing through half steps",
        style: "jazz",
        rung: 5,
        concepts: ["Chromatic planing", "Dyad voicings", "Legato continuity"],
        storyPrompt: "Use only two adjacent strings and two fingers. Play slow dyads, not chords. Move down by half-step freely. You're feeling chromatic harmony, not naming it.",
        explorePrompts: [
          "Move the dyad shape down one fret at a time",
          "Try the same shape on a different string pair",
          "Let one note of the dyad stay while the other moves",
        ],
        reflectionQuestion: "If it sounds good, you're doing it right. What felt easier than expected?",
        order: 1,
      },
      {
        id: "r5-2",
        title: "Legato Ground, Moving Sky",
        description: "Thumb as harmonic frame, upper voice as chromatic story",
        style: "composition",
        rung: 5,
        concepts: ["Bass as recontextualization", "Voice-leading harmony", "The Grid"],
        storyPrompt: "You are accompanying dancers at the barre. The thumb is the floor: constant, patient, reassuring. The upper voice is the body warming, discovering range. If the hands shake a little, the dancers don't mind.",
        explorePrompts: [
          "Keep the motif, change only where it lives (different string, different octave)",
          "Move the bass by half-step and replay the same melodic shape",
          "Hold the bass still and let the upper voice wander freely",
        ],
        reflectionQuestion: "Where did your hands soften without you asking?",
        order: 2,
      },
      {
        id: "r5-3",
        title: "The Two-Voice Invention",
        description: "A Bach-inspired invention living in the chromatic maj7 universe",
        style: "classical",
        rung: 5,
        concepts: ["Sequential transposition", "Motivic discipline", "Non-functional cadence"],
        storyPrompt: "Bach logic living inside your chromatic universe. The motif survives reharmonization. The same melody means something new when rehung on different walls. Each bar is a room. The dancers explore the room. Then the floor quietly moves.",
        explorePrompts: [
          "Strip to one voice -- make each voice sing alone first",
          "Invert the motif (flip the intervals upside down)",
          "Offset one voice by an eighth note for a stretto feel",
        ],
        reflectionQuestion: "Did the motif feel like the same character in different costumes?",
        order: 3,
      },
    ],
  },
  {
    rung: 6,
    title: "Structural Freedom",
    mindset: "Form emerges from attention.",
    description: "Motivic development as form. Harmonic ambiguity. Time as elastic. Don't worry if it 'makes sense' -- listeners stay engaged anyway.",
    readyWhen: [
      "You don't worry if it 'makes sense'",
      "Listeners stay engaged anyway",
    ],
    lessons: [
      {
        id: "r6-1",
        title: "Compose Without Sections",
        description: "Let the music flow without verse/chorus boundaries",
        style: "composition",
        rung: 6,
        concepts: ["Through-composed form", "Organic development", "Psychological arc"],
        storyPrompt: "Forget about sections. Start playing. When something interesting happens, stay there. When it wants to move, follow it. You are not building architecture -- you are following a river.",
        explorePrompts: [
          "Play for 3 minutes without stopping or restarting",
          "When you reach a moment you like, vary it instead of leaving",
          "End when the music tells you to, not when a timer says so",
        ],
        reflectionQuestion: "What surprised you about where the music went?",
        order: 1,
      },
      {
        id: "r6-2",
        title: "Motivic Kaleidoscope",
        description: "One motif, five transformations, one continuous piece",
        style: "composition",
        rung: 6,
        concepts: ["Augmentation", "Diminution", "Retrograde", "Inversion", "Fragmentation"],
        storyPrompt: "Take your 4-note motif. It's a seed. Now grow it five different ways: stretch it, shrink it, reverse it, flip it, break it apart. Each transformation reveals something the seed always knew.",
        explorePrompts: [
          "Play the motif in half-time (augmentation)",
          "Play only the first two notes repeatedly (fragmentation)",
          "Play the motif backwards",
        ],
        reflectionQuestion: "Which transformation felt most like a discovery?",
        order: 2,
      },
    ],
  },
  {
    rung: 7,
    title: "Personal Language",
    mindset: "Technique disappears.",
    description: "Selective use of everything. Style as choice, not habit. Emotional precision. You know when NOT to use a sound. Your harmony feels recognizable as yours.",
    readyWhen: [
      "You know when not to use a sound",
      "Your harmony feels recognizable as yours",
    ],
    lessons: [
      {
        id: "r7-1",
        title: "Cross-Style Fusion",
        description: "Blend classical discipline, jazz color, and pop emotion into your own voice",
        style: "composition",
        rung: 7,
        concepts: ["Style integration", "Genre-fluid writing", "Personal aesthetic"],
        storyPrompt: "You've learned the languages. Now speak your own. Take a Bach invention, color it with jazz harmony, give it pop emotional pacing. What comes out is yours.",
        explorePrompts: [
          "Take a classical motif and reharmonize it with jazz voicings",
          "Apply pop song structure to an improvised jazz piece",
          "Write something that belongs to no genre",
        ],
        reflectionQuestion: "Does this sound like you? Not like Bach, not like Evans -- like you?",
        order: 1,
      },
      {
        id: "r7-2",
        title: "Teach What You Know",
        description: "Clarity comes from teaching -- explain your musical thinking to someone else",
        style: "composition",
        rung: 7,
        concepts: ["Articulation", "Simplification", "Musical communication"],
        storyPrompt: "The deepest understanding comes when you can explain it simply. Choose one concept you've internalized and describe it as if to a curious beginner. What you leave out is as important as what you include.",
        explorePrompts: [
          "Explain chromatic planing to someone who only knows major chords",
          "Show how 'the same melody on a different wall' works with two examples",
          "Record yourself talking through your compositional thinking",
        ],
        reflectionQuestion: "What did you understand better after trying to explain it?",
        order: 2,
      },
    ],
  },
];

export function getLessonById(id: string): Lesson | undefined {
  for (const rung of LADDER_DATA) {
    const lesson = rung.lessons.find((l) => l.id === id);
    if (lesson) return lesson;
  }
  return undefined;
}

export function getRungForLesson(id: string): LadderRung | undefined {
  return LADDER_DATA.find((r) => r.lessons.some((l) => l.id === id));
}

export function getStyleColor(style: string): string {
  const map: Record<string, string> = {
    classical: "#7B8CDE",
    jazz: "#E8945A",
    pop: "#D46B8C",
    composition: "#5BC4A8",
  };
  return map[style] || "#D4A843";
}

export function getStyleIcon(style: string): string {
  const map: Record<string, string> = {
    classical: "musical-notes",
    jazz: "color-palette",
    pop: "heart",
    composition: "create",
  };
  return map[style] || "musical-note";
}
