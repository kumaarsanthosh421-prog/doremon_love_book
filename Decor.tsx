"use client";

import React from "react";

/* Adorable Doraemon-inspired blue robot cat sticker SVG */
function DoraFace({
  className = "",
  mood = "happy",
  size = 64,
}: {
  className?: string;
  mood?: "happy" | "wink" | "love";
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className={`sticker ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Sticker white outer border */}
      <circle cx="60" cy="60" r="54" fill="#ffffff" />
      {/* Blue head */}
      <circle cx="60" cy="60" r="48" fill="#1aa0e8" stroke="#17334a" strokeWidth="3.2" />
      {/* White face area */}
      <ellipse cx="60" cy="69" rx="39" ry="34" fill="#ffffff" stroke="#17334a" strokeWidth="3" />

      {/* Eyes */}
      {mood === "love" ? (
        <>
          <ellipse cx="47" cy="40" rx="11" ry="13.5" fill="#fff" stroke="#17334a" strokeWidth="3" />
          <ellipse cx="73" cy="40" rx="11" ry="13.5" fill="#fff" stroke="#17334a" strokeWidth="3" />
          <path d="M47 45c-4-3-7-6-4-9 2-2 4 0 4 1 0-1 2-3 4-1 3 3 0 6-4 9z" fill="#ee2a3d" />
          <path d="M73 45c-4-3-7-6-4-9 2-2 4 0 4 1 0-1 2-3 4-1 3 3 0 6-4 9z" fill="#ee2a3d" />
        </>
      ) : mood === "wink" ? (
        <>
          <ellipse cx="47" cy="40" rx="11" ry="13.5" fill="#fff" stroke="#17334a" strokeWidth="3" />
          <circle cx="49" cy="41" r="4.2" fill="#17334a" />
          <circle cx="50.5" cy="39.5" r="1.4" fill="#fff" />
          <path d="M64 41c4-6 14-6 18 0" stroke="#17334a" strokeWidth="3.4" strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx="47" cy="40" rx="11" ry="13.5" fill="#fff" stroke="#17334a" strokeWidth="3" />
          <ellipse cx="73" cy="40" rx="11" ry="13.5" fill="#fff" stroke="#17334a" strokeWidth="3" />
          <circle cx="49.5" cy="41" r="4.2" fill="#17334a" />
          <circle cx="70.5" cy="41" r="4.2" fill="#17334a" />
          <circle cx="51" cy="39.2" r="1.5" fill="#fff" />
          <circle cx="69" cy="39.2" r="1.5" fill="#fff" />
        </>
      )}

      {/* Red nose + vertical line */}
      <line x1="60" y1="60" x2="60" y2="79" stroke="#17334a" strokeWidth="3" strokeLinecap="round" />
      <circle cx="60" cy="54" r="7.5" fill="#ee2a3d" stroke="#17334a" strokeWidth="2.8" />
      <circle cx="57.5" cy="51.5" r="2.3" fill="#fff" />

      {/* Big happy smile */}
      <path d="M35 72c8 16 42 16 50 0" stroke="#17334a" strokeWidth="3.2" strokeLinecap="round" />

      {/* Cute rosy cheeks */}
      <ellipse cx="36" cy="70" rx="5.5" ry="3.2" fill="#ff9bb3" opacity="0.7" />
      <ellipse cx="84" cy="70" rx="5.5" ry="3.2" fill="#ff9bb3" opacity="0.7" />

      {/* Whiskers */}
      <line x1="19" y1="59" x2="40" y2="62" stroke="#17334a" strokeWidth="2.6" strokeLinecap="round" />
      <line x1="17" y1="69" x2="39" y2="69" stroke="#17334a" strokeWidth="2.6" strokeLinecap="round" />
      <line x1="20" y1="79" x2="40" y2="76" stroke="#17334a" strokeWidth="2.6" strokeLinecap="round" />
      <line x1="101" y1="59" x2="80" y2="62" stroke="#17334a" strokeWidth="2.6" strokeLinecap="round" />
      <line x1="103" y1="69" x2="81" y2="69" stroke="#17334a" strokeWidth="2.6" strokeLinecap="round" />
      <line x1="100" y1="79" x2="80" y2="76" stroke="#17334a" strokeWidth="2.6" strokeLinecap="round" />

      {/* Red collar + golden bell */}
      <path d="M31 99c18 10 40 10 58 0" stroke="#ee2a3d" strokeWidth="8.5" strokeLinecap="round" />
      <circle cx="60" cy="105" r="8.5" fill="#ffd23f" stroke="#17334a" strokeWidth="2.8" />
      <line x1="52.5" y1="103" x2="67.5" y2="103" stroke="#17334a" strokeWidth="2" />
      <circle cx="60" cy="107" r="2" fill="#17334a" />
    </svg>
  );
}

/* Golden Bell Sticker */
function BellSticker({ size = 48, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" className={`sticker ${className}`} fill="none">
      <circle cx="40" cy="40" r="35" fill="#fff" />
      <circle cx="40" cy="40" r="28" fill="#ffd23f" stroke="#17334a" strokeWidth="3.2" />
      <rect x="13" y="29" width="54" height="7" rx="3.5" fill="#f5b800" stroke="#17334a" strokeWidth="2.6" />
      <circle cx="40" cy="48" r="6" fill="#17334a" />
      <line x1="40" y1="53" x2="40" y2="67" stroke="#17334a" strokeWidth="3.2" />
      <circle cx="30" cy="21" r="4" fill="#fff" opacity="0.85" />
    </svg>
  );
}

/* Pink Anywhere Door Sticker */
function DoorSticker({ size = 58, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 80 96" className={`sticker ${className}`} fill="none">
      <rect x="8" y="8" width="64" height="80" rx="10" fill="#fff" />
      <rect x="14" y="14" width="52" height="68" rx="6" fill="#ff7db8" stroke="#17334a" strokeWidth="3" />
      <rect x="21" y="21" width="38" height="58" rx="4" fill="#ff9bc8" stroke="#17334a" strokeWidth="2.6" />
      <circle cx="51" cy="52" r="4.5" fill="#ffd23f" stroke="#17334a" strokeWidth="2.2" />
      <path d="M27 32h18" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

/* Dorayaki Pancake Sticker */
function DorayakiSticker({ size = 54, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size * 0.85} viewBox="0 0 90 72" className={`sticker ${className}`} fill="none">
      <ellipse cx="45" cy="44" rx="37" ry="20" fill="#fff" />
      <ellipse cx="45" cy="46" rx="31" ry="15" fill="#c97a35" stroke="#17334a" strokeWidth="3" />
      <ellipse cx="45" cy="39" rx="30" ry="7" fill="#5c2b1e" stroke="#17334a" strokeWidth="2.4" />
      <ellipse cx="45" cy="31" rx="31" ry="15" fill="#e59a47" stroke="#17334a" strokeWidth="3" />
      <ellipse cx="35" cy="25" rx="10" ry="3.5" fill="#fff" opacity="0.45" />
    </svg>
  );
}

/* Yellow Bamboo Copter Sticker */
function CopterSticker({ size = 54, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size * 0.85} viewBox="0 0 84 68" className={`sticker ${className}`} fill="none">
      <ellipse cx="42" cy="18" rx="36" ry="9" fill="#fff" />
      <ellipse cx="42" cy="18" rx="31" ry="6" fill="#ffd23f" stroke="#17334a" strokeWidth="2.8" />
      <rect x="37" y="18" width="10" height="24" rx="4" fill="#ffd23f" stroke="#17334a" strokeWidth="2.8" />
      <path d="M27 42h30c0 12-6 18-15 18s-15-6-15-18z" fill="#ffd23f" stroke="#17334a" strokeWidth="3" />
      <circle cx="42" cy="18" r="5" fill="#f5b800" stroke="#17334a" strokeWidth="2.4" />
    </svg>
  );
}

/* Large Peeking Full-Body-Style Doraemon Character for the Background */
function BigDoraPeek({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 260 280"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Body */}
      <ellipse cx="130" cy="222" rx="76" ry="74" fill="#1aa0e8" stroke="#17334a" strokeWidth="5" />
      {/* White belly */}
      <ellipse cx="130" cy="218" rx="56" ry="52" fill="#fff" stroke="#17334a" strokeWidth="4.5" />
      {/* 4D Pocket */}
      <path
        d="M89 214h82c0 28-18 44-41 44s-41-16-41-44z"
        fill="#fff"
        stroke="#17334a"
        strokeWidth="4.5"
      />
      {/* Left waving arm */}
      <path d="M62 192c-28-16-44-34-44-52" stroke="#1aa0e8" strokeWidth="30" strokeLinecap="round" />
      <path d="M62 192c-28-16-44-34-44-52" stroke="#17334a" strokeWidth="4.5" strokeLinecap="round" opacity="0.22" />
      <circle cx="20" cy="134" r="20" fill="#fff" stroke="#17334a" strokeWidth="4.5" />
      {/* Right arm */}
      <path d="M198 196c24 8 38 22 40 38" stroke="#1aa0e8" strokeWidth="30" strokeLinecap="round" />
      <circle cx="238" cy="236" r="20" fill="#fff" stroke="#17334a" strokeWidth="4.5" />

      {/* Big blue head */}
      <circle cx="130" cy="108" r="88" fill="#1aa0e8" stroke="#17334a" strokeWidth="5" />
      {/* White face */}
      <ellipse cx="130" cy="126" rx="72" ry="62" fill="#fff" stroke="#17334a" strokeWidth="4.5" />
      {/* Eyes */}
      <ellipse cx="108" cy="70" rx="20" ry="25" fill="#fff" stroke="#17334a" strokeWidth="4.5" />
      <ellipse cx="152" cy="70" rx="20" ry="25" fill="#fff" stroke="#17334a" strokeWidth="4.5" />
      <circle cx="114" cy="72" r="7.5" fill="#17334a" />
      <circle cx="146" cy="72" r="7.5" fill="#17334a" />
      <circle cx="116" cy="69" r="2.8" fill="#fff" />
      <circle cx="144" cy="69" r="2.8" fill="#fff" />
      {/* Nose */}
      <line x1="130" y1="108" x2="130" y2="144" stroke="#17334a" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="130" cy="96" r="14" fill="#ee2a3d" stroke="#17334a" strokeWidth="4.2" />
      <circle cx="125" cy="91" r="4.5" fill="#fff" />
      {/* Smile */}
      <path d="M80 132c16 32 84 32 100 0" stroke="#17334a" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="82" cy="124" rx="11" ry="6" fill="#ff9bb3" opacity="0.7" />
      <ellipse cx="178" cy="124" rx="11" ry="6" fill="#ff9bb3" opacity="0.7" />
      {/* Whiskers */}
      <line x1="50" y1="104" x2="92" y2="110" stroke="#17334a" strokeWidth="4" strokeLinecap="round" />
      <line x1="46" y1="122" x2="90" y2="122" stroke="#17334a" strokeWidth="4" strokeLinecap="round" />
      <line x1="52" y1="140" x2="92" y2="134" stroke="#17334a" strokeWidth="4" strokeLinecap="round" />
      <line x1="210" y1="104" x2="168" y2="110" stroke="#17334a" strokeWidth="4" strokeLinecap="round" />
      <line x1="214" y1="122" x2="170" y2="122" stroke="#17334a" strokeWidth="4" strokeLinecap="round" />
      <line x1="208" y1="140" x2="168" y2="134" stroke="#17334a" strokeWidth="4" strokeLinecap="round" />
      {/* Collar + golden bell */}
      <path d="M74 182c34 16 78 16 112 0" stroke="#ee2a3d" strokeWidth="15" strokeLinecap="round" />
      <circle cx="130" cy="192" r="15" fill="#ffd23f" stroke="#17334a" strokeWidth="4.2" />
      <line x1="116" y1="188" x2="144" y2="188" stroke="#17334a" strokeWidth="3.2" />
      <circle cx="130" cy="195" r="3.5" fill="#17334a" />
      <line x1="130" y1="198" x2="130" y2="206" stroke="#17334a" strokeWidth="3" />
    </svg>
  );
}

/* Seamless repeating Doraemon sticker wallpaper tile (SVG data URI) */
const WALLPAPER_SVG = encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
  <g opacity="0.22">
    <!-- mini dora face -->
    <circle cx="42" cy="44" r="21" fill="#1aa0e8" stroke="#17334a" stroke-width="2.2"/>
    <ellipse cx="42" cy="48" rx="16.5" ry="14" fill="#fff" stroke="#17334a" stroke-width="2"/>
    <circle cx="37" cy="36" r="4.5" fill="#fff" stroke="#17334a" stroke-width="1.8"/>
    <circle cx="47" cy="36" r="4.5" fill="#fff" stroke="#17334a" stroke-width="1.8"/>
    <circle cx="38" cy="36" r="1.8" fill="#17334a"/>
    <circle cx="46" cy="36" r="1.8" fill="#17334a"/>
    <circle cx="42" cy="42" r="3.2" fill="#ee2a3d" stroke="#17334a" stroke-width="1.5"/>
    <path d="M31 50c4 7 18 7 22 0" fill="none" stroke="#17334a" stroke-width="1.8" stroke-linecap="round"/>
    <!-- mini bell -->
    <circle cx="136" cy="42" r="13" fill="#ffd23f" stroke="#17334a" stroke-width="2"/>
    <rect x="124" y="37" width="24" height="3.5" rx="1.7" fill="#f5b800" stroke="#17334a" stroke-width="1.4"/>
    <circle cx="136" cy="46" r="2.6" fill="#17334a"/>
    <!-- mini door -->
    <rect x="30" y="114" width="24" height="32" rx="4" fill="#ff7db8" stroke="#17334a" stroke-width="2"/>
    <circle cx="47" cy="131" r="2.2" fill="#ffd23f" stroke="#17334a" stroke-width="1.2"/>
    <!-- mini heart -->
    <path d="M136 142c-10-8-18-16-10-24 5-5 10 0 10 3 0-3 5-8 10-3 8 8 0 16-10 24z" fill="#ee2a3d"/>
    <!-- mini sparkles -->
    <circle cx="90" cy="24" r="3" fill="#ffd23f"/>
    <circle cx="92" cy="92" r="4" fill="#1aa0e8"/>
    <circle cx="164" cy="96" r="2.8" fill="#ff7db8"/>
    <circle cx="18" cy="92" r="2.8" fill="#ffd23f"/>
    <circle cx="88" cy="160" r="3.2" fill="#ee2a3d"/>
  </g>
</svg>
`);

export default function Decor() {
  return (
    <div aria-hidden className="no-print pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Full-screen repeating Doraemon sticker wallpaper */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `url("data:image/svg+xml,${WALLPAPER_SVG}")`,
          backgroundSize: "180px 180px",
        }}
      />

      {/* Big Doraemon-style smiling character peeking in bottom-right */}
      <BigDoraPeek className="animate-peek-wave absolute -bottom-10 -right-8 w-56 opacity-[0.38] sm:w-72 md:w-80 md:opacity-[0.46]" />

      {/* Second happy Doraemon-style character softly peeking top-left */}
      <BigDoraPeek className="animate-float-slow absolute -left-14 top-12 w-40 -rotate-12 opacity-[0.20] sm:w-52 md:opacity-[0.28]" />

      {/* Scattered full-screen Doraemon stickers */}
      <div className="animate-bob-wiggle absolute left-[4%] top-[6%] opacity-85" style={{ animationDelay: "0s" }}>
        <DoraFace size={66} mood="happy" />
      </div>
      <div className="animate-float-slow absolute right-[6%] top-[7%] opacity-85" style={{ animationDelay: "1.1s" }}>
        <DoraFace size={62} mood="love" />
      </div>
      <div className="animate-bob-wiggle absolute left-[18%] top-[16%] hidden opacity-80 sm:block" style={{ animationDelay: "0.7s" }}>
        <CopterSticker size={58} />
      </div>
      <div className="animate-float-slow absolute right-[20%] top-[14%] opacity-80" style={{ animationDelay: "1.6s" }}>
        <BellSticker size={50} />
      </div>
      <div className="animate-bob-wiggle absolute left-[1%] top-[36%] opacity-55 sm:opacity-75" style={{ animationDelay: "2s" }}>
        <DoorSticker size={46} />
      </div>
      <div className="animate-float-slow absolute right-[4%] top-[38%] opacity-85" style={{ animationDelay: "0.9s" }}>
        <DoraFace size={58} mood="wink" />
      </div>
      <div className="animate-bob-wiggle absolute left-[12%] bottom-[13%] opacity-80" style={{ animationDelay: "1.4s" }}>
        <DorayakiSticker size={52} />
      </div>
      <div className="animate-float-slow absolute left-[3%] bottom-[5%] opacity-85" style={{ animationDelay: "2.4s" }}>
        <DoraFace size={64} mood="love" />
      </div>
      <div className="animate-bob-wiggle absolute right-[24%] bottom-[8%] hidden opacity-80 sm:block" style={{ animationDelay: "0.4s" }}>
        <BellSticker size={48} />
      </div>
      <div className="animate-float-slow absolute left-[28%] bottom-[4%] hidden opacity-75 md:block" style={{ animationDelay: "1.9s" }}>
        <DoorSticker size={50} />
      </div>
      <div className="animate-bob-wiggle absolute right-[15%] top-[58%] hidden opacity-75 lg:block" style={{ animationDelay: "2.2s" }}>
        <DorayakiSticker size={54} />
      </div>
      <div className="animate-float-slow absolute left-[45%] top-[3%] hidden opacity-75 md:block" style={{ animationDelay: "1.2s" }}>
        <CopterSticker size={52} />
      </div>

      {/* Extra floating hearts, clouds & sparkles */}
      <span className="animate-float-slow absolute left-[14%] top-[50%] text-3xl opacity-65" style={{ animationDelay: "0.5s" }}>
        💙
      </span>
      <span className="animate-bob-wiggle absolute right-[12%] top-[28%] text-2xl opacity-70" style={{ animationDelay: "1.7s" }}>
        ✨
      </span>
      <span className="animate-float-slow absolute left-[35%] top-[85%] text-3xl opacity-60" style={{ animationDelay: "2.1s" }}>
        ☁️
      </span>
      <span className="animate-bob-wiggle absolute right-[36%] top-[10%] text-2xl opacity-70" style={{ animationDelay: "0.8s" }}>
        ❤️
      </span>
      <span className="animate-float-slow absolute left-[62%] bottom-[12%] text-3xl opacity-65" style={{ animationDelay: "1.5s" }}>
        ⭐
      </span>
    </div>
  );
}
