import { createClient } from "@supabase/supabase-js";

export const isSupabaseConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    !process.env.NEXT_PUBLIC_SUPABASE_URL.includes("placeholder.supabase.co")
);

// Placeholders keep `next build` working before .env.local is filled in.
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-anon-key"
);

export type PhotoMemory = {
  id: string;
  dataUrl: string;
  memory: string;
};

export type QuizQuestion = {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  note?: string; // sweet message shown after answering
};

export type GameItem = {
  id: string;
  prompt: string;
  kind?: "truth" | "dare" | "promise" | "memory" | "likely";
};

export const MAX_PHOTOS_PER_PAGE = 4;

export type SectionKind = "letter" | "photos" | "quiz" | "game";

export type Section = {
  id: string;
  heading: string;
  html: string;
  kind?: SectionKind;
  photos?: PhotoMemory[];
  quiz?: QuizQuestion[];
  gameType?: "likely" | "wheel";
  gameItems?: GameItem[];
};

export type Story = {
  your_name: string;
  partner_name: string;
  your_dob: string | null;
  partner_dob: string | null;
  met_place: string;
  met_date: string | null;
  anniversary_date: string | null;
  anniversary_place: string;
};

export const emptyStory: Story = {
  your_name: "",
  partner_name: "",
  your_dob: null,
  partner_dob: null,
  met_place: "",
  met_date: null,
  anniversary_date: null,
  anniversary_place: "",
};

export type Proposal = Story & {
  id: string;
  slug: string;
  title: string;
  sections: Section[];
  published: boolean;
  created_at: string;
  updated_at: string;
};

export type ProposalResponse = {
  id: string;
  proposal_id: string;
  answer: "yes" | "later";
  name: string;
  signature: string | null;
  created_at: string;
};

export const newId = () => crypto.randomUUID();

// Friendly, unique share URLs like  /p/wish-cloud-k7x2q
const WORDS = [
  "bell", "sky", "wish", "cloud", "star", "pocket", "copter", "door",
  "moon", "heart", "magic", "dorayaki", "rainbow", "comet", "balloon", "sparkle",
];
const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

export function newSlug() {
  const rnd = (n: number) => crypto.getRandomValues(new Uint8Array(n));
  const word = () => WORDS[rnd(1)[0] % WORDS.length];
  const tail = Array.from(rnd(5), (b) => ALPHABET[b % ALPHABET.length]).join("");
  return `${word()}-${word()}-${tail}`;
}
