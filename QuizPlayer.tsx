"use client";

import { useState } from "react";
import { QuizQuestion } from "@/lib/supabase";

export default function QuizPlayer({ questions }: { questions: QuizQuestion[] }) {
  const [answers, setAnswers] = useState<Record<string, number>>({});

  if (!questions.length) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-bubble-300 bg-bubble-50/70 p-6 text-center text-sm text-ink/60">
        No quiz questions yet 🎯
      </div>
    );
  }

  const answeredCount = Object.keys(answers).length;
  const score = questions.reduce(
    (sum, q) => (answers[q.id] === q.correctIndex ? sum + 1 : sum),
    0
  );

  return (
    <div className="space-y-4">
      {questions.map((q, idx) => {
        const picked = answers[q.id];
        const hasAnswered = picked !== undefined;
        const isRight = picked === q.correctIndex;

        return (
          <div
            key={q.id}
            className="space-y-3 rounded-2xl border-2 border-bubble-100 bg-white/95 p-4 shadow-sm sm:p-5"
          >
            <div className="flex items-start gap-2.5">
              <span className="shrink-0 rounded-full bg-bell-400 px-2.5 py-0.5 text-xs font-extrabold text-ink">
                Q{idx + 1}
              </span>
              <h3 className="text-base font-extrabold text-ink sm:text-lg">{q.question}</h3>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              {q.options.map((opt, optIdx) => {
                const chosen = picked === optIdx;
                const correct = q.correctIndex === optIdx;
                let cls =
                  "border-bubble-100 bg-bubble-50/60 text-ink hover:border-bubble-500 hover:bg-bubble-100/70";
                if (hasAnswered) {
                  if (correct) cls = "border-emerald-500 bg-emerald-50 text-emerald-800 scale-[1.01]";
                  else if (chosen) cls = "border-heart-500 bg-heart-500/10 text-heart-600";
                  else cls = "border-bubble-100 bg-white/70 text-ink/50";
                }

                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                    className={`flex items-center gap-2.5 rounded-2xl border-2 px-3.5 py-2.5 text-left text-sm font-bold transition active:scale-[0.98] ${cls}`}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-extrabold shadow-sm">
                      {hasAnswered && correct
                        ? "✓"
                        : hasAnswered && chosen
                        ? "✕"
                        : String.fromCharCode(65 + optIdx)}
                    </span>
                    <span className="min-w-0 flex-1">{opt}</span>
                  </button>
                );
              })}
            </div>

            {hasAnswered && (
              <div
                className={`anim-pop-badge rounded-xl px-3.5 py-2 text-xs font-bold sm:text-sm ${
                  isRight
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-bell-400/25 text-ink"
                }`}
              >
                {isRight ? "🎉 Correct! " : "💙 Cute try! "}
                {q.note ||
                  (isRight
                    ? "You know our love story so well!"
                    : `The right answer is: "${q.options[q.correctIndex]}"`)}
              </div>
            )}
          </div>
        );
      })}

      {answeredCount === questions.length && (
        <div className="anim-confetti-pop rounded-2xl bg-gradient-to-r from-bubble-500 to-heart-500 p-5 text-center text-white shadow-md">
          <div className="text-3xl">
            {score === questions.length ? "🏆💖" : "🥰💙"}
          </div>
          <p className="mt-1 font-serif text-xl">
            Score: {score} / {questions.length}
          </p>
          <p className="mt-0.5 text-xs opacity-95 sm:text-sm">
            {score === questions.length
              ? "Perfect match! Soulmates confirmed! ✨"
              : "Every answer with you is a winning answer!"}
          </p>
          <button
            type="button"
            onClick={() => setAnswers({})}
            className="mt-3 rounded-full bg-white px-4 py-1.5 text-xs font-extrabold text-bubble-700 shadow-sm hover:bg-bell-400/90 hover:text-ink"
          >
            Play Quiz Again 🔄
          </button>
        </div>
      )}
    </div>
  );
}
