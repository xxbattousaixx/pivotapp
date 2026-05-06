/**
 * Pivot — habit marketplace data.
 *
 * Suggestions describe the habits available in the Discover marketplace.
 * All "rich" fields (difficulty, frequency, popularity, etc.) are optional
 * so older actions persisted to AsyncStorage continue to work without
 * migration. Helpers below safely read those fields with defaults.
 */

export const ICONS: Record<string, string> = {
  coffee: "coffee",
  dumbbell: "activity",
  book: "book-open",
  wallet: "credit-card",
  moon: "moon",
  droplet: "droplet",
  heart: "heart",
  zap: "zap",
  leaf: "sun",
  dollar: "dollar-sign",
  activity: "activity",
  // additions
  sun: "sun",
  feather: "feather",
  edit: "edit-3",
  smile: "smile",
  trending: "trending-up",
  lock: "lock",
  globe: "globe",
  award: "award",
  user: "user",
  watch: "watch",
  music: "music",
  inbox: "inbox",
  clock: "clock",
  target: "target",
  shield: "shield",
  // more icons
  briefcase: "briefcase",
  calendar: "calendar",
  shopping_cart: "shopping-cart",
  shopping_bag: "shopping-bag",
  percent: "percent",
  tag: "tag",
  phone: "phone",
  smartphone: "smartphone",
  home: "home",
  book_open: "book-open",
  tv: "tv",
  scissors: "scissors",
  thermometer: "thermometer",
  users: "users",
  message_circle: "message-circle",
  map_pin: "map-pin",
  map: "map",
  mic: "mic",
  file_text: "file-text",
  trash: "trash",
  trash_2: "trash-2",
  camera: "camera",
  video: "video",
  headphones: "headphones",
  search: "search",
  bell: "bell",
  star: "star",
  pie_chart: "pie-chart",
  bar_chart: "bar-chart",
  align_justify: "align-justify",
  list: "list",
  check_circle: "check-circle",
  x_circle: "x-circle",
  navigation: "navigation",
  compass: "compass",
  send: "send",
  play_circle: "play-circle",
  pause_circle: "pause-circle",
  stop_circle: "stop-circle",
  power: "power",
};

export type Category = "wealth" | "health" | "mind";
export type Difficulty = "easy" | "medium" | "hard";
export type Frequency = "daily" | "weekly";

export interface Suggestion {
  id: string;
  icon: string;
  title: string;
  desc: string;
  points: number;
  category: Category;
  dailyValue: number;
  unit: string;
  // ----- Rich marketplace fields (all optional for back-compat) -----
  /** One-paragraph deeper explanation shown in the detail sheet. */
  longDesc?: string;
  /** Effort level — drives badges, sorting, and recommendation. */
  difficulty?: Difficulty;
  /** Cadence — most habits are daily; weekly ones get a different label. */
  frequency?: Frequency;
  /** Approximate minutes to complete (used in cards, "5 min"). */
  minutes?: number;
  /** 0–100 popularity score, drives sorting & "trending" badge. */
  popularity?: number;
  /** Whether this is currently surging in the community feed. */
  trending?: boolean;
  /** Free-form tags for search ("morning", "no-spend", "mindfulness"). */
  tags?: string[];
  /** Tiny slogan / outcome ("Save $2.4k/year"). Shown under the title. */
  proof?: string;
}

export const SUGGESTIONS: Suggestion[] = [
  // Wealth ----------------------------------------------------------------
  {
    id: "s1", icon: "coffee", title: "Skip the $6.50 coffee", desc: "Brew at home instead",
    longDesc:
      "A daily café latte runs about $6.50. Brewing at home for a year saves over $2,300 — invested at 7%, that compounds to roughly $33k in 10 years.",
    points: 15, category: "wealth", dailyValue: 6.5, unit: "$",
    difficulty: "easy", frequency: "daily", minutes: 3, popularity: 96,
    trending: true, tags: ["morning", "money", "no-spend"],
    proof: "Saves ~$2.4k/year",
  },
  {
    id: "s6", icon: "wallet", title: "No takeout today", desc: "Cook one meal you'd normally order",
    longDesc:
      "Average DoorDash order with fees and tip: about $32. Even a single homemade swap a day clears $11k a year.",
    points: 20, category: "wealth", dailyValue: 12, unit: "$",
    difficulty: "medium", frequency: "daily", minutes: 25, popularity: 73,
    tags: ["food", "no-spend", "evening"],
    proof: "Saves ~$4.4k/year",
  },
  {
    id: "s10", icon: "dollar", title: "Invest $20", desc: "Index fund auto-buy",
    longDesc:
      "$20 a day into a broad index averages ~$300k after 20 years at historical returns. The hardest part is starting.",
    points: 40, category: "wealth", dailyValue: 20, unit: "$",
    difficulty: "medium", frequency: "daily", minutes: 1, popularity: 81,
    trending: true, tags: ["money", "investing", "compound"],
    proof: "Compounds to ~$300k/20yr",
  },
  {
    id: "s13", icon: "edit", title: "Track every dollar", desc: "Log expenses in 60 seconds",
    longDesc:
      "People who track spending save 15–20% more on average. The act of writing it down is the intervention.",
    points: 15, category: "wealth", dailyValue: 1, unit: "log",
    difficulty: "easy", frequency: "daily", minutes: 1, popularity: 64,
    tags: ["money", "awareness"],
    proof: "Saves ~15% of spend",
  },
  {
    id: "s14", icon: "lock", title: "No-spend evening", desc: "Don't open a shopping app after 6pm",
    longDesc:
      "Most impulse purchases happen between 6pm and midnight. One no-buy evening a day cuts impulse spending by ~40%.",
    points: 20, category: "wealth", dailyValue: 8, unit: "$",
    difficulty: "medium", frequency: "daily", minutes: 0, popularity: 58,
    tags: ["money", "no-spend", "evening"],
    proof: "Cuts impulse spend ~40%",
  },
  {
    id: "s15", icon: "trending", title: "Review investments", desc: "Glance at portfolio, no trades",
    longDesc:
      "A weekly look-and-leave review keeps you informed without triggering panic trades. Buy-and-hold wins.",
    points: 10, category: "wealth", dailyValue: 1, unit: "review",
    difficulty: "easy", frequency: "weekly", minutes: 5, popularity: 42,
    tags: ["money", "investing", "weekly"],
  },

  // Health ----------------------------------------------------------------
  {
    id: "s2", icon: "dumbbell", title: "20-minute workout", desc: "Strength or cardio",
    longDesc:
      "Twenty minutes of moderate-to-vigorous activity, four times a week, reduces all-cause mortality risk by ~30%.",
    points: 25, category: "health", dailyValue: 20, unit: "min",
    difficulty: "medium", frequency: "daily", minutes: 20, popularity: 89,
    trending: true, tags: ["fitness", "morning", "energy"],
    proof: "Adds ~3 years of life",
  },
  {
    id: "s4", icon: "droplet", title: "Drink 8 glasses of water", desc: "Hydration baseline",
    longDesc:
      "Mild dehydration measurably reduces focus, mood, and energy. A 2-litre baseline is the simplest brain hack you have.",
    points: 10, category: "health", dailyValue: 64, unit: "oz",
    difficulty: "easy", frequency: "daily", minutes: 0, popularity: 92,
    tags: ["hydration", "morning", "energy"],
  },
  {
    id: "s5", icon: "moon", title: "Sleep before 11pm", desc: "Protect tomorrow",
    longDesc:
      "An 11pm bedtime aligns with your cortisol cycle. Going to bed an hour earlier is more impactful than any supplement.",
    points: 30, category: "health", dailyValue: 1, unit: "night",
    difficulty: "hard", frequency: "daily", minutes: 0, popularity: 78,
    tags: ["sleep", "evening", "recovery"],
    proof: "+1 hour deep sleep",
  },
  {
    id: "s9", icon: "leaf", title: "Walk 8,000 steps", desc: "Move through your day",
    longDesc:
      "8,000 steps a day captures most of the longevity benefit of 10,000 — a more achievable target with similar payoff.",
    points: 20, category: "health", dailyValue: 8000, unit: "steps",
    difficulty: "easy", frequency: "daily", minutes: 60, popularity: 85,
    tags: ["fitness", "movement", "outdoors"],
  },
  {
    id: "s16", icon: "sun", title: "10 min sunlight", desc: "Within 30 min of waking",
    longDesc:
      "Morning sunlight resets your circadian rhythm and boosts cortisol when you want it — so it crashes when you want sleep.",
    points: 10, category: "health", dailyValue: 10, unit: "min",
    difficulty: "easy", frequency: "daily", minutes: 10, popularity: 71,
    trending: true, tags: ["morning", "sleep", "energy"],
  },
  {
    id: "s17", icon: "smile", title: "Eat a real breakfast", desc: "Protein + fiber, no rush",
    longDesc:
      "A 30g-protein breakfast crushes mid-morning cravings and sets steady energy through lunch without the crash.",
    points: 15, category: "health", dailyValue: 1, unit: "meal",
    difficulty: "medium", frequency: "daily", minutes: 15, popularity: 66,
    tags: ["food", "morning", "energy"],
  },
  {
    id: "s18", icon: "watch", title: "5-min stretch", desc: "Loosen hips & shoulders",
    longDesc:
      "Five minutes of mobility work prevents the chronic stiffness desk workers accumulate. Compound interest for your spine.",
    points: 5, category: "health", dailyValue: 5, unit: "min",
    difficulty: "easy", frequency: "daily", minutes: 5, popularity: 57,
    tags: ["fitness", "recovery", "morning"],
  },

  // Mind ------------------------------------------------------------------
  {
    id: "s3", icon: "book", title: "Read for 15 minutes", desc: "Any book of your choosing",
    longDesc:
      "Fifteen minutes a day adds up to ~18 books a year. The compounding effect on your vocabulary and pattern-matching is hard to overstate.",
    points: 20, category: "mind", dailyValue: 15, unit: "min",
    difficulty: "easy", frequency: "daily", minutes: 15, popularity: 88,
    trending: true, tags: ["learning", "evening", "calm"],
    proof: "~18 books / year",
  },
  {
    id: "s7", icon: "zap", title: "Deep work block", desc: "90 minutes, no phone",
    longDesc:
      "One uninterrupted 90-minute block creates more output than four hours of distracted work. Phone-in-another-room is the rule.",
    points: 35, category: "mind", dailyValue: 90, unit: "min",
    difficulty: "hard", frequency: "daily", minutes: 90, popularity: 64,
    tags: ["focus", "work", "morning"],
    proof: "2x output vs distracted",
  },
  {
    id: "s8", icon: "heart", title: "Call someone you love", desc: "10 minutes of connection",
    longDesc:
      "Loneliness ranks alongside smoking as a mortality risk. A short call to a friend or family member is the antidote — and the easiest habit on this list to forget.",
    points: 15, category: "mind", dailyValue: 10, unit: "min",
    difficulty: "easy", frequency: "weekly", minutes: 10, popularity: 70,
    tags: ["connection", "evening", "weekly"],
  },
  {
    id: "s11", icon: "activity", title: "No social until noon", desc: "Reclaim your morning",
    longDesc:
      "Phone-first mornings flood your brain with other people's priorities. Protecting the first three hours pays back in focus all day.",
    points: 15, category: "mind", dailyValue: 1, unit: "morning",
    difficulty: "medium", frequency: "daily", minutes: 0, popularity: 76,
    trending: true, tags: ["focus", "morning", "digital-minimalism"],
  },
  {
    id: "s12", icon: "feather", title: "Learn 5 new words", desc: "Build vocabulary slowly",
    points: 10, category: "mind", dailyValue: 5, unit: "words",
    longDesc:
      "Five words a day is 1,825 words a year — about a third of an active adult's working vocabulary. Languages compound.",
    difficulty: "easy", frequency: "daily", minutes: 5, popularity: 48,
    tags: ["learning", "language"],
  },
  {
    id: "s19", icon: "edit", title: "Journal 1 page", desc: "Whatever's in your head",
    longDesc:
      "Morning pages clear the mental cache. A single page (~250 words) is enough to drop anxiety baseline measurably within two weeks.",
    points: 20, category: "mind", dailyValue: 1, unit: "page",
    difficulty: "easy", frequency: "daily", minutes: 10, popularity: 62,
    tags: ["mindfulness", "morning", "calm"],
  },
  {
    id: "s20", icon: "clock", title: "10 min meditation", desc: "Sit and notice",
    longDesc:
      "A consistent ten minutes a day measurably thickens the prefrontal cortex within eight weeks. Calm, on demand.",
    points: 20, category: "mind", dailyValue: 10, unit: "min",
    difficulty: "medium", frequency: "daily", minutes: 10, popularity: 79,
    trending: true, tags: ["mindfulness", "calm", "morning"],
    proof: "Cuts cortisol ~20%",
  },
  {
    id: "s21", icon: "inbox", title: "Inbox zero", desc: "Clear or archive every email",
    longDesc:
      "Open inboxes are open loops. A daily zeroing ritual stops emails from running your morning attention.",
    points: 15, category: "mind", dailyValue: 1, unit: "inbox",
    difficulty: "medium", frequency: "weekly", minutes: 20, popularity: 41,
    tags: ["focus", "work", "weekly"],
  },
  {
    id: "s22", icon: "target", title: "Plan tomorrow tonight", desc: "Top 3 tasks before bed",
    longDesc:
      "Writing tomorrow's three priorities tonight kills morning decision fatigue. You wake up with momentum, not a blank page.",
    points: 15, category: "mind", dailyValue: 3, unit: "tasks",
    difficulty: "easy", frequency: "daily", minutes: 5, popularity: 68,
    tags: ["focus", "evening", "planning"],
  },
  {
    id: "s23", icon: "shield", title: "One screen-free hour", desc: "Anywhere in the day",
    longDesc:
      "A single contiguous screen-free hour reduces the dopamine baseline drift that makes everything else feel boring.",
    points: 20, category: "mind", dailyValue: 60, unit: "min",
    difficulty: "medium", frequency: "daily", minutes: 60, popularity: 55,
    tags: ["digital-minimalism", "calm"],
  },
  {
    id: "s24", icon: "music", title: "Play, don't perform", desc: "15 min of an instrument or art",
    longDesc:
      "Creative play — without an outcome — drops stress markers within minutes. The point is the doing, not the result.",
    points: 15, category: "mind", dailyValue: 15, unit: "min",
    difficulty: "easy", frequency: "daily", minutes: 15, popularity: 38,
    tags: ["creativity", "calm", "evening"],
  },
  
  // ----- WEALTH ADDITIONS -----
  { id: "s25", icon: "briefcase", title: "Log side hustle", desc: "Spend 10 mins on secondary income", longDesc: "Track time or brainstorm the next step for a side project. Consistent small actions snowball into extra income streams.", points: 20, category: "wealth", dailyValue: 10, unit: "min", difficulty: "medium", frequency: "daily", minutes: 10, popularity: 45, tags: ["money", "hustle", "evening"] },
  { id: "s26", icon: "phone", title: "Negotiate a bill", desc: "Call your ISP or insurance", longDesc: "A simple 15-minute call can save you hundreds a year. Providers often have retention discounts if you just ask.", points: 50, category: "wealth", dailyValue: 1, unit: "bill", difficulty: "hard", frequency: "weekly", minutes: 15, popularity: 30, tags: ["money", "negotiation", "savings"], trending: true },
  { id: "s27", icon: "shopping_cart", title: "Meal prep Sunday", desc: "Cook ahead to avoid takeout", longDesc: "Prep lunches for the week. Saves an average of $50-$100 and ensures you eat healthier during busy work days.", points: 40, category: "wealth", dailyValue: 1, unit: "prep", difficulty: "hard", frequency: "weekly", minutes: 60, popularity: 82, tags: ["money", "food", "prep"], trending: true, proof: "Saves ~$3k/year" },
  { id: "s28", icon: "shopping_bag", title: "Brown-bag lunch", desc: "Bring your own lunch", longDesc: "Buying a $15 lunch every workday costs almost $4,000 a year. Packing leftovers cuts this to a fraction.", points: 15, category: "wealth", dailyValue: 15, unit: "$", difficulty: "easy", frequency: "daily", minutes: 5, popularity: 75, tags: ["money", "food", "no-spend"], proof: "Saves ~$3.8k/year" },
  { id: "s29", icon: "x_circle", title: "Cancel 1 sub", desc: "Find and kill an unused sub", longDesc: "Go through your statement. Find that streaming service or app you haven't used in a month and cancel it.", points: 25, category: "wealth", dailyValue: 1, unit: "sub", difficulty: "medium", frequency: "weekly", minutes: 10, popularity: 60, tags: ["money", "audit", "savings"] },
  { id: "s30", icon: "tag", title: "Sell something", desc: "List one unused item online", longDesc: "Declutter your space and turn dust-gatherers into cash. Listing takes 5 minutes.", points: 30, category: "wealth", dailyValue: 1, unit: "item", difficulty: "medium", frequency: "weekly", minutes: 10, popularity: 55, tags: ["money", "declutter", "hustle"] },
  { id: "s31", icon: "book_open", title: "Read finance chapter", desc: "Educate yourself", longDesc: "Read one chapter of a personal finance book. Financial literacy is the highest ROI skill you can acquire.", points: 20, category: "wealth", dailyValue: 15, unit: "min", difficulty: "easy", frequency: "daily", minutes: 15, popularity: 68, tags: ["money", "learning", "books"] },
  { id: "s32", icon: "check_circle", title: "Auto-save transfer", desc: "Move money before you see it", longDesc: "Set up a recurring transfer to savings on payday. Pay yourself first, live on the rest.", points: 40, category: "wealth", dailyValue: 1, unit: "transfer", difficulty: "easy", frequency: "weekly", minutes: 5, popularity: 88, tags: ["money", "automation", "savings"], trending: true },
  { id: "s33", icon: "shopping_cart", title: "Buy generic", desc: "Swap one name brand for store brand", longDesc: "Store brands are often made in the same factories as name brands. A simple swap saves 20-30% on groceries.", points: 10, category: "wealth", dailyValue: 5, unit: "$", difficulty: "easy", frequency: "daily", minutes: 0, popularity: 70, tags: ["money", "groceries", "savings"] },
  { id: "s34", icon: "droplet", title: "Pack water bottle", desc: "Stop buying bottled water", longDesc: "Saves money and reduces plastic waste. A $2 bottle a day is $730 a year.", points: 5, category: "wealth", dailyValue: 2, unit: "$", difficulty: "easy", frequency: "daily", minutes: 1, popularity: 90, tags: ["money", "environment", "no-spend"] },
  { id: "s35", icon: "map_pin", title: "Batch errands", desc: "Save gas and time", longDesc: "Do all your shopping in one trip instead of multiple trips. Saves gas money and hours of your weekend.", points: 15, category: "wealth", dailyValue: 1, unit: "trip", difficulty: "medium", frequency: "weekly", minutes: 0, popularity: 62, tags: ["money", "efficiency", "time"] },
  { id: "s36", icon: "shopping_bag", title: "Buy secondhand", desc: "Thrift before retail", longDesc: "Need clothes or furniture? Check thrift stores or online marketplaces before buying new to save 50-80%.", points: 20, category: "wealth", dailyValue: 1, unit: "item", difficulty: "medium", frequency: "weekly", minutes: 20, popularity: 58, tags: ["money", "shopping", "savings"] },
  { id: "s37", icon: "clock", title: "Delay purchases 24h", desc: "Sleep on it", longDesc: "Put it in your cart, but don't check out until tomorrow. Most impulses fade overnight.", points: 25, category: "wealth", dailyValue: 1, unit: "delay", difficulty: "medium", frequency: "daily", minutes: 0, popularity: 85, tags: ["money", "mindset", "no-spend"], trending: true, proof: "Kills impulse buys" },
  { id: "s38", icon: "pie_chart", title: "Track net worth", desc: "Update your spreadsheet", longDesc: "What gets measured gets managed. A monthly net worth check keeps you focused on the big picture.", points: 30, category: "wealth", dailyValue: 1, unit: "update", difficulty: "medium", frequency: "weekly", minutes: 15, popularity: 65, tags: ["money", "tracking", "big-picture"] },
  { id: "s39", icon: "smartphone", title: "Use cashback app", desc: "Scan receipts or activate offers", longDesc: "Takes 30 seconds before or after shopping to earn 1-5% back on things you were buying anyway.", points: 10, category: "wealth", dailyValue: 1, unit: "scan", difficulty: "easy", frequency: "daily", minutes: 2, popularity: 50, tags: ["money", "hacks", "savings"] },
  { id: "s40", icon: "file_text", title: "Refinance check", desc: "Check rates for loans", longDesc: "Spend 10 minutes checking if you can get a better rate on your mortgage, auto loan, or student loans.", points: 40, category: "wealth", dailyValue: 1, unit: "check", difficulty: "hard", frequency: "weekly", minutes: 10, popularity: 20, tags: ["money", "debt", "high-impact"] },
  { id: "s41", icon: "search", title: "Price comparison", desc: "Check 3 stores before buying", longDesc: "Don't just buy from the first place you see. Taking 2 minutes to check competitors often yields a 10-20% discount.", points: 15, category: "wealth", dailyValue: 1, unit: "search", difficulty: "easy", frequency: "daily", minutes: 5, popularity: 72, tags: ["money", "shopping", "savings"] },
  { id: "s42", icon: "percent", title: "Coupon stack", desc: "Find a promo code", longDesc: "Never check out online without searching for a promo code or using a browser extension.", points: 10, category: "wealth", dailyValue: 1, unit: "code", difficulty: "easy", frequency: "daily", minutes: 2, popularity: 80, tags: ["money", "shopping", "hacks"] },
  { id: "s43", icon: "target", title: "Pay yourself first", desc: "Transfer to savings on payday", longDesc: "Don't save what's left after spending; spend what's left after saving. Immediate transfer.", points: 35, category: "wealth", dailyValue: 1, unit: "transfer", difficulty: "medium", frequency: "weekly", minutes: 5, popularity: 78, tags: ["money", "mindset", "automation"] },
  { id: "s44", icon: "phone", title: "Renegotiate phone plan", desc: "Call your carrier", longDesc: "Switching to an MVNO or threatening to leave can cut your phone bill in half for the same service.", points: 50, category: "wealth", dailyValue: 1, unit: "call", difficulty: "hard", frequency: "weekly", minutes: 20, popularity: 35, tags: ["money", "negotiation", "bills"] },
  { id: "s45", icon: "scissors", title: "DIY it", desc: "Fix something yourself", longDesc: "Instead of hiring a professional for a minor repair, watch a YouTube tutorial and do it yourself.", points: 30, category: "wealth", dailyValue: 1, unit: "fix", difficulty: "hard", frequency: "weekly", minutes: 60, popularity: 40, tags: ["money", "skills", "savings"] },
  { id: "s46", icon: "credit-card", title: "Avoid ATM fees", desc: "Plan your cash withdrawals", longDesc: "$3 here and $4 there adds up. Only use in-network ATMs or get cash back at the grocery store.", points: 5, category: "wealth", dailyValue: 3, unit: "$", difficulty: "easy", frequency: "daily", minutes: 0, popularity: 60, tags: ["money", "fees", "awareness"] },
  { id: "s47", icon: "book", title: "Use the library", desc: "Borrow instead of buy", longDesc: "Books, movies, tools, museum passes. The library is a cheat code for free entertainment.", points: 20, category: "wealth", dailyValue: 15, unit: "$", difficulty: "easy", frequency: "weekly", minutes: 30, popularity: 75, tags: ["money", "reading", "free"] },
  { id: "s48", icon: "coffee", title: "Thermos coffee", desc: "Bring coffee from home", longDesc: "A quality thermos keeps your home brew hot all day, completely eliminating the afternoon café run.", points: 15, category: "wealth", dailyValue: 5, unit: "$", difficulty: "easy", frequency: "daily", minutes: 2, popularity: 88, tags: ["money", "coffee", "no-spend"] },
  { id: "s49", icon: "trending-up", title: "Avoid lifestyle creep", desc: "Save your raise", longDesc: "When you get a raise or bonus, immediately divert 50-100% of the extra money to investments.", points: 50, category: "wealth", dailyValue: 1, unit: "action", difficulty: "hard", frequency: "weekly", minutes: 5, popularity: 65, tags: ["money", "mindset", "investing"], trending: true },

  // ----- HEALTH ADDITIONS -----
  { id: "s50", icon: "thermometer", title: "Cold shower", desc: "2 minutes cold exposure", longDesc: "Cold exposure spikes dopamine and adrenaline, building mental resilience and waking you up instantly.", points: 30, category: "health", dailyValue: 2, unit: "min", difficulty: "hard", frequency: "daily", minutes: 2, popularity: 70, tags: ["health", "morning", "resilience"], trending: true, proof: "Massive dopamine spike" },
  { id: "s51", icon: "sun", title: "Sauna session", desc: "15 mins in the heat", longDesc: "Regular sauna use is linked to improved cardiovascular health and reduced all-cause mortality.", points: 25, category: "health", dailyValue: 15, unit: "min", difficulty: "medium", frequency: "weekly", minutes: 15, popularity: 62, tags: ["health", "recovery", "heat"] },
  { id: "s52", icon: "activity", title: "Zone 2 cardio", desc: "45 mins steady state", longDesc: "Exercising at a pace where you can still hold a conversation builds your aerobic base and mitochondrial density.", points: 40, category: "health", dailyValue: 45, unit: "min", difficulty: "hard", frequency: "weekly", minutes: 45, popularity: 75, tags: ["health", "fitness", "cardio"], trending: true },
  { id: "s53", icon: "shopping_cart", title: "Eat 5 veggies", desc: "Hit your micronutrients", longDesc: "Aim for 5 different colored vegetables today. Fiber and phytonutrients are the foundation of gut health.", points: 25, category: "health", dailyValue: 5, unit: "servings", difficulty: "medium", frequency: "daily", minutes: 0, popularity: 80, tags: ["health", "nutrition", "food"] },
  { id: "s54", icon: "sun", title: "Take vitamin D", desc: "Supplement your sun", longDesc: "Most people are deficient. Vitamin D is crucial for immune function, bone health, and mood.", points: 10, category: "health", dailyValue: 1, unit: "pill", difficulty: "easy", frequency: "daily", minutes: 1, popularity: 85, tags: ["health", "supplements", "morning"] },
  { id: "s55", icon: "activity", title: "Foam roll", desc: "10 mins myofascial release", longDesc: "Release tension in your quads, IT bands, and upper back to improve mobility and reduce injury risk.", points: 15, category: "health", dailyValue: 10, unit: "min", difficulty: "easy", frequency: "daily", minutes: 10, popularity: 50, tags: ["health", "recovery", "mobility"] },
  { id: "s56", icon: "droplet", title: "Swim 30 mins", desc: "Zero-impact cardio", longDesc: "Swimming provides a full-body workout while being incredibly gentle on your joints.", points: 35, category: "health", dailyValue: 30, unit: "min", difficulty: "hard", frequency: "weekly", minutes: 30, popularity: 40, tags: ["health", "fitness", "cardio"] },
  { id: "s57", icon: "navigation", title: "Bike commute", desc: "Ride instead of drive", longDesc: "Burn calories instead of gas. Even a short bike commute adds significant daily activity.", points: 40, category: "health", dailyValue: 1, unit: "trip", difficulty: "hard", frequency: "daily", minutes: 30, popularity: 45, tags: ["health", "fitness", "environment"] },
  { id: "s58", icon: "check_circle", title: "Posture check", desc: "Correct yourself hourly", longDesc: "Set a subtle timer. When it goes off, pull your shoulders back and tuck your chin.", points: 10, category: "health", dailyValue: 8, unit: "checks", difficulty: "easy", frequency: "daily", minutes: 0, popularity: 68, tags: ["health", "desk-job", "awareness"] },
  { id: "s59", icon: "x_circle", title: "No alcohol today", desc: "Give your liver a break", longDesc: "Even moderate alcohol disrupts sleep architecture. A dry day guarantees better recovery tonight.", points: 20, category: "health", dailyValue: 1, unit: "day", difficulty: "medium", frequency: "daily", minutes: 0, popularity: 82, tags: ["health", "recovery", "sleep"], trending: true },
  { id: "s60", icon: "arrow-up", title: "Take the stairs", desc: "Skip the elevator", longDesc: "Incidental exercise adds up. Committing to the stairs builds leg strength and burns calories passively.", points: 15, category: "health", dailyValue: 1, unit: "day", difficulty: "easy", frequency: "daily", minutes: 5, popularity: 78, tags: ["health", "movement", "daily"] },
  { id: "s61", icon: "map_pin", title: "Park far away", desc: "Force extra steps", longDesc: "Park at the very back of the lot. It saves you the stress of finding a spot and adds a quick walk.", points: 10, category: "health", dailyValue: 1, unit: "trip", difficulty: "easy", frequency: "daily", minutes: 5, popularity: 65, tags: ["health", "movement", "hacks"] },
  { id: "s62", icon: "activity", title: "Bodyweight circuit", desc: "15 mins push/pull/squat", longDesc: "You don't need a gym. Pushups, pull-ups, and squats are enough to maintain muscle mass.", points: 25, category: "health", dailyValue: 15, unit: "min", difficulty: "medium", frequency: "daily", minutes: 15, popularity: 85, tags: ["health", "fitness", "home-workout"] },
  { id: "s63", icon: "droplet", title: "1L water upon waking", desc: "Hydrate before coffee", longDesc: "You wake up dehydrated. Drinking a liter of water before caffeine kicks your metabolism into gear.", points: 15, category: "health", dailyValue: 32, unit: "oz", difficulty: "easy", frequency: "daily", minutes: 2, popularity: 90, tags: ["health", "morning", "hydration"], trending: true },
  { id: "s64", icon: "smile", title: "Floss", desc: "Protect your gums", longDesc: "Gum health is directly linked to heart health. Flossing is non-negotiable for longevity.", points: 10, category: "health", dailyValue: 1, unit: "session", difficulty: "easy", frequency: "daily", minutes: 2, popularity: 88, tags: ["health", "hygiene", "evening"] },
  { id: "s65", icon: "arrow-up", title: "Stand desk interval", desc: "Stand for 30 mins", longDesc: "Break up long periods of sitting. Standing engages your core and burns slightly more calories.", points: 15, category: "health", dailyValue: 30, unit: "min", difficulty: "easy", frequency: "daily", minutes: 30, popularity: 60, tags: ["health", "desk-job", "movement"] },
  { id: "s66", icon: "target", title: "Protein-first dinner", desc: "Center the meal on protein", longDesc: "Prioritizing protein keeps you full, preserves muscle, and prevents late-night snacking.", points: 20, category: "health", dailyValue: 30, unit: "g", difficulty: "medium", frequency: "daily", minutes: 0, popularity: 75, tags: ["health", "nutrition", "food"] },
  { id: "s67", icon: "activity", title: "Mobility yoga", desc: "15 mins active stretch", longDesc: "Move through a flow to lubricate joints. Essential if you lift heavy or sit all day.", points: 20, category: "health", dailyValue: 15, unit: "min", difficulty: "medium", frequency: "daily", minutes: 15, popularity: 82, tags: ["health", "recovery", "yoga"], trending: true },
  { id: "s68", icon: "list", title: "Track macros", desc: "Log your food", longDesc: "Understanding exactly how many carbs, fats, and proteins you eat is eye-opening for body composition.", points: 25, category: "health", dailyValue: 1, unit: "day", difficulty: "hard", frequency: "daily", minutes: 10, popularity: 68, tags: ["health", "nutrition", "tracking"] },
  { id: "s69", icon: "wind", title: "Box breathing", desc: "5 mins to calm down", longDesc: "Inhale 4s, hold 4s, exhale 4s, hold 4s. A Navy SEAL technique to down-regulate the nervous system.", points: 15, category: "health", dailyValue: 5, unit: "min", difficulty: "easy", frequency: "daily", minutes: 5, popularity: 72, tags: ["health", "breathing", "calm"], trending: true },
  { id: "s70", icon: "activity", title: "Jump rope", desc: "10 mins high intensity", longDesc: "Incredible cardiovascular ROI. 10 minutes of jumping rope burns as much as 30 minutes of jogging.", points: 25, category: "health", dailyValue: 10, unit: "min", difficulty: "medium", frequency: "daily", minutes: 10, popularity: 55, tags: ["health", "cardio", "hiit"] },
  { id: "s71", icon: "clock", title: "No eating after 8pm", desc: "Close the kitchen", longDesc: "Late digestion ruins sleep quality. Giving your body a 3-hour buffer before bed improves deep sleep.", points: 25, category: "health", dailyValue: 1, unit: "day", difficulty: "medium", frequency: "daily", minutes: 0, popularity: 85, tags: ["health", "sleep", "nutrition"], trending: true },
  { id: "s72", icon: "clock", title: "16:8 Fasting", desc: "Eat in an 8-hour window", longDesc: "Intermittent fasting can improve insulin sensitivity and give your digestive tract a needed rest.", points: 30, category: "health", dailyValue: 16, unit: "hours", difficulty: "hard", frequency: "daily", minutes: 0, popularity: 80, tags: ["health", "nutrition", "fasting"] },
  { id: "s73", icon: "eye", title: "20-20-20 rule", desc: "Protect your eyes", longDesc: "Every 20 minutes, look at something 20 feet away for 20 seconds to prevent digital eye strain.", points: 10, category: "health", dailyValue: 3, unit: "times", difficulty: "easy", frequency: "daily", minutes: 1, popularity: 64, tags: ["health", "desk-job", "eyes"] },
  { id: "s74", icon: "coffee", title: "No caffeine after 2pm", desc: "Protect sleep architecture", longDesc: "Caffeine has a quarter-life of 12 hours. Stopping at 2pm ensures it's mostly cleared by bedtime.", points: 20, category: "health", dailyValue: 1, unit: "day", difficulty: "medium", frequency: "daily", minutes: 0, popularity: 88, tags: ["health", "sleep", "energy"], trending: true },

  // ----- MIND ADDITIONS -----
  { id: "s75", icon: "edit", title: "Gratitude 3 things", desc: "Write 3 good things", longDesc: "Forces your brain to scan the environment for positives. Rewires your default neural pathways over time.", points: 15, category: "mind", dailyValue: 3, unit: "things", difficulty: "easy", frequency: "daily", minutes: 5, popularity: 85, tags: ["mind", "journaling", "happiness"], trending: true },
  { id: "s76", icon: "message_circle", title: "Language lesson", desc: "10 mins Duolingo etc.", longDesc: "Consistency beats intensity. 10 minutes a day builds real fluency over a year.", points: 20, category: "mind", dailyValue: 10, unit: "min", difficulty: "medium", frequency: "daily", minutes: 10, popularity: 75, tags: ["mind", "learning", "skills"] },
  { id: "s77", icon: "headphones", title: "Listen to a podcast", desc: "One educational chapter", longDesc: "Turn your commute or chores into a classroom. Find a long-form interview and listen actively.", points: 15, category: "mind", dailyValue: 30, unit: "min", difficulty: "easy", frequency: "daily", minutes: 30, popularity: 82, tags: ["mind", "learning", "audio"] },
  { id: "s78", icon: "mail", title: "Unsubscribe 5 emails", desc: "Clean your inbox", longDesc: "Every newsletter you delete is a micro-decision you don't have to make tomorrow. Ruthless pruning.", points: 10, category: "mind", dailyValue: 5, unit: "emails", difficulty: "easy", frequency: "daily", minutes: 2, popularity: 68, tags: ["mind", "declutter", "focus"] },
  { id: "s79", icon: "smile", title: "Compliment a stranger", desc: "Make someone's day", longDesc: "Lowers your social anxiety and puts positive energy into the world. Win-win.", points: 20, category: "mind", dailyValue: 1, unit: "person", difficulty: "medium", frequency: "daily", minutes: 1, popularity: 55, tags: ["mind", "social", "courage"] },
  { id: "s80", icon: "search", title: "Learn a new fact", desc: "Wikipedia rabbit hole", longDesc: "Spend 5 minutes intentionally learning about something completely outside your field.", points: 10, category: "mind", dailyValue: 1, unit: "fact", difficulty: "easy", frequency: "daily", minutes: 5, popularity: 60, tags: ["mind", "curiosity", "learning"] },
  { id: "s81", icon: "target", title: "Reflect on a decision", desc: "Analyze why you did it", longDesc: "Look back at a choice you made today. Were you reacting emotionally or thinking clearly?", points: 15, category: "mind", dailyValue: 1, unit: "reflection", difficulty: "medium", frequency: "daily", minutes: 5, popularity: 45, tags: ["mind", "self-awareness", "growth"] },
  { id: "s82", icon: "tv", title: "Watch a TED talk", desc: "15 mins of inspiration", longDesc: "Expose yourself to a world-class thinker distilling their life's work into 15 minutes.", points: 15, category: "mind", dailyValue: 15, unit: "min", difficulty: "easy", frequency: "weekly", minutes: 15, popularity: 72, tags: ["mind", "learning", "inspiration"] },
  { id: "s83", icon: "users", title: "Debate yourself", desc: "Argue the other side", longDesc: "Pick a strong belief you hold and try to genuinely argue the opposing viewpoint for 5 minutes.", points: 25, category: "mind", dailyValue: 1, unit: "session", difficulty: "hard", frequency: "weekly", minutes: 5, popularity: 30, tags: ["mind", "critical-thinking", "empathy"] },
  { id: "s84", icon: "phone", title: "Call an old friend", desc: "Reconnect", longDesc: "Don't text. Call. Hearing a familiar voice is a massive mood booster and maintains your network.", points: 30, category: "mind", dailyValue: 1, unit: "call", difficulty: "medium", frequency: "weekly", minutes: 15, popularity: 65, tags: ["mind", "relationships", "connection"] },
  { id: "s85", icon: "map", title: "Explore your city", desc: "Go somewhere new", longDesc: "Break out of your routine bubble. Visit a neighborhood or park you've never been to.", points: 35, category: "mind", dailyValue: 1, unit: "trip", difficulty: "hard", frequency: "weekly", minutes: 60, popularity: 50, tags: ["mind", "adventure", "novelty"] },
  { id: "s86", icon: "book_open", title: "Memorize a poem", desc: "Train your memory", longDesc: "Rote memorization builds neuroplasticity. Start with something short and meaningful.", points: 20, category: "mind", dailyValue: 1, unit: "stanza", difficulty: "medium", frequency: "daily", minutes: 10, popularity: 25, tags: ["mind", "memory", "challenge"] },
  { id: "s87", icon: "star", title: "Passion project", desc: "30 mins on your thing", longDesc: "Work on the novel, the app, the art. Uninterrupted time for the thing you actually care about.", points: 40, category: "mind", dailyValue: 30, unit: "min", difficulty: "hard", frequency: "daily", minutes: 30, popularity: 88, tags: ["mind", "creativity", "flow"], trending: true },
  { id: "s88", icon: "help-circle", title: "Ask why 5 times", desc: "Root cause analysis", longDesc: "When facing a problem, ask 'why' 5 times to get past the surface symptom to the real issue.", points: 15, category: "mind", dailyValue: 1, unit: "analysis", difficulty: "medium", frequency: "weekly", minutes: 5, popularity: 40, tags: ["mind", "problem-solving", "work"] },
  { id: "s89", icon: "refresh-cw", title: "Reframe a negative", desc: "Find the hidden positive", longDesc: "Take a frustration from today and actively look for how it might be an opportunity.", points: 20, category: "mind", dailyValue: 1, unit: "reframe", difficulty: "medium", frequency: "daily", minutes: 5, popularity: 70, tags: ["mind", "resilience", "mindset"], trending: true },
  { id: "s90", icon: "trash_2", title: "Brain dump", desc: "Write out all your worries", longDesc: "Get the swirling anxieties out of your head and onto paper. It stops the infinite loop.", points: 15, category: "mind", dailyValue: 1, unit: "page", difficulty: "easy", frequency: "daily", minutes: 10, popularity: 78, tags: ["mind", "anxiety", "journaling"] },
  { id: "s91", icon: "camera", title: "Digital declutter", desc: "Delete 10 bad photos", longDesc: "Slowly reclaim your digital space. Deleting duplicates and blurry photos feels surprisingly good.", points: 10, category: "mind", dailyValue: 10, unit: "photos", difficulty: "easy", frequency: "daily", minutes: 2, popularity: 62, tags: ["mind", "organization", "digital"] },
  { id: "s92", icon: "bell", title: "Silence notifications", desc: "1 hour of zero pings", longDesc: "Turn on Do Not Disturb. Experience what it's like to direct your own attention for 60 minutes.", points: 20, category: "mind", dailyValue: 60, unit: "min", difficulty: "medium", frequency: "daily", minutes: 60, popularity: 85, tags: ["mind", "focus", "digital-minimalism"], trending: true },
  { id: "s93", icon: "file_text", title: "Read news critically", desc: "Check the source", longDesc: "Read an article and actively look for bias, loaded language, and what information is missing.", points: 15, category: "mind", dailyValue: 1, unit: "article", difficulty: "medium", frequency: "daily", minutes: 10, popularity: 35, tags: ["mind", "critical-thinking", "media"] },
  { id: "s94", icon: "play_circle", title: "Revisit a hobby", desc: "Do something you used to love", longDesc: "Pick up the guitar, the sketchbook, or the game you abandoned years ago just for fun.", points: 30, category: "mind", dailyValue: 30, unit: "min", difficulty: "hard", frequency: "weekly", minutes: 30, popularity: 58, tags: ["mind", "joy", "creativity"] },
  { id: "s95", icon: "x", title: "Practice saying no", desc: "Decline an obligation", longDesc: "Protect your time. Politely decline a meeting, an invitation, or a request that drains you.", points: 25, category: "mind", dailyValue: 1, unit: "no", difficulty: "hard", frequency: "weekly", minutes: 0, popularity: 75, tags: ["mind", "boundaries", "time"] },
  { id: "s96", icon: "eye", title: "5 min visualization", desc: "Picture success", longDesc: "Vividly imagine yourself successfully completing tomorrow's hardest task. Pre-paves the neural pathways.", points: 15, category: "mind", dailyValue: 5, unit: "min", difficulty: "medium", frequency: "daily", minutes: 5, popularity: 52, tags: ["mind", "performance", "morning"] },
  { id: "s97", icon: "mail", title: "Gratitude letter", desc: "Write to someone", longDesc: "Write a short note to someone who helped you. You don't even have to send it to get the benefit.", points: 25, category: "mind", dailyValue: 1, unit: "letter", difficulty: "medium", frequency: "weekly", minutes: 15, popularity: 60, tags: ["mind", "relationships", "happiness"] },
  { id: "s98", icon: "users", title: "Curate your feed", desc: "Unfollow 3 negative accounts", longDesc: "Your feed is your mental diet. Stop consuming content that makes you feel angry or inadequate.", points: 15, category: "mind", dailyValue: 3, unit: "accounts", difficulty: "easy", frequency: "weekly", minutes: 5, popularity: 82, tags: ["mind", "digital-minimalism", "environment"] },
  { id: "s99", icon: "target", title: "Single-task", desc: "Do one thing for an hour", longDesc: "No background podcast, no dual monitors. Just you and the task. Rebuild your attention span.", points: 30, category: "mind", dailyValue: 60, unit: "min", difficulty: "hard", frequency: "daily", minutes: 60, popularity: 70, tags: ["mind", "focus", "deep-work"], trending: true },
  { id: "s100", icon: "pen-tool", title: "Letter to future self", desc: "Write 1 year out", longDesc: "Write down your current struggles and hopes, seal it, and set a reminder to open it in 12 months.", points: 20, category: "mind", dailyValue: 1, unit: "letter", difficulty: "medium", frequency: "weekly", minutes: 15, popularity: 48, tags: ["mind", "reflection", "big-picture"] },
];

export const CATEGORIES: Record<
  Category,
  { label: string; color: string; glow: string; description: string }
> = {
  wealth: {
    label: "Wealth",
    color: "#FACC15",
    glow: "rgba(250, 204, 21, 0.4)",
    description: "Compound your money, your way.",
  },
  health: {
    label: "Health",
    color: "#22D3A6",
    glow: "rgba(34, 211, 166, 0.4)",
    description: "Move, sleep, hydrate. The basics, kept.",
  },
  mind: {
    label: "Mind",
    color: "#885CF6",
    glow: "rgba(136, 92, 246, 0.4)",
    description: "Focus, learn, connect, breathe.",
  },
};

/** Curated bundles — collections of habits the user can add in one tap. */
export interface Bundle {
  id: string;
  title: string;
  blurb: string;
  /** A short hook that grabs attention on the card. */
  tagline: string;
  /** Hex gradient stops used as the card background. */
  gradient: [string, string];
  /** Suggestion ids included in this bundle. */
  habitIds: string[];
  /** Single accent icon shown on the bundle cover. */
  icon: string;
}

export const BUNDLES: Bundle[] = [
  {
    id: "b1",
    title: "Morning Pivot",
    tagline: "First 60 minutes, owned.",
    blurb:
      "The five micro-habits that turn the first hour after waking into the most valuable hour of your day.",
    gradient: ["#22D3A6", "#0E8F7A"],
    habitIds: ["s16", "s4", "s11", "s17", "s22"],
    icon: "sun",
  },
  {
    id: "b2",
    title: "Money Mindset",
    tagline: "Save quietly, invest steadily.",
    blurb:
      "Stack the small daily money moves that, compounded, reshape your net worth.",
    gradient: ["#FACC15", "#C49A0E"],
    habitIds: ["s1", "s6", "s10", "s13", "s14"],
    icon: "dollar",
  },
  {
    id: "b3",
    title: "Deep Focus Stack",
    tagline: "Phone down. Brain on.",
    blurb:
      "A protocol for distraction-resistant attention, built around one daily deep work block.",
    gradient: ["#885CF6", "#5B3DC4"],
    habitIds: ["s7", "s11", "s20", "s23"],
    icon: "zap",
  },
  {
    id: "b4",
    title: "Sleep Reset",
    tagline: "Rebuild your nights.",
    blurb:
      "If your sleep is wrecked, start here. Three habits to anchor your circadian rhythm in two weeks.",
    gradient: ["#5B7FFF", "#2747C9"],
    habitIds: ["s5", "s16", "s9"],
    icon: "moon",
  },
  {
    id: "b5",
    title: "Calm Engine",
    tagline: "Lower the baseline.",
    blurb:
      "A nervous-system reset for people who feel wound up by 11am. Daily, gentle, repeatable.",
    gradient: ["#22D3A6", "#885CF6"],
    habitIds: ["s20", "s19", "s24", "s8"],
    icon: "heart",
  },
];

export const SORT_OPTIONS = [
  { id: "popular", label: "Popular" },
  { id: "points", label: "Most points" },
  { id: "easiest", label: "Easiest" },
  { id: "quickest", label: "Quickest" },
] as const;
export type SortOption = (typeof SORT_OPTIONS)[number]["id"];

/**
 * Curated set of approachable starter habits shown on the welcome /
 * onboarding screen. Hand-picked to feel varied across all three
 * categories (2 wealth, 2 health, 2 mind) so the user's first impression
 * isn't a wall of money tips.
 */
export const STARTER_PICKS: Suggestion[] = [
  // Resolved at runtime from SUGGESTIONS to keep a single source of truth.
  ...["s1", "s4", "s3", "s10", "s2", "s20"]
    .map((id) => SUGGESTIONS.find((s) => s.id === id))
    .filter((x): x is Suggestion => Boolean(x)),
];

export interface Goal {
  id: string;
  title: string;
  category: Category;
  target: number;
  unit: string;
  timeframe: number; // years
}

export const STARTER_GOALS: Goal[] = [
  { id: "g1", title: "Build a $25,000 freedom fund", category: "wealth", target: 25000, unit: "$", timeframe: 10 },
  { id: "g2", title: "Read 50 books in a year", category: "mind", target: 50, unit: "books", timeframe: 1 },
  { id: "g3", title: "Run a sub-25 minute 5K", category: "health", target: 100, unit: "%", timeframe: 1 },
];

export const ACHIEVEMENTS = [
  { id: "a1", title: "First Step", desc: "Log your first entry", threshold: 1, icon: "star" },
  { id: "a2", title: "Week Warrior", desc: "7 day streak", threshold: 7, icon: "zap" },
  { id: "a5", title: "Centurion", desc: "Earn 100+ points", threshold: 100, icon: "target" },
  { id: "a3", title: "Goal Setter", desc: "Track 3+ objectives", threshold: 3, icon: "trending-up" },
  { id: "a4", title: "On Track", desc: "Hit a weekly target", threshold: 1, icon: "award" },
  { id: "a6", title: "Pivot Pro", desc: "Reach Level 5", threshold: 5, icon: "user" },
];

// ----- Helpers ---------------------------------------------------------------

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

export const DIFFICULTY_RANK: Record<Difficulty, number> = {
  easy: 0,
  medium: 1,
  hard: 2,
};

/** Safe accessors so older persisted suggestions (without rich fields) don't crash. */
export const getDifficulty = (s: Suggestion): Difficulty => s.difficulty ?? "medium";
export const getPopularity = (s: Suggestion): number => s.popularity ?? 50;
export const getMinutes = (s: Suggestion): number => s.minutes ?? 0;
export const getFrequency = (s: Suggestion): Frequency => s.frequency ?? "daily";
