/** Painted dusk landscape behind the glass. Decorative only. */
export default function Scene() {
  return (
    <svg aria-hidden="true" className="scene" viewBox="0 0 1600 1200" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2c3a55" /><stop offset=".38" stopColor="#6f6577" /><stop offset=".6" stopColor="#d98a5a" /><stop offset=".72" stopColor="#f4b27a" /></linearGradient>
        <radialGradient id="sun" cx=".62" cy=".62" r=".35"><stop offset="0" stopColor="#ffd9a6" stopOpacity=".95" /><stop offset="1" stopColor="#ffd9a6" stopOpacity="0" /></radialGradient>
        <linearGradient id="mesa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9a4f33" /><stop offset="1" stopColor="#5a2e22" /></linearGradient>
        <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7a5236" /><stop offset="1" stopColor="#2b1d17" /></linearGradient>
      </defs>
      <rect width="1600" height="1200" fill="url(#sky)" /><rect width="1600" height="1200" fill="url(#sun)" />
      <path d="M0 690 L120 650 L260 668 L380 610 L520 640 L640 600 L800 632 L960 590 L1120 626 L1280 596 L1440 630 L1600 610 L1600 760 L0 760 Z" fill="#8a6a73" opacity=".55" />
      <path d="M0 720 L90 720 L110 600 L330 600 L350 720 L1040 720 L1065 560 L1360 560 L1385 720 L1600 720 L1600 860 L0 860 Z" fill="url(#mesa)" />
      <path d="M0 820 C240 780 420 840 640 800 C860 760 1060 830 1300 790 C1430 770 1520 790 1600 780 L1600 1200 L0 1200 Z" fill="url(#ground)" />
      <g fill="#4a3a22" opacity=".8"><circle cx="160" cy="900" r="22" /><circle cx="190" cy="910" r="16" /><circle cx="420" cy="960" r="26" /><circle cx="1240" cy="930" r="24" /><circle cx="1270" cy="944" r="15" /><circle cx="1460" cy="1010" r="30" /><circle cx="760" cy="1040" r="20" /></g>
      <g fill="#c9a24e" opacity=".55"><circle cx="150" cy="886" r="6" /><circle cx="430" cy="944" r="7" /><circle cx="1250" cy="916" r="6" /><circle cx="1470" cy="992" r="8" /></g>
    </svg>
  );
}
