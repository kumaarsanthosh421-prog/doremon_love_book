import { GameItem, newId, QuizQuestion, Section } from "./supabase";

export type Template = {
  id: string;
  name: string;
  description: string;
  title: string;
  build: () => Section[];
};

export const letterSection = (heading: string, html = "<p></p>"): Section => ({
  id: newId(),
  heading,
  html,
  kind: "letter",
});

export const photoSection = (heading: string, note = ""): Section => ({
  id: newId(),
  heading,
  html: note ? `<p>${note}</p>` : "<p></p>",
  kind: "photos",
  photos: [],
});

export const quizSection = (heading: string, note = "", questions?: QuizQuestion[]): Section => ({
  id: newId(),
  heading,
  html: note ? `<p>${note}</p>` : "<p></p>",
  kind: "quiz",
  quiz: questions ?? [
    {
      id: newId(),
      question: "Where did we first meet?",
      options: ["At a coffee shop", "At college / school", "Through friends", "On our special day"],
      correctIndex: 1,
      note: "I still remember that exact moment! 💙",
    },
  ],
});

export const gameSection = (
  heading: string,
  gameType: "likely" | "wheel",
  note = "",
  items?: GameItem[]
): Section => ({
  id: newId(),
  heading,
  html: note ? `<p>${note}</p>` : "<p></p>",
  kind: "game",
  gameType,
  gameItems:
    items ??
    (gameType === "likely"
      ? [
          { id: newId(), prompt: "Who falls asleep first on late-night calls?", kind: "likely" },
          { id: newId(), prompt: "Who says 'I love you' first every morning?", kind: "likely" },
          { id: newId(), prompt: "Who takes the cutest selfies?", kind: "likely" },
          { id: newId(), prompt: "Who gets hangry faster?", kind: "likely" },
          { id: newId(), prompt: "Who remembers every tiny anniversary date?", kind: "likely" },
        ]
      : [
          { id: newId(), prompt: "Truth: What was your very first thought when you saw me?", kind: "truth" },
          { id: newId(), prompt: "Dare: Send me a cute voice note saying 'I love you'!", kind: "dare" },
          { id: newId(), prompt: "Promise: Our next date is completely your choice 💙", kind: "promise" },
          { id: newId(), prompt: "Memory: Share the moment that made you laugh the hardest with us!", kind: "memory" },
          { id: newId(), prompt: "Truth: What tiny habit of mine makes you smile?", kind: "truth" },
          { id: newId(), prompt: "Dare: Give me 10 virtual hugs right now 🤗", kind: "dare" },
        ]),
});

export const DEFAULT_LETTER_TITLES = [
  { heading: "Page 1 · My First Hello 💌", html: "<p>Write how my heart smiled the very first time I talked to you...</p>" },
  { heading: "Page 2 · The Day We Met 📍", html: "<p>Write about the day we met, what you wore, and how unforgettable it felt...</p>" },
  { heading: "Page 3 · Little Things I Love ✨", html: "<p>Your smile, your voice, your silly jokes — write every little thing you love...</p>" },
  { heading: "Page 4 · Favorite Memories Together 💭", html: "<p>Remember our best chats, laughs, and special moments...</p>" },
  { heading: "Page 5 · Why You Are My World 🌍", html: "<p>Tell them why life feels brighter, warmer, and happier with them...</p>" },
  { heading: "Page 6 · My Promises To You 🤞", html: "<ul><li><p>To always stay by your side</p></li><li><p>To make you smile every single day</p></li><li><p>To love you through every season</p></li></ul>" },
  { heading: "Page 7 · My Forever Question 💍", html: "<p><strong>Will you be mine forever?</strong></p>" },
];

export const DEFAULT_PHOTO_TITLES = [
  { heading: "Page 8 · Our First Photos 📸", note: "Up to 4 favorite photos with our memories below each one." },
  { heading: "Page 9 · Cute & Crazy Moments 😄", note: "Every goofy smile and unforgettable selfie." },
  { heading: "Page 10 · Special Dates & Trips ✈️", note: "The places we explored and loved together." },
  { heading: "Page 11 · Best Laughs Together 😂", note: "Moments that still make us smile instantly." },
  { heading: "Page 12 · Festivals & Celebrations 🎉", note: "Days that shone even brighter with you." },
  { heading: "Page 13 · My Favorite Smiles of You 😊", note: "Snapshots of my favorite person in the whole world." },
  { heading: "Page 14 · Us Through Every Season 🌈", note: "Rain, sunshine, and every memory in between." },
  { heading: "Page 15 · Forever Starts Here 💙", note: "Here is to a lifetime more of memories together." },
];

export const DEFAULT_QUIZ_PAGES: () => Section[] = () => [
  quizSection("Page 16 · Love Quiz Round 1 🎯", "Let’s see how well you remember our beginning!", [
    {
      id: newId(),
      question: "What makes me smile the fastest every single day?",
      options: ["Seeing your message/call", "Eating food", "Watching TV", "Sleeping all day"],
      correctIndex: 0,
      note: "Always you, zero contest! 💙",
    },
    {
      id: newId(),
      question: "Which snack feels like our official couple treat?",
      options: ["Dorayaki / Sweets", "Ice cream", "Spicy street snacks", "All of the above with you!"],
      correctIndex: 3,
      note: "Everything tastes better when we share it!",
    },
  ]),
  quizSection("Page 17 · Love Quiz Round 2 💡", "Tiny secrets about us — choose the right answer!", [
    {
      id: newId(),
      question: "What is my favorite place in the whole world?",
      options: ["Paris", "Right next to you", "The moon", "A quiet café"],
      correctIndex: 1,
      note: "Home isn’t a place — it’s you 💍",
    },
    {
      id: newId(),
      question: "If Doraemon gave us one gadget, which one would I pick?",
      options: ["Anywhere Door (to see you instantly)", "Bamboo Copter", "Time Machine", "Memory Bread"],
      correctIndex: 0,
      note: "Anywhere Door straight to your smile every day! 🚪",
    },
  ]),
  quizSection("Page 18 · Final Love Quiz Round 🏆", "Last quiz round before game night!", [
    {
      id: newId(),
      question: "How long do I want to stay beside you?",
      options: ["Just today", "For a few years", "For 100 birthdays", "Forever & beyond"],
      correctIndex: 3,
      note: "Forever is still not enough with you! 💖",
    },
    {
      id: newId(),
      question: "Who loves who the most?",
      options: ["You love me more", "I love you more", "Equal — infinite love!", "No limit exists!"],
      correctIndex: 3,
      note: "Love level: infinity + 1! ✨",
    },
  ]),
];

export const DEFAULT_GAME_PAGES: () => Section[] = () => [
  gameSection(
    "Page 19 · Couples Game: Who’s More Likely To? 🎮",
    "likely",
    "Tap who fits each prompt best and check your cute couple scoreboard!"
  ),
  gameSection(
    "Page 20 · Couples Game: Love Spin Wheel 🎡",
    "wheel",
    "Spin the wheel for fun Truths, Dares, Promises, and Sweet Memories!"
  ),
];

/** Builds the complete 20-page Doraemon Love Book:
 *  Pages 1–7:   7 Love Letters
 *  Pages 8–15:  8 Photo Memory Pages (max 4 photos each + memory box)
 *  Pages 16–18: 3 Choose-the-Correct-Answer Quiz Pages
 *  Pages 19–20: 2 Couples Game Pages (Who's More Likely + Love Spin Wheel)
 */
export function buildLoveBookSections(): Section[] {
  return [
    ...DEFAULT_LETTER_TITLES.map((l) => letterSection(l.heading, l.html)),
    ...DEFAULT_PHOTO_TITLES.map((p) => photoSection(p.heading, p.note)),
    ...DEFAULT_QUIZ_PAGES(),
    ...DEFAULT_GAME_PAGES(),
  ];
}

/** Upgrades any existing proposal to the full 20-page book without losing edits. */
export function ensureTwentyPages(existing: Section[]): Section[] {
  const letters = existing.filter((s) => (s.kind ?? "letter") === "letter");
  const photos = existing.filter((s) => s.kind === "photos");
  const quizzes = existing.filter((s) => s.kind === "quiz");
  const games = existing.filter((s) => s.kind === "game");

  const nextLetters = [...letters];
  while (nextLetters.length < 7) {
    const def = DEFAULT_LETTER_TITLES[nextLetters.length] || {
      heading: `Page ${nextLetters.length + 1} · Love Letter 💌`,
      html: "<p></p>",
    };
    nextLetters.push(letterSection(def.heading, def.html));
  }

  const nextPhotos = [...photos];
  while (nextPhotos.length < 8) {
    const def = DEFAULT_PHOTO_TITLES[nextPhotos.length] || {
      heading: `Page ${nextLetters.length + nextPhotos.length + 1} · Photo Memories 📸`,
      note: "",
    };
    nextPhotos.push(photoSection(def.heading, def.note));
  }

  const defaultQuizzes = DEFAULT_QUIZ_PAGES();
  const nextQuizzes = [...quizzes];
  while (nextQuizzes.length < 3) {
    nextQuizzes.push(defaultQuizzes[nextQuizzes.length] || quizSection(`Quiz Page ${nextQuizzes.length + 1} 🎯`));
  }

  const defaultGames = DEFAULT_GAME_PAGES();
  const nextGames = [...games];
  while (nextGames.length < 2) {
    nextGames.push(defaultGames[nextGames.length] || gameSection("Couples Game 🎮", "wheel"));
  }

  return [...nextLetters, ...nextPhotos, ...nextQuizzes, ...nextGames];
}

export const ensureFifteenPages = ensureTwentyPages;

export const templates: Template[] = [
  {
    id: "lovebook20",
    name: "📘 20-Page Doraemon Love Book (Recommended)",
    description:
      "7 Love Letters (1–7) + 8 Photo Memory pages (8–15, max 4 each) + 3 Quiz pages (16–18) + 2 Couples Games (19–20) + AI Auto-Edit!",
    title: "Our Doraemon Love Book 💙",
    build: buildLoveBookSections,
  },
  {
    id: "classic",
    name: "Classic Romantic",
    description: "A warm, heartfelt letter ending with the big question.",
    title: "Will You Marry Me?",
    build: () => [
      letterSection("My Dearest", "<p>From the day we met, my world got brighter. I want to tell you what you mean to me.</p>"),
      letterSection("Our Story", "<p>Write about how you met, your first date, and the moments that made you sure.</p>"),
      letterSection("What I Promise", "<ul><li><p>To laugh with you every day</p></li><li><p>To support your dreams</p></li><li><p>To be your home, wherever we are</p></li></ul>"),
      letterSection("The Question", "<p><strong>Will you marry me?</strong></p>"),
    ],
  },
  {
    id: "playful",
    name: "Playful Plan",
    description: "Fun, witty, written like a project pitch.",
    title: "A Proposal (Yes, That Kind)",
    build: () => [
      letterSection("Executive Summary", "<p>I would like to spend the rest of my life with you. Benefits include snacks, adventures and endless inside jokes.</p>"),
      letterSection("Why Me", "<ul><li><p>I will always share my fries</p></li><li><p>I do the dishes (sometimes)</p></li></ul>"),
      letterSection("Timeline", "<p>Start date: today. End date: never.</p>"),
      letterSection("Next Steps", "<p>Please sign below and say <strong>yes</strong>.</p>"),
    ],
  },
  {
    id: "blank",
    name: "Blank",
    description: "Start from scratch with one empty letter page.",
    title: "My Proposal",
    build: () => [letterSection("Page 1 · Love Letter", "<p></p>")],
  },
];
