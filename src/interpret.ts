// Interpretation layer: turns a raw Bazi chart into language a Gen-Z reader
// living far from home can actually use. Everything here is deterministic and
// derived from the chart — no external calls — so the app works fully offline.
import type { Chart, Element } from "./bazi";

export interface DayMasterProfile {
  archetype: string;
  emoji: string;
  vibe: string; // one-line identity
  strengths: string[];
  growthEdge: string;
  energy: string; // longer paragraph
}

// The Day Master (day stem) is "you" — the lens the whole chart is read through.
export const DAY_MASTERS: Record<string, DayMasterProfile> = {
  甲: {
    archetype: "The Tall Tree",
    emoji: "🌳",
    vibe: "Yang Wood — principled, ambitious, built to grow upward.",
    strengths: ["Natural leader", "Strong values", "Plays the long game"],
    growthEdge: "You can be rigid. Bending isn't breaking.",
    energy:
      "You're Yang Wood — the oak, not the vine. You grow toward the light with a clear sense of direction and a quiet stubbornness that gets you far. People lean on you because you stand for something. The work of your life is learning that flexibility is its own kind of strength.",
  },
  乙: {
    archetype: "The Climbing Vine",
    emoji: "🌿",
    vibe: "Yin Wood — adaptable, resourceful, quietly relentless.",
    strengths: ["Reads the room", "Resilient", "Finds a way through anything"],
    growthEdge: "You bend to fit others. Make sure you're still rooted in you.",
    energy:
      "You're Yin Wood — grass that survives the storm by bending, the vine that finds the one crack of light and grows through it. You're softer than Yang Wood but no less determined; you win by adapting, not forcing. Your edge is remembering that supporting everyone else shouldn't uproot your own needs.",
  },
  丙: {
    archetype: "The Sun",
    emoji: "☀️",
    vibe: "Yang Fire — radiant, warm, impossible to ignore.",
    strengths: ["Magnetic energy", "Generous", "Lifts the whole room"],
    growthEdge: "You burn bright — and out. Protect your battery.",
    energy:
      "You're Yang Fire — the sun, not the candle. You give light and warmth without thinking about it, and people are drawn to your honesty and big-heartedness. The risk is burnout: you shine for everyone and forget to rest. Learning to dim on purpose, sometimes, is how you keep shining for years.",
  },
  丁: {
    archetype: "The Candle Flame",
    emoji: "🕯️",
    vibe: "Yin Fire — intuitive, focused, quietly intense.",
    strengths: ["Deep insight", "Devoted", "Sees what others miss"],
    growthEdge: "Your flame flickers in the wind. Build steadier shelter.",
    energy:
      "You're Yin Fire — the candle, the lamp, the spark of insight in the dark. You don't flood a room with light; you illuminate exactly what matters. You're perceptive, romantic, and capable of real focus. Your work is emotional stability — protecting your inner flame from every passing draft of other people's moods.",
  },
  戊: {
    archetype: "The Mountain",
    emoji: "⛰️",
    vibe: "Yang Earth — solid, dependable, your friends' safe place.",
    strengths: ["Unshakeable", "Trustworthy", "Calm under pressure"],
    growthEdge: "Mountains don't move. Let new things in before you ossify.",
    energy:
      "You're Yang Earth — the mountain. Steady, grounded, the person everyone treats as home base. You hold a lot and rarely show the strain. Your strength is reliability; your trap is becoming so immovable that you miss out on change. Let yourself be a little less certain sometimes — that's where growth lives.",
  },
  己: {
    archetype: "The Garden Soil",
    emoji: "🪴",
    vibe: "Yin Earth — nurturing, clever, quietly fertile ground.",
    strengths: ["Makes things grow", "Practical wisdom", "Endlessly resourceful"],
    growthEdge: "You give until you're depleted. Tend your own soil too.",
    energy:
      "You're Yin Earth — the rich field where things take root. You're nurturing and adaptable, the friend who quietly helps everyone bloom. You think in practical, grounded ways and you're more cunning than you let on. Your lesson: you can't grow anything in exhausted soil, so replenish yourself first.",
  },
  庚: {
    archetype: "The Sword",
    emoji: "⚔️",
    vibe: "Yang Metal — decisive, brave, allergic to nonsense.",
    strengths: ["Cuts through chaos", "Loyal", "Gets things done"],
    growthEdge: "Sharpness can wound. Lead with warmth, not just truth.",
    energy:
      "You're Yang Metal — raw ore, the blade, the axe. You're direct, courageous, and built for action; you'd rather fix the problem than talk around it. People trust your loyalty and your spine. Your growth edge is softness — learning that not everything needs to be cut, and that warmth opens doors that force can't.",
  },
  辛: {
    archetype: "The Jewel",
    emoji: "💎",
    vibe: "Yin Metal — refined, sharp-eyed, quietly luxurious taste.",
    strengths: ["Impeccable standards", "Charismatic", "Eye for quality"],
    growthEdge: "Perfectionism is a cage. Done beats flawless.",
    energy:
      "You're Yin Metal — the polished gem, the fine jewelry. You have taste, precision, and a magnetism people can't quite name. You care about how things are done and you notice every detail. The shadow side is perfectionism and a thin skin for criticism. Letting 'good enough' exist will set you free.",
  },
  壬: {
    archetype: "The Ocean",
    emoji: "🌊",
    vibe: "Yang Water — visionary, free, always in motion.",
    strengths: ["Big-picture thinker", "Adaptable", "Naturally wise"],
    growthEdge: "Oceans scatter. Channel your energy or it floods.",
    energy:
      "You're Yang Water — the ocean, the great river. Your mind is vast and always moving; you think in possibilities and hate being boxed in. You're resourceful, smart, and a little untamed. Your work is direction: all that water can either carve canyons or just flood the basement. Pick a channel and pour yourself in.",
  },
  癸: {
    archetype: "The Rain",
    emoji: "🌧️",
    vibe: "Yin Water — gentle, intuitive, deeply perceptive.",
    strengths: ["Emotionally intelligent", "Imaginative", "Quietly transformative"],
    growthEdge: "You absorb everyone's weather. Learn where you end.",
    energy:
      "You're Yin Water — mist, dew, the rain that softens hard ground. You're sensitive, intuitive, and imaginative, with a gift for understanding people on a deep level. You change things slowly and gently, like water shaping stone. Your lesson is boundaries: you soak up the emotional weather of everyone around you, so learn where you end and they begin.",
  },
};

export interface ElementInfo {
  emoji: string;
  color: string;
  keyword: string;
  whenStrong: string;
  whenLacking: string;
  lifeArea: string;
}

export const ELEMENT_INFO: Record<Element, ElementInfo> = {
  Wood: {
    emoji: "🌱",
    color: "#5fcf80",
    keyword: "Growth & ambition",
    whenStrong: "You're driven, idealistic, and always building toward something.",
    whenLacking: "You may struggle with direction, confidence, or starting things.",
    lifeArea: "vision, planning, and the courage to begin",
  },
  Fire: {
    emoji: "🔥",
    color: "#ff7a5c",
    keyword: "Passion & visibility",
    whenStrong: "You're expressive, charismatic, and emotionally alive.",
    whenLacking: "Joy, motivation, or being truly seen can feel hard to access.",
    lifeArea: "self-expression, joy, and being seen",
  },
  Earth: {
    emoji: "🪨",
    color: "#e0b15c",
    keyword: "Stability & trust",
    whenStrong: "You're grounded, loyal, and a safe harbor for others.",
    whenLacking: "Routine, follow-through, and feeling settled can be a battle.",
    lifeArea: "stability, home, and trust",
  },
  Metal: {
    emoji: "⚙️",
    color: "#c9cdd6",
    keyword: "Structure & discipline",
    whenStrong: "You're principled, precise, and good at boundaries.",
    whenLacking: "Discipline, decisions, and saying no may not come easily.",
    lifeArea: "discipline, boundaries, and clarity",
  },
  Water: {
    emoji: "💧",
    color: "#6aa9ff",
    keyword: "Wisdom & flow",
    whenStrong: "You're intuitive, flexible, and a deep thinker.",
    whenLacking: "Adaptability, intuition, and emotional flow can feel blocked.",
    lifeArea: "intuition, communication, and going with the flow",
  },
};

// What the dominant / missing elements suggest you may want to cultivate.
const REMEDY: Record<Element, string> = {
  Wood: "Start something small and your own — a plan, a plant, a project. Wood grows with momentum, and direction is your medicine.",
  Fire: "Let yourself be seen. Post the thing, say the thing, do the social thing. Connection and play recharge you faster than rest alone.",
  Earth: "Build one boring, beautiful routine. A morning ritual, a tidy corner, a standing dinner with a friend. Roots make everything else possible.",
  Metal: "Practice clean edges: one clear 'no', one finished task, one decluttered drawer. Structure turns your chaos into freedom.",
  Water: "Make space to feel and reflect — journaling, water, sleep, deep talks. Your answers arrive when you stop forcing them.",
};

export interface AnswerSection {
  heading: string;
  body: string;
}

export interface Answer {
  headline: string;
  sections: AnswerSection[];
  remedy: string;
}

export interface PopularQuestion {
  id: Theme;
  emoji: string;
  label: string;
  prompt: string;
}

export type Theme =
  | "career"
  | "love"
  | "money"
  | "anxiety"
  | "home"
  | "self"
  | "timing"
  | "friendship";

export const POPULAR_QUESTIONS: PopularQuestion[] = [
  { id: "career", emoji: "💼", label: "Career & purpose", prompt: "What kind of work actually fits me?" },
  { id: "love", emoji: "💞", label: "Love & dating", prompt: "What do I need in love right now?" },
  { id: "money", emoji: "💸", label: "Money & stability", prompt: "What's my relationship with money?" },
  { id: "anxiety", emoji: "🧠", label: "Stress & anxiety", prompt: "How do I deal with feeling overwhelmed?" },
  { id: "home", emoji: "🧳", label: "Home & belonging", prompt: "I live far from home — where do I belong?" },
  { id: "timing", emoji: "⏳", label: "Am I behind?", prompt: "Everyone seems ahead of me. Am I behind?" },
  { id: "self", emoji: "🪞", label: "Who am I, really?", prompt: "Help me understand myself." },
  { id: "friendship", emoji: "🫂", label: "Friendship", prompt: "Why is making real friends so hard?" },
];

const dm = (chart: Chart) => DAY_MASTERS[chart.dayMaster.cn];

// Theme writers — each returns chart-aware sections in a warm, direct voice.
const THEME_WRITERS: Record<Theme, (chart: Chart) => AnswerSection[]> = {
  career: (c) => {
    const p = dm(c);
    const dom = ELEMENT_INFO[c.dominant];
    return [
      {
        heading: "Your working nature",
        body: `As ${p.archetype} (${p.vibe.split(" — ")[0]}), you do your best work when it lets you ${careerFit(c)}. ${p.energy.split(". ")[0]}. — and your chart wants that translated into how you earn, not just how you live.`,
      },
      {
        heading: "Where your edge is",
        body: `Your chart leans heavily into ${c.dominant} (${dom.keyword.toLowerCase()}). ${dom.whenStrong} Careers and roles that reward ${dom.lifeArea} will feel less like grinding and more like flow.`,
      },
      {
        heading: "The real talk",
        body: c.missing.length
          ? `You're light on ${listElements(c.missing)}. Don't pick a path that demands ${ELEMENT_INFO[c.missing[0]].lifeArea} all day — you'll burn out fast. Either build that muscle slowly or partner with people who have it.`
          : `Your elements are fairly balanced, which means you adapt to many fields. Your risk isn't capability — it's commitment. Pick a lane long enough to get good before you switch.`,
      },
    ];
  },
  love: (c) => {
    const p = dm(c);
    return [
      {
        heading: "How you love",
        body: `${p.archetype} loves like ${loveStyle(c)}. ${p.growthEdge}`,
      },
      {
        heading: "What you actually need",
        body: `Because your chart runs strong on ${c.dominant} and ${c.weakest === c.dominant ? "even" : `light on ${c.weakest}`}, the partner who fits you balances rather than mirrors you. You don't need someone identical — you need someone who brings ${ELEMENT_INFO[c.weakest].keyword.toLowerCase()} into your world.`,
      },
      {
        heading: "The pattern to watch",
        body: `Living in a big city far from home, it's easy to confuse intensity with intimacy. ${p.archetype}s especially can ${loveTrap(c)}. Slow is not boring — slow is how something real gets roots.`,
      },
    ];
  },
  money: (c) => {
    const p = dm(c);
    return [
      {
        heading: "Your money energy",
        body: `In Bazi, wealth is the element your Day Master 'controls'. For ${p.archetype}, money tends to come through ${moneyStyle(c)} rather than luck. ${c.dominant === "Earth" || c.dominant === "Metal" ? "Your chart already carries a steady, resourceful streak — lean into it." : "Structure is your missing piece, not income — a system will do more than a raise."}`,
      },
      {
        heading: "Your blind spot",
        body: c.elementCounts.Metal < 1.5
          ? "You're light on Metal — the element of discipline and boundaries. Money tends to leak through soft 'yes'es: rounds of drinks, impulse buys, subscriptions you forgot. Automating your savings beats relying on willpower."
          : "You have enough Metal to be disciplined — your risk is the opposite, hoarding or over-controlling. Money is energy; let some of it flow toward things that actually grow you.",
      },
      {
        heading: "Right now",
        body: "You don't need to be rich to feel safe — you need a buffer and a plan. Three months of expenses set aside will quiet more of your anxiety than any amount of doom-scrolling finance TikTok.",
      },
    ];
  },
  anxiety: (c) => {
    const p = dm(c);
    return [
      {
        heading: "Why it hits you the way it does",
        body: `${p.archetype}s tend to feel overwhelm as ${anxietyShape(c)}. It's not a character flaw — it's your wiring under load.`,
      },
      {
        heading: "Your chart's pressure valve",
        body: `Your elements tilt toward ${c.dominant} and run thin on ${c.weakest}. When you're spiraling, you're usually overusing ${c.dominant} (${ELEMENT_INFO[c.dominant].keyword.toLowerCase()}) and starving ${c.weakest}. ${REMEDY[c.weakest]}`,
      },
      {
        heading: "A grounding move",
        body: "Next time the noise rises: name one thing you can control today and do only that. Anxiety is future-flavored; your power is always in the present-sized task.",
      },
    ];
  },
  home: (c) => {
    const p = dm(c);
    return [
      {
        heading: "Belonging, for someone like you",
        body: `You carry the ${c.zodiac} ${c.zodiacEmoji} year and a ${p.archetype} core. ${homeReading(c)} Home isn't only a place you came from — for you it's increasingly something you build.`,
      },
      {
        heading: "Why the in-between feels heavy",
        body: "Living between cultures, you can feel like a guest everywhere and a local nowhere. That ache is real — but it's also a sign you're growing roots in more than one soil. Few people get to belong to more than one world.",
      },
      {
        heading: "What helps",
        body: `${ELEMENT_INFO[c.elementCounts.Earth < 2 ? "Earth" : c.dominant].whenLacking} ${c.elementCounts.Earth < 2 ? REMEDY.Earth : "Anchor yourself with small rituals that travel — a tea, a playlist, a weekly call home. Portable roots are still roots."}`,
      },
    ];
  },
  self: (c) => {
    const p = dm(c);
    return [
      {
        heading: `You are ${p.archetype} ${p.emoji}`,
        body: p.energy,
      },
      {
        heading: "Your elemental makeup",
        body: `Your chart runs strongest in ${c.dominant} (${ELEMENT_INFO[c.dominant].keyword.toLowerCase()}) and lightest in ${c.weakest}. ${ELEMENT_INFO[c.dominant].whenStrong} ${c.missing.length ? `You're missing ${listElements(c.missing)} entirely — that's not a defect, it's just the part of life you'll consciously have to choose.` : "Your elements are unusually balanced, which makes you a chameleon — gift and challenge both."}`,
      },
      {
        heading: "Your one-line truth",
        body: `${p.growthEdge} Growth for you isn't becoming someone else — it's becoming a fuller version of ${p.archetype.toLowerCase()}.`,
      },
    ];
  },
  timing: (c) => {
    const p = dm(c);
    return [
      {
        heading: "The honest answer: no",
        body: `There is no universal timeline — that's a feed, not a fact. Bazi reads life in 10-year luck cycles, not in semesters. A ${p.archetype} often blooms ${bloomTiming(c)}, and comparison just steals the season you're actually in.`,
      },
      {
        heading: "What your chart says about pace",
        body: `Your strong ${c.dominant} means ${ELEMENT_INFO[c.dominant].whenStrong.toLowerCase()} ${c.weakest !== c.dominant ? `What slows you is ${c.weakest} — ${ELEMENT_INFO[c.weakest].lifeArea}. Build that, and the 'behind' feeling fades.` : ""}`,
      },
      {
        heading: "Reframe",
        body: "The people who look ahead of you are running a different race on a different track. Your only real competition is who you were last year. By that measure — how are you doing?",
      },
    ];
  },
  friendship: (c) => {
    const p = dm(c);
    return [
      {
        heading: "How you connect",
        body: `${p.archetype}s ${friendshipStyle(c)}. In a new city, that means your version of friendship may look different from the loud group-chat ideal — and that's fine.`,
      },
      {
        heading: "Why it's hard right now",
        body: c.elementCounts.Fire < 1.5
          ? "Your chart is light on Fire — the element of visibility and warmth in groups. Crowds can drain rather than fill you, so you may need to engineer connection deliberately instead of waiting for it to happen."
          : "You have the Fire to connect, so the blocker is usually circumstance, not capacity. Adult friendship in a new city is a numbers-and-repetition game more than a chemistry game.",
      },
      {
        heading: "What works",
        body: "Pick repetition over intensity: the same class, court, café, or club, weekly. Friendship is mostly proximity plus time. Show up to the same place enough times and 'strangers' quietly become 'your people'.",
      },
    ];
  },
};

// --- small chart-aware phrasings ---------------------------------------------

function careerFit(c: Chart): string {
  switch (c.dominant) {
    case "Wood": return "build, lead, and grow something over time";
    case "Fire": return "be visible, creative, and connect with people";
    case "Earth": return "create stability, care, and lasting structure";
    case "Metal": return "bring order, precision, and clear standards";
    case "Water": return "think, communicate, strategize, and stay fluid";
  }
}
function loveStyle(c: Chart): string {
  switch (c.dayMaster.element) {
    case "Wood": return "you grow toward someone steadily, loyal once rooted";
    case "Fire": return "you love loudly and warmly, all-in fast";
    case "Earth": return "you love by showing up, reliable and protective";
    case "Metal": return "you love with devotion but high standards";
    case "Water": return "you love deeply and intuitively, reading the unspoken";
  }
}
function loveTrap(c: Chart): string {
  switch (c.dayMaster.element) {
    case "Wood": return "over-give and call it love";
    case "Fire": return "burn hot then ghost when the spark dips";
    case "Earth": return "stay too long out of loyalty";
    case "Metal": return "expect perfection and miss real connection";
    case "Water": return "merge so fully you lose yourself";
  }
}
function moneyStyle(c: Chart): string {
  switch (c.dayMaster.element) {
    case "Wood": return "consistent effort and long-term building";
    case "Fire": return "visibility, personal brand, and people";
    case "Earth": return "patience, assets, and steady accumulation";
    case "Metal": return "skill, precision, and well-run systems";
    case "Water": return "ideas, information, and flexible hustles";
  }
}
function anxietyShape(c: Chart): string {
  switch (c.dayMaster.element) {
    case "Wood": return "frustration and a need to control the plan";
    case "Fire": return "burnout crashes after over-extending";
    case "Earth": return "heavy stuckness and overthinking";
    case "Metal": return "self-criticism and rigid perfectionism";
    case "Water": return "racing thoughts and emotional flooding";
  }
}
function homeReading(c: Chart): string {
  if (c.elementCounts.Earth >= 3) return "You carry a lot of Earth, which means you're literally built to create home wherever you land.";
  if (c.elementCounts.Water >= 3) return "Your strong Water makes you a natural wanderer — flow is your home as much as any address.";
  return "You're adaptable enough to belong in more than one place, even when it doesn't feel that way yet.";
}
function bloomTiming(c: Chart): string {
  switch (c.dayMaster.element) {
    case "Wood": case "Fire": return "earlier with momentum but needs patience to sustain it";
    case "Earth": return "steadily and late-stable — your peak is durable, not flashy";
    case "Metal": return "after refinement — your best era follows a hard-won lesson";
    case "Water": return "in waves — your path zigzags before it pours forward";
  }
}
function friendshipStyle(c: Chart): string {
  switch (c.dayMaster.element) {
    case "Wood": return "bond through shared goals and growing alongside people";
    case "Fire": return "make friends fast and warmly but need to keep the flame fed";
    case "Earth": return "are the loyal anchor friend, slow to open but ride-or-die after";
    case "Metal": return "keep a small, high-quality circle over a big shallow one";
    case "Water": return "connect through deep one-on-one talks more than big groups";
  }
}

function listElements(els: Element[]): string {
  if (els.length === 1) return els[0];
  if (els.length === 2) return `${els[0]} and ${els[1]}`;
  return `${els.slice(0, -1).join(", ")}, and ${els[els.length - 1]}`;
}

export function answerFor(theme: Theme, chart: Chart): Answer {
  const p = dm(chart);
  return {
    headline: `${p.emoji} For ${p.archetype}, ${chart.zodiac} ${chart.zodiacEmoji}`,
    sections: THEME_WRITERS[theme](chart),
    remedy: REMEDY[chart.weakest],
  };
}

// Naive but useful keyword routing for free-text questions.
const THEME_KEYWORDS: Record<Theme, string[]> = {
  career: ["job", "career", "work", "boss", "study", "major", "degree", "purpose", "calling", "promotion", "startup", "business", "internship"],
  love: ["love", "relationship", "boyfriend", "girlfriend", "partner", "dating", "crush", "ex", "marriage", "romance", "situationship", "single"],
  money: ["money", "rich", "finance", "salary", "broke", "rent", "save", "invest", "debt", "wealth", "afford"],
  anxiety: ["anxious", "anxiety", "stress", "overwhelm", "depress", "burnout", "tired", "panic", "scared", "fear", "lonely", "sad", "mental"],
  home: ["home", "belong", "move", "moving", "homesick", "country", "abroad", "immigrant", "expat", "visa", "relocate", "city", "roots", "family"],
  timing: ["behind", "late", "time", "timing", "when", "age", "old", "ahead", "stuck", "future", "should i"],
  friendship: ["friend", "friendship", "social", "lonely", "community", "people", "circle", "connect"],
  self: ["who am i", "myself", "identity", "self", "personality", "purpose", "meaning", "lost", "confused"],
};

export function routeQuestion(text: string): Theme {
  const t = text.toLowerCase();
  let best: Theme = "self";
  let bestScore = 0;
  (Object.keys(THEME_KEYWORDS) as Theme[]).forEach((theme) => {
    const score = THEME_KEYWORDS[theme].reduce((s, kw) => (t.includes(kw) ? s + 1 : s), 0);
    if (score > bestScore) {
      bestScore = score;
      best = theme;
    }
  });
  return best;
}

export function answerCustom(text: string, chart: Chart): Answer {
  const theme = routeQuestion(text);
  const base = answerFor(theme, chart);
  return {
    ...base,
    headline: `“${text.trim()}”`,
  };
}
