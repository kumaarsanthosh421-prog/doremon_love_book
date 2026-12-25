"use client";

import { newId, QuizQuestion } from "@/lib/supabase";

export default function QuizEditor({
  questions,
  onChange,
}: {
  questions: QuizQuestion[];
  onChange: (next: QuizQuestion[]) => void;
}) {
  const updateQ = (qid: string, patch: Partial<QuizQuestion>) =>
    onChange(questions.map((q) => (q.id === qid ? { ...q, ...patch } : q)));

  const updateOption = (qid: string, optIdx: number, text: string) =>
    onChange(
      questions.map((q) =>
        q.id === qid
          ? { ...q, options: q.options.map((o, idx) => (idx === optIdx ? text : o)) }
          : q
      )
    );

  const addQuestion = () =>
    onChange([
      ...questions,
      {
        id: newId(),
        question: "Write your cute question here...",
        options: ["Option A", "Option B", "Option C", "Option D"],
        correctIndex: 0,
        note: "You know me so well! 💙",
      },
    ]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-bubble-50 p-3">
        <p className="text-xs font-bold text-bubble-700">
          🎯 {questions.length} question{questions.length === 1 ? "" : "s"} · Tap the circle next to
          the correct answer!
        </p>
        <button type="button" className="btn-primary !px-3.5 !py-1.5 text-xs" onClick={addQuestion}>
          + Add Question
        </button>
      </div>

      {questions.map((q, qIdx) => (
        <div key={q.id} className="space-y-3 rounded-2xl border-2 border-bubble-100 bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-bell-400/50 px-2.5 py-0.5 text-xs font-extrabold">
              Q{qIdx + 1}
            </span>
            <button
              type="button"
              className="text-xs font-bold text-heart-600 hover:underline"
              onClick={() => onChange(questions.filter((x) => x.id !== q.id))}
            >
              Remove
            </button>
          </div>

          <input
            className="input text-sm font-bold"
            placeholder="Type your quiz question..."
            value={q.question}
            onChange={(e) => updateQ(q.id, { question: e.target.value })}
          />

          <div className="grid gap-2 sm:grid-cols-2">
            {q.options.map((opt, optIdx) => {
              const isCorrect = q.correctIndex === optIdx;
              return (
                <div
                  key={optIdx}
                  className={`flex items-center gap-2 rounded-xl border-2 p-2 transition ${
                    isCorrect ? "border-emerald-400 bg-emerald-50/70" : "border-bubble-100 bg-bubble-50/30"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => updateQ(q.id, { correctIndex: optIdx })}
                    title="Mark as correct answer"
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition ${
                      isCorrect
                        ? "bg-emerald-500 text-white"
                        : "border-2 border-bubble-300 bg-white text-ink/60"
                    }`}
                  >
                    {isCorrect ? "✓" : String.fromCharCode(65 + optIdx)}
                  </button>
                  <input
                    className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                    value={opt}
                    placeholder={`Option ${String.fromCharCode(65 + optIdx)}`}
                    onChange={(e) => updateOption(q.id, optIdx, e.target.value)}
                  />
                </div>
              );
            })}
          </div>

          <input
            className="input text-xs"
            placeholder="Sweet message shown after answering (optional)..."
            value={q.note || ""}
            onChange={(e) => updateQ(q.id, { note: e.target.value })}
          />
        </div>
      ))}
    </div>
  );
}
