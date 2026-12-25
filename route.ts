import { NextRequest, NextResponse } from "next/server";

type Tone = "romantic" | "cute" | "tanglish" | "poetic";

type ReqBody = {
  kind: "letter" | "photos" | "quiz" | "game";
  heading?: string;
  currentText?: string;
  tone?: Tone;
  gameType?: "likely" | "wheel";
  pageNumber?: number;
  story?: {
    your_name?: string;
    partner_name?: string;
    met_place?: string;
    met_date?: string | null;
    anniversary_place?: string;
  };
};

function cleanName(v?: string, fallback = "my love") {
  return (v || "").trim() || fallback;
}

function buildSmartFallback(body: ReqBody) {
  const tone: Tone = body.tone || "romantic";
  const me = cleanName(body.story?.your_name, "Me");
  const partner = cleanName(body.story?.partner_name, "my love");
  const place = (body.story?.met_place || "").trim() || "that unforgettable place";
  const anni = (body.story?.anniversary_place || "").trim() || "our dream spot";
  const heading = body.heading || "Our Story";
  const pNum = body.pageNumber || 1;

  if (body.kind === "letter") {
    const letterTemplates: Record<Tone, string[]> = {
      romantic: [
        `<p>My dearest ${partner},</p><p>From the moment our paths crossed at <strong>${place}</strong>, every ordinary day quietly turned into my favorite story. Your smile calms my storms, and your laughter is the sweetest sound I know.</p><p>Whenever I look at you, I feel grateful beyond words — grateful for every conversation, every late-night call, and every tiny moment we share. I want to keep holding your hand through every season ahead, all the way to <strong>${anni}</strong> and far beyond.</p><p>Forever yours,<br/><strong>${me} 💙</strong></p>`,
        `<p>Dear ${partner},</p><p>There are a thousand little reasons I fall for you all over again every single day — the kindness in your voice, the sparkle in your eyes when you laugh, and the warmth you bring just by being near me.</p><p>Even if Doraemon opened the Anywhere Door right now, I’d always choose the doorway that leads straight to you. Thank you for being my safest home and my happiest adventure.</p><p>With all my heart,<br/><strong>${me} ❤️</strong></p>`,
        `<p>My sweet ${partner},</p><p>I never knew someone could mean this much to me until you walked into my life. Every memory we’ve built feels like a treasure tucked safely in my heart’s pocket.</p><p>I promise to stand beside you on the sunny days, hold you tighter on the rainy ones, and love you a little more with every sunrise. Will you keep writing this forever with me?</p><p>Always,<br/><strong>${me} 💍</strong></p>`,
      ],
      cute: [
        `<p>Heyyy ${partner}! 💙</p><p>Quick announcement: you are officially my favorite notification, my favorite headache, and the absolute cutest human on planet Earth! Even thinking about <strong>${place}</strong> still makes me grin like a cartoon.</p><p>I promise to always share my snacks, hype up your dreams, take 100 goofy selfies with you, and give you endless hugs. Stay mine forever, deal?</p><p>Lots of hugs,<br/><strong>${me} 🔔✨</strong></p>`,
        `<p>Dear ${partner} 🥰,</p><p>If you were a Doraemon gadget, you’d be better than the Anywhere Door, Bamboo Copter, AND Dorayaki combined — because life with you is pure magic every day!</p><p>Thank you for laughing at my worst jokes and making every boring minute feel like a mini celebration. I love you loads!</p><p>Your biggest fan,<br/><strong>${me} 💙</strong></p>`,
      ],
      tanglish: [
        `<p>En anbu ${partner} 💙,</p><p>Unna <strong>${place}</strong>-la paatha antha nimisham enakku innum nalla nyabagam irukku. Un sirippu, un kural, nee pesa aarambichaale en naal full-ah azhaga maaridum!</p><p>Life-la evlo ups and downs vandhaalum, eppavume un kai pudichu kooda nadakka aasai. Nee enakkaga vandha oru azhagana varam — epavum ennoda sandhosham nee dhaan.</p><p>Eppavum unoda,<br/><strong>${me} 💍❤️</strong></p>`,
        `<p>Dear ${partner} ✨,</p><p>Doraemon kitta Anywhere Door irundhaa kooda, daily naan varradhu un pakkathula dhaan! Un kooda pesura ovvoru second-um enakku magic maari irukku.</p><p>Unna vida azhaga, unna vida special-a enakku indha ulagathula edhuvume illa. Seekiram <strong>${anni}</strong>-la namma next super memory ezhudha vendama? Epavum ennoda life partner-ah iruppiya?</p><p>Un anbudan,<br/><strong>${me} 💙</strong></p>`,
      ],
      poetic: [
        `<p>My dearest ${partner},</p><blockquote>“In a sky full of passing clouds, you are the blue that stays.”</blockquote><p>Like sunlight finding a quiet window at <strong>${place}</strong>, you stepped into my life and painted every corner with warmth. You are the calm between my heartbeats and the wish behind every falling star.</p><p>Wherever tomorrow wanders, let my hand be yours to hold.<br/>— <strong>${me} ✨</strong></p>`,
      ],
    };
    const pool = letterTemplates[tone];
    return {
      provider: "builtin-ai",
      html: pool[(pNum - 1) % pool.length],
    };
  }

  if (body.kind === "photos") {
    const captions: Record<Tone, string[]> = {
      romantic: [
        `One look at this photo of us takes me right back to how happy my heart felt that day, ${partner}.`,
        `My favorite smile in the whole world — thank you for filling my life with this light.`,
        `Every second captured here is a memory I want to keep forever in my heart.`,
        `If I could replay one moment again and again, it would be right here with you 💙`,
      ],
      cute: [
        `Proof that we are officially the cutest chaotic duo ever! 😄`,
        `10/10 smile, 100/10 vibes, infinite/10 love for ${partner}!`,
        `We didn’t even try and this photo came out adorable 💙`,
        `Saving this snapshot forever right next to my favorite dorayaki memories!`,
      ],
      tanglish: [
        `Indha photo paakumbodhe antha naal full-ah flashback-ah oduthu — semma sweet memory ${partner}!`,
        `Un sirippu dhaan en favorite capture eppavume 💙`,
        `Evlo naal aanaalum indha moment ennoda manasula fresh-ah irukkum.`,
        `Namakku kidaicha azhagana snapshots-la idhu top-la irukku! ✨`,
      ],
      poetic: [
        `Frozen in light, warmed by love — a chapter only our hearts know.`,
        `Your laughter lingers between the edges of this frame.`,
        `Two souls, one sky, a quiet forever caught on camera.`,
        `Time moved forward, yet my heart still smiles inside this picture.`,
      ],
    };
    return {
      provider: "builtin-ai",
      subtitle: `${heading} — unforgettable moments with ${partner} 💙`,
      memories: captions[tone],
    };
  }

  if (body.kind === "quiz") {
    return {
      provider: "builtin-ai",
      quiz: [
        {
          question: `What is ${me}’s favorite thing about ${partner}?`,
          options: [
            "Your magical smile",
            "Your kind, caring heart",
            "Your adorable laugh",
            "All of the above — impossible to pick one!",
          ],
          correctIndex: 3,
          note: "Every single thing about you is my favorite! 💙",
        },
        {
          question: `Which place holds the sweetest spark in our story?`,
          options: [place, "A rainy rooftop", "A distant island", "A boring waiting room"],
          correctIndex: 0,
          note: `${place} will forever be special to me! ✨`,
        },
        {
          question: `What’s the best dream destination for our next chapter together?`,
          options: [anni, "Anywhere as long as we’re together", "Under the stars", "All three sound perfect!"],
          correctIndex: 3,
          note: `With ${partner}, every destination feels like paradise! 💍`,
        },
      ],
    };
  }

  // kind === "game"
  if (body.gameType === "likely") {
    return {
      provider: "builtin-ai",
      gameItems: [
        { prompt: "Who gets shy first after a sweet compliment?", kind: "likely" },
        { prompt: "Who always steals the last bite of dessert?", kind: "likely" },
        { prompt: "Who plans the cutest surprise gifts?", kind: "likely" },
        { prompt: "Who sends the funniest memes at 2 AM?", kind: "likely" },
        { prompt: "Who smiles widest when looking at old photos?", kind: "likely" },
        { prompt: "Who will still hold hands when we’re 80?", kind: "likely" },
      ],
    };
  }

  return {
    provider: "builtin-ai",
    gameItems: [
      { prompt: `Truth: What’s the sweetest memory you have of ${place}?`, kind: "truth" },
      { prompt: "Dare: Whisper one secret wish for our future together!", kind: "dare" },
      { prompt: "Promise: One surprise midnight ice-cream / dorayaki treat soon! 🍨", kind: "promise" },
      { prompt: "Memory: Describe our funniest moment in just 5 words!", kind: "memory" },
      { prompt: "Truth: When did you first realize you liked me?", kind: "truth" },
      { prompt: "Dare: Send 3 heart selfies right after finishing this book! 💖", kind: "dare" },
    ],
  };
}

async function tryExternalAI(body: ReqBody): Promise<Record<string, unknown> | null> {
  const geminiKey = process.env.GEMINI_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;
  const groqKey = process.env.GROQ_API_KEY;

  if (!geminiKey && !openaiKey && !groqKey) return null;

  const tone = body.tone || "romantic";
  const me = cleanName(body.story?.your_name, "Me");
  const partner = cleanName(body.story?.partner_name, "my love");
  const place = body.story?.met_place || "";
  const anni = body.story?.anniversary_place || "";

  let instruction = "";
  if (body.kind === "letter") {
    instruction = `Write a warm, heartfelt ${tone} love letter in clean HTML (<p>, <strong>, <em>, <ul><li> only) for page "${body.heading || "Love Letter"}" from ${me} to ${partner}. Place met: "${place}". Anniversary place: "${anni}". Existing draft to improve/rewrite: "${body.currentText || ""}". Keep it around 90-140 words. Return ONLY JSON: {"html":"<p>...</p>"}`;
  } else if (body.kind === "photos") {
    instruction = `Write 4 short sweet ${tone} photo memory captions (1 sentence each) from ${me} to ${partner} for page "${body.heading || "Photo Memories"}". Return ONLY JSON: {"subtitle":"...","memories":["...","...","...","..."]}`;
  } else if (body.kind === "quiz") {
    instruction = `Create 3 cute ${tone} multiple-choice "choose the correct answer" love quiz questions for a couple (${me} & ${partner}, met at "${place}"). Each has 4 options, correctIndex (0-3), and a short sweet note. Return ONLY JSON: {"quiz":[{"question":"...","options":["...","...","...","..."],"correctIndex":0,"note":"..."}]}`;
  } else {
    instruction =
      body.gameType === "likely"
        ? `Create 6 fun, sweet ${tone} "Who's more likely to..." couples game prompts for ${me} and ${partner}. Return ONLY JSON: {"gameItems":[{"prompt":"...","kind":"likely"}]}`
        : `Create 6 fun, cute ${tone} Truth/Dare/Promise/Memory spin-wheel prompts for ${me} and ${partner}. Return ONLY JSON: {"gameItems":[{"prompt":"...","kind":"truth"}]}`;
  }

  try {
    if (geminiKey) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: instruction }] }],
            generationConfig: { responseMimeType: "application/json", temperature: 0.85 },
          }),
          signal: AbortSignal.timeout(9000),
        }
      );
      if (res.ok) {
        const json = await res.json();
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return { provider: "gemini", ...JSON.parse(text) };
      }
    }

    const endpoint = openaiKey
      ? "https://api.openai.com/v1/chat/completions"
      : "https://api.groq.com/openai/v1/chat/completions";
    const key = openaiKey || groqKey;
    const model = openaiKey ? "gpt-4o-mini" : "llama-3.3-70b-versatile";

    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: "You are a sweet romantic love-letter writer. Reply with strict JSON only." },
          { role: "user", content: instruction },
        ],
        temperature: 0.85,
      }),
      signal: AbortSignal.timeout(9000),
    });
    if (res.ok) {
      const json = await res.json();
      const text = json?.choices?.[0]?.message?.content;
      if (text) return { provider: openaiKey ? "openai" : "groq", ...JSON.parse(text) };
    }
  } catch {
    // Graceful fallback keeps UX fast and never fails
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as ReqBody;
    const external = await tryExternalAI(body);
    if (external) return NextResponse.json(external);
    return NextResponse.json(buildSmartFallback(body));
  } catch {
    return NextResponse.json({ error: "Could not generate AI suggestion." }, { status: 400 });
  }
}
