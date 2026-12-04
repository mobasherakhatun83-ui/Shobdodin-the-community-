/**
 * Category labels plus the keyword themes used to classify words that arrive
 * from the dictionary API. These are labels only — no word entries live here.
 */

export const FALLBACK_CATEGORY = "দৈনন্দিন";

/** Level labels shown in the filters. */
export const LEVELS = ["সহজ", "মধ্যম", "কঠিন"] as const;

type Theme = { en: string[]; bn: string[] };

export const THEME_KEYWORDS: Record<string, Theme> = {
  দৈনন্দিন: {
    en: [
      "home", "house", "daily", "street", "market", "shop", "clean", "wash", "wear",
      "morning", "evening", "week", "money", "price", "buy", "walk", "sleep", "door",
      "kitchen", "neighbour", "neighbor", "errand", "laundry", "grocery", "habit",
      "street", "town", "village road",
    ],
    bn: ["বাড়ি", "দোকান", "বাজার", "রাস্তা", "পথ", "সকাল", "সন্ধ্যা", "টাকা", "কেনা", "ঘুম", "অভ্যাস", "রোজ", "দৈনন্দিন"],
  },
  অনুভূতি: {
    en: [
      "feeling", "happy", "happiness", "sad", "sorrow", "joy", "angry", "anger", "fear",
      "hope", "love", "kind", "gentle", "comfort", "grief", "delight", "mood", "emotion",
      "tear", "smile", "proud", "pride", "shame", "envy", "grateful", "thankful", "glad",
    ],
    bn: ["খুশি", "দুঃখ", "ভয়", "রাগ", "আনন্দ", "ভালোবাসা", "মন", "অনুভূতি", "কান্না", "হাসি", "গর্ব", "লজ্জা"],
  },
  "মন ও চিন্তা": {
    en: [
      "think", "thought", "mind", "idea", "remember", "forget", "dream", "decide",
      "doubt", "belief", "opinion", "imagine", "curious", "curiosity", "wonder",
      "logic", "reason", "worry", "anxious", "patience", "courage", "confident",
      "attention", "imagination",
    ],
    bn: ["চিন্তা", "ভাবা", "মন", "স্বপ্ন", "সিদ্ধান্ত", "ধৈর্য", "সাহস", "ভয়", "মনে", "বিশ্বাস", "জ্ঞান"],
  },
  প্রকৃতি: {
    en: [
      "tree", "river", "sea", "ocean", "sky", "rain", "wind", "storm", "cloud",
      "flower", "leaf", "forest", "animal", "bird", "fish", "mountain", "soil",
      "earth", "moon", "sun", "season", "weather", "tide", "wave", "dew", "flood",
      "garden", "grass", "stone", "water",
    ],
    bn: ["গাছ", "নদী", "সমুদ্র", "আকাশ", "বৃষ্টি", "বাতাস", "ঝড়", "মেঘ", "ফুল", "পাতা", "বন", "পাখি", "মাছ", "পাহাড়", "চাঁদ", "সূর্য", "ঋতু"],
  },
  "খাদ্য ও স্বাদ": {
    en: [
      "food", "eat", "taste", "cook", "meal", "rice", "bread", "fruit", "vegetable",
      "spice", "sweet", "salt", "hungry", "recipe", "dish", "flavour", "flavor",
      "tea", "milk", "hunger", "appetite", "feast", "dinner", "lunch", "sugar",
    ],
    bn: ["খাবার", "রান্না", "ভাত", "স্বাদ", "ঝাল", "মিষ্টি", "লবণ", "চা", "দুধ", "ক্ষুধা", "ফল", "সবজি", "মসলা"],
  },
  স্বাস্থ্য: {
    en: [
      "health", "doctor", "nurse", "hospital", "medicine", "disease", "sick", "illness",
      "body", "blood", "pain", "fever", "exercise", "rest", "cure", "injury", "diet",
      "vitamin", "recover", "treatment", "antibiotic", "infection", "bacteria",
      "virus", "dose", "drug", "therapy", "clinic", "wound", "allergy", "chronic",
      "immune", "prescription", "healing",
    ],
    bn: ["স্বাস্থ্য", "রোগ", "ওষুধ", "ডাক্তার", "হাসপাতাল", "ব্যথা", "জ্বর", "শরীর", "আঘাত", "সুস্থ", "অসুস্থ"],
  },
  "পরিবার ও সমাজ": {
    en: [
      "family", "mother", "father", "brother", "sister", "child", "friend", "village",
      "community", "people", "society", "marriage", "wedding", "custom", "tradition",
      "elder", "guest", "trust", "duty", "help", "relative", "neighbourhood",
      "neighbourhood", "stranger", "crowd", "generation",
    ],
    bn: ["পরিবার", "মা", "বাবা", "ভাই", "বোন", "বন্ধু", "সমাজ", "গ্রাম", "বিয়ে", "প্রথা", "অতিথি", "দায়িত্ব", "স্বাধীনতা", "সম্প্রদায়"],
  },
  "শিল্প ও ভাষা": {
    en: [
      "language", "word", "poem", "poetry", "story", "song", "music", "dance", "paint",
      "drawing", "colour", "color", "write", "reading", "novel", "drama", "art",
      "museum", "theatre", "culture", "voice", "melody", "rhyme", "sentence", "grammar",
    ],
    bn: ["ভাষা", "শব্দ", "কবিতা", "গল্প", "গান", "সংগীত", "নাচ", "ছবি", "রঙ", "লেখা", "পড়া", "অভিনয়", "সংস্কৃতি"],
  },
  "কাজ ও শিক্ষা": {
    en: [
      "work", "job", "office", "teach", "teacher", "student", "school", "study",
      "exam", "salary", "career", "business", "manage", "report", "skill", "train",
      "practice", "meeting", "deadline", "employ", "lesson", "learn", "class",
      "university", "homework",
    ],
    bn: ["কাজ", "চাকরি", "অফিস", "শিক্ষক", "শিক্ষার্থী", "স্কুল", "পড়া", "পরীক্ষা", "বেতন", "ব্যবসা", "শেখা", "ক্লাস"],
  },
  প্রযুক্তি: {
    en: [
      "computer", "screen", "phone", "software", "data", "digital", "network", "machine",
      "robot", "battery", "internet", "device", "code", "program", "electric", "signal",
      "technology", "circuit", "server", "keyboard", "password",
    ],
    bn: ["কম্পিউটার", "ফোন", "সফটওয়্যার", "ইন্টারনেট", "যন্ত্র", "বিদ্যুৎ", "প্রযুক্তি", "স্ক্রিন", "সংকেত"],
  },
  ভ্রমণ: {
    en: [
      "travel", "journey", "train", "bus", "ticket", "luggage", "hotel", "tourist",
      "map", "flight", "border", "arrive", "depart", "guide", "visit", "foreign",
      "voyage", "destination", "airport", "passport",
    ],
    bn: ["ভ্রমণ", "যাত্রা", "ট্রেন", "বাস", "টিকিট", "হোটেল", "মানচিত্র", "বিমানবন্দর", "দেশ", "গন্তব্য"],
  },
  সময়: {
    en: [
      "time", "day", "month", "year", "hour", "minute", "moment", "future", "past",
      "present", "early", "late", "delay", "calendar", "clock", "noon", "night",
      "deadline", "duration", "hourly", "schedule",
    ],
    bn: ["সময়", "দিন", "মাস", "বছর", "ঘণ্টা", "মিনিট", "মুহূর্ত", "ভবিষ্যৎ", "অতীত", "ঘড়ি", "বিলম্ব", "রাত"],
  },
};

/** Classify a word from its own definition, synonyms, Bengali gloss and meaning. */
export function classifyCategory(input: {
  headword: string;
  definition: string;
  synonyms: string[];
  bengali: string;
  meaningBn: string;
}): string {
  const haystack =
    `${input.headword} ${input.definition} ${input.synonyms.join(" ")} ` +
    `${input.bengali} ${input.meaningBn}`.toLowerCase();

  let bestBn = FALLBACK_CATEGORY;
  let bestBnScore = 0;
  let bestEn = FALLBACK_CATEGORY;
  let bestEnScore = 0;

  for (const [category, theme] of Object.entries(THEME_KEYWORDS)) {
    let enScore = 0;
    let bnScore = 0;
    for (const keyword of theme.en) {
      // whole words only: "wind" must not match "window", "rest" not "forest"
      if (new RegExp(`\\b${keyword}\\b`, "i").test(haystack)) enScore += 1;
    }
    for (const keyword of theme.bn) {
      if (haystack.includes(keyword)) bnScore += 1;
    }
    if (bnScore > bestBnScore) {
      bestBn = category;
      bestBnScore = bnScore;
    }
    if (enScore > bestEnScore) {
      bestEn = category;
      bestEnScore = enScore;
    }
  }

  // A Bengali keyword is strong evidence on its own; English needs two hits
  // before we trust it. Otherwise stay neutral.
  if (bestBnScore >= 1) return bestBn;
  if (bestEnScore >= 2) return bestEn;
  return FALLBACK_CATEGORY;
}

/** Level from corpus frequency (occurrences per million). */
export function levelFromFrequency(freq: number | null): string {
  if (freq === null) return "মধ্যম";
  if (freq >= 20) return "সহজ";
  if (freq >= 1) return "মধ্যম";
  return "কঠিন";
}
