// 20 unique, creative pop-up entrance animations for every page of the Doraemon Love Book.
export type PageAnim = {
  className: string;
  label: string;
  emoji: string;
};

export const PAGE_ANIMS: PageAnim[] = [
  { className: "anim-envelope-unfold", label: "Letter Unfold", emoji: "💌" },
  { className: "anim-door-swing", label: "Anywhere Door", emoji: "🚪" },
  { className: "anim-copter-float", label: "Bamboo Copter", emoji: "🌀" },
  { className: "anim-heart-bloom", label: "Heart Bloom", emoji: "💖" },
  { className: "anim-starlight-zoom", label: "Starlight Zoom", emoji: "🌟" },
  { className: "anim-bell-bounce", label: "Golden Bell", emoji: "🔔" },
  { className: "anim-ring-rise", label: "Magic Promise", emoji: "💍" },
  { className: "anim-polaroid-fan", label: "Polaroid Drop", emoji: "📸" },
  { className: "anim-curtain-slide", label: "Memory Slide", emoji: "🎞️" },
  { className: "anim-cloud-drift", label: "Cloud Drift", emoji: "☁️" },
  { className: "anim-stamp-press", label: "Love Stamp", emoji: "📬" },
  { className: "anim-flip-book", label: "Story Flip", emoji: "📖" },
  { className: "anim-rainbow-arc", label: "Rainbow Swoop", emoji: "🌈" },
  { className: "anim-twirl-reveal", label: "Sparkle Twirl", emoji: "✨" },
  { className: "anim-confetti-pop", label: "Finale Pop", emoji: "🎉" },
  { className: "anim-quiz-snap", label: "Quiz Snap", emoji: "🎯" },
  { className: "anim-bubble-pop", label: "Bubble Pop", emoji: "🫧" },
  { className: "anim-trophy-rise", label: "Trophy Glow", emoji: "🏆" },
  { className: "anim-game-bounce", label: "Arcade Bounce", emoji: "🎮" },
  { className: "anim-wheel-spin-in", label: "Spin Reveal", emoji: "🎡" },
];

export function getPageAnim(index: number): PageAnim {
  const safe = ((index % PAGE_ANIMS.length) + PAGE_ANIMS.length) % PAGE_ANIMS.length;
  return PAGE_ANIMS[safe];
}
