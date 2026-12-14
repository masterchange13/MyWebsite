<template>
  <div class="ambient-canvas" aria-hidden="true">
    <div class="canvas-dots"></div>
    <div class="canvas-light light-one"></div><div class="canvas-light light-two"></div>
    <svg class="canvas-contours" viewBox="0 0 1440 1000" preserveAspectRatio="xMidYMid slice" fill="none">
      <g class="contour-lines">
        <path d="M840 -120C1120 40 930 210 1170 300S1530 390 1490 700" />
        <path d="M880 -120C1160 40 970 210 1210 300S1570 390 1530 700" />
        <path d="M920 -120C1200 40 1010 210 1250 300S1610 390 1570 700" />
        <path d="M960 -120C1240 40 1050 210 1290 300S1650 390 1610 700" />
        <path d="M1000 -120C1280 40 1090 210 1330 300S1690 390 1650 700" />
        <path d="M1040 -120C1320 40 1130 210 1370 300S1730 390 1690 700" />
      </g>
      <g class="landscape-lines">
        <path d="M-150 810C80 560 170 1000 440 800S760 690 950 1060" />
        <path d="M-150 850C80 600 170 1040 440 840S760 730 950 1100" />
        <path d="M-150 890C80 640 170 1080 440 880S760 770 950 1140" />
        <path d="M-150 930C80 680 170 1120 440 920S760 810 950 1180" />
      </g>
      <g class="canvas-orbits"><circle cx="1210" cy="180" r="180" /><circle cx="1210" cy="180" r="220" /><circle cx="1210" cy="180" r="260" /></g>
      <g class="canvas-stars"><path d="M1090 520v18m-9-9h18M280 170v12m-6-6h12M160 700v16m-8-8h16" /><circle cx="1150" cy="650" r="3" /><circle cx="330" cy="620" r="2" /></g>
    </svg>
    <div class="canvas-vignette"></div>
  </div>
</template>

<style scoped>
.ambient-canvas { position: absolute; inset: 0; overflow: hidden; pointer-events: none; user-select: none; z-index: 0; contain: strict; }
.canvas-dots { position: absolute; inset: 0; background-image: radial-gradient(var(--app-canvas-grid) 1px, transparent 1px); background-size: 26px 26px; mask-image: linear-gradient(150deg, black, transparent 65%); }
.canvas-light { position: absolute; width: 72vw; height: 72vw; max-width: 1000px; max-height: 1000px; border-radius: 50%; }
.light-one { right: -28%; top: -32%; background: radial-gradient(circle, var(--app-canvas-glow-alt), transparent 66%); }
.light-two { left: -34%; bottom: -52%; background: radial-gradient(circle, var(--app-canvas-glow), transparent 68%); }
.canvas-contours { position: absolute; width: 100%; height: 100%; }
.contour-lines { stroke: var(--app-accent); stroke-width: 1; opacity: .13; }
.landscape-lines { stroke: var(--app-accent-alt); stroke-width: 1; opacity: .13; }
.canvas-orbits { stroke: var(--app-canvas-ink); stroke-width: .6; opacity: .065; }
.canvas-stars { stroke: var(--app-accent); stroke-width: 1.2; opacity: .3; }
.canvas-vignette { position: absolute; inset: 0; background: linear-gradient(110deg, transparent 45%, var(--app-surface-soft) 100%); }
:global([data-theme="forest"]) .contour-lines { opacity: .08; } :global([data-theme="forest"]) .landscape-lines { opacity: .24; }
:global([data-theme="ice"]) .canvas-dots { background-size: 32px 32px; } :global([data-theme="ice"]) .canvas-orbits { opacity: .12; }
@media(max-width:767px) { .canvas-dots { background-size: 32px 32px; opacity: .55; } .contour-lines { opacity: .09; } .landscape-lines { opacity: .08; } .canvas-orbits { display: none; } .canvas-stars { opacity: .16; } .canvas-light { width: 120vw; height: 120vw; } }
@media(prefers-reduced-transparency:reduce) { .canvas-contours, .canvas-dots { opacity: .35; } }
@media(forced-colors:active) { .ambient-canvas { display: none; } }
</style>
