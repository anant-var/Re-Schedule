// Bundled from design/wix-preview/valley.svg. Native SVG omits the paper noise filter.
export const valley = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 760 208" preserveAspectRatio="xMidYMid slice">
  <defs>
    <radialGradient id="sky" cx=".73" cy=".39" r=".52">
      <stop stop-color="#fff4c7"/>
      <stop offset=".58" stop-color="#f8f5de"/>
      <stop offset="1" stop-color="#f3f5e5"/>
    </radialGradient>
    <linearGradient id="sun" x2="0" y2="1">
      <stop stop-color="#ffca5a"/><stop offset="1" stop-color="#ff9f50"/>
    </linearGradient>
    <linearGradient id="field" x2=".25" y2="1">
      <stop stop-color="#c7d88b"/><stop offset="1" stop-color="#78ae76"/>
    </linearGradient>
    <path id="fir" d="M0 0l-4 16 1-1-4 10 3-1-6 14 4-2-5 9 2-1-6 10 6-2-3 6 5-2-10 15 7-2-3 5 7-2-13 16 11-2-5 5 12-3v12h3V86l13 3-3-4 8 1-13-16 8 3-3-6 6 2-11-14 6 2-4-7 6 3-10-19 5 2-6-13 3 2-4-10 1 1z"/>
    <g id="grove">
      <use xlink:href="#fir" transform="translate(0 10) scale(.25 .37)"/>
      <use xlink:href="#fir" transform="translate(6 19) scale(.21 .31)"/>
      <use xlink:href="#fir" transform="translate(11 4) scale(.32 .42)"/>
      <use xlink:href="#fir" transform="translate(17 12) scale(.27 .38)"/>
      <use xlink:href="#fir" transform="translate(22 0) scale(.3 .47)"/>
      <use xlink:href="#fir" transform="translate(29 10) scale(.22 .35)"/>
      <use xlink:href="#fir" transform="translate(34 16) scale(.32 .36)"/>
    </g>
    <path id="bird" d="M0 0q6-.4 8 3.3Q10-1 16-2 11 0 9 5.6l-1.6.2Q5 1.7 0 0" fill="#335849"/>
    <g id="sprig">
      <path fill="none" stroke="currentColor" stroke-width="1.6" d="M0 0Q-3-13-13-28"/>
      <path fill="currentColor" d="M-8-19Q-21-23-17-34q11 5 9 15m1 3q-1-11 5-14 4 8-5 14m3 7q-11 0-15-11Q-7-21-4-9m1 2q0-11 6-13Q7-10-3-7"/>
    </g>
    <g id="bloom">
      <path d="M0 0l1-14" fill="none" stroke="#9bb16d" stroke-width="1.4"/>
      <path d="M1-13q-6-3-4-6t4 2q1-8 4-4t-4 8" fill="currentColor"/>
    </g>
  </defs>

  <path fill="url(#sky)" d="M0 0h760v208H0z"/>
  <circle fill="#ffe8a8" opacity=".43" cx="555" cy="75" r="53"/>
  <circle fill="url(#sun)" cx="555" cy="75" r="37"/>
  <g fill="#fffef3">
    <path d="M377 73q8-3 24-3 10-9 21-5 4-11 23-9 21-29 47-2 13 0 18 8 22-4 27 5 13 0 15 3z"/>
    <path d="M591 49q6-3 19-3 6-7 18-4 10-16 27-13 15 1 20 12 21-3 27 5l30 2z"/>
    <path d="M497 80l38-1 6 2-45 1zM566 91q6-4 18-4 6-7 18-4 5-8 21-6l23 13z"/>
  </g>
  <use xlink:href="#bird" transform="translate(450 29) rotate(-6) scale(.94)"/>
  <use xlink:href="#bird" transform="translate(473 20) rotate(12) scale(.68)"/>
  <use xlink:href="#bird" transform="translate(486 35) rotate(6) scale(.56)"/>
  <path fill="#c5d7b1" d="M208 182Q384 152 447 103L473 89q4-2 13 3l44 24 30-6 43-25 26-12q8-5 17 0l26 17 43 12 45 4v66L208 194z"/>
  <path fill="#a4c3a0" d="M405 146l69-36 14-1 21-8 29 9 37 15 26 6 55 27H405z"/>
  <path fill="#8cb598" d="M495 140q58-19 80-35 15-11 27-10 21-4 47-17l9-6 32-5L760 40v112z"/>
  <path fill="#79a98c" d="M317 159q57-7 107-29l38-13q17-5 34 1l71 23-98 36z"/>
  <g fill="#5a977e">
    <use xlink:href="#grove" transform="translate(548 118) rotate(-15) scale(.47 .37)"/>
    <use xlink:href="#grove" transform="translate(566 113) rotate(-9) scale(.6 .47)"/>
    <use xlink:href="#grove" transform="translate(587 104) rotate(-9) scale(.6 .57)"/>
    <use xlink:href="#grove" transform="translate(606 97) scale(.77 .64)"/>
    <path d="M518 143q34-7 64-22l36-7q60-37 142-45v86z"/>
  </g>
  <path fill="#d6df92" d="M418 152q103-29 251-21l-38 22-155 21z"/>
  <path fill="#82ac67" d="M542 135q26-7 64-6l76-11-8 32-76 29-73-19 29-9 44-7z"/>
  <g fill="#397e69">
    <use xlink:href="#grove" transform="translate(576 115) rotate(-6) scale(.83 .58)"/>
    <use xlink:href="#grove" transform="translate(604 94) scale(.98 .95)"/>
    <use xlink:href="#grove" transform="translate(631 83) scale(1.32 1.08)"/>
    <use xlink:href="#grove" transform="translate(674 67) scale(1.6 1.4)"/>
    <path d="M549 145q67-15 94-35l117-29v82z"/>
  </g>
  <g fill="#337461">
    <use xlink:href="#grove" transform="translate(409 122) scale(.92 .68)"/>
    <use xlink:href="#fir" transform="translate(446 101) scale(.45 .53)"/>
    <use xlink:href="#fir" transform="translate(457 114) scale(-.36 .37)"/>
    <use xlink:href="#grove" transform="translate(479 125) scale(.75 .49)"/>
    <path d="M345 160l72-21 50-5 67 12-48 22z"/>
  </g>
  <path fill="url(#field)" d="M113 200q203-51 308-58 89-8 170 7l42 42-47 17H113z"/>
  <path fill="#fcf1bf" d="M515 134c9-3 68-2 34 5s-10 7 17 10c58 7 45 15-17 25s-34 19 20 34h-99c-49-26 16-36 78-43s48-11 5-15-29-8-8-12c32-6-17-5-30-4"/>
  <g transform="translate(457 125)">
    <path fill="none" stroke="#fffbed" stroke-width="1.8" stroke-linecap="round" opacity=".73" d="M29-6q-1-5-7-7c-13-4-4-7-12-10"/>
    <path fill="#884635" d="M26-4h5V6h-5z"/>
    <path fill="#ffe5a5" d="M0 17V5l10-9L20 6v11z"/>
    <path fill="#f6b361" d="M19 17V6h19v11z"/>
    <path fill="#cc552b" d="M-3 8L9-5h20L41 8H19L9-2-1 8z"/>
    <path fill="#fa7e3d" d="M13-4h16l10 10H22z"/>
    <path fill="#613f32" d="M6 17v-7h5v7zm17-3v-4h4v4zm8 0v-4h4v4zM8 7V4h3v3z"/>
  </g>
  <path fill="#649e63" d="M180 203q113-16 210-45t123-8q-21 4-70 21z"/>
  <path fill="#4c9167" d="M526 188q34-36 234-84v104H620z"/>
  <path fill="#347e60" d="M582 175q78-28 178-73v106H571z"/>
  <g fill="#1e614f">
    <use xlink:href="#fir" transform="translate(619 105) scale(.5 .61)"/>
    <use xlink:href="#fir" transform="translate(641 75) scale(.77 .88)"/>
    <use xlink:href="#fir" transform="translate(659 98) scale(-.56 .65)"/>
    <use xlink:href="#fir" transform="translate(704 57) scale(.8 1.12)"/>
    <use xlink:href="#fir" transform="translate(745 28) scale(.97 1.23)"/>
    <path d="M497 208q14-23 54-24 19-19 33-15 10-11 32-8 52-17 144-70v117z"/>
  </g>
  <path fill="#448967" d="M0 190q81-13 204-1c96 8 170-19 227-25q54-5 81 1-62 6-73 22-6 7 17 21H0z"/>
  <g fill="#184e43">
    <use xlink:href="#fir" transform="translate(677 35) scale(1.12 1.43)"/>
    <use xlink:href="#fir" transform="translate(722 12) scale(-1.27 1.64)"/>
    <path d="M559 208q11-17 29-15 8-12 27-11 14-14 35-11 16-29 37-21 36-29 73-28v86z"/>
    <path d="M0 175c80 0 203 46 315 17q14-15 29-8 15-19 33-3 13-2 20 7 23-3 43 20H0z"/>
  </g>
  <g color="#5f9869">
    <use xlink:href="#sprig" transform="translate(385 208) rotate(-12)"/>
    <use xlink:href="#sprig" transform="translate(392 212) rotate(60) scale(.84)"/>
    <use xlink:href="#sprig" transform="translate(633 201) rotate(49)"/>
    <use xlink:href="#sprig" transform="translate(648 202) rotate(68) scale(.66)"/>
    <use xlink:href="#sprig" transform="translate(705 203) rotate(-9) scale(1.29)"/>
    <use xlink:href="#sprig" transform="translate(712 193) rotate(54) scale(.92)"/>
  </g>
  <g color="#ffb341">
    <use xlink:href="#bloom" transform="translate(351 202) rotate(-14)"/>
    <use xlink:href="#bloom" transform="translate(357 202) rotate(16) scale(.75)"/>
    <use xlink:href="#bloom" transform="translate(610 207) rotate(16) scale(1.28)"/>
    <use xlink:href="#bloom" transform="translate(606 203) rotate(-15) scale(.87)"/>
    <use xlink:href="#bloom" transform="translate(680 190) rotate(-12) scale(1.14)"/>
    <use xlink:href="#bloom" transform="translate(677 195) rotate(-36)"/>
    <use xlink:href="#bloom" transform="translate(683 194) rotate(9) scale(.85)"/>
  </g>
  <path fill="#123f36" d="M243 208q54-18 79-5 21-12 46-4l34 9zm358 0q70-28 87-11 25-22 46-15l26-10v36z"/>
  <path fill="#f9e5a8" d="M332 192a2 2 0 1 1-4 0 2 2 0 1 1 4 0m-6 4a1 1 0 1 1-2 0 1 1 0 1 1 2 0m48-6a2 2 0 1 1-4 0 2 2 0 1 1 4 0m175-5a2 2 0 1 1-4 0 2 2 0 1 1 4 0m30-4a2 2 0 1 1-4 0 2 2 0 1 1 4 0m-6 4a1 1 0 1 1-2 0 1 1 0 1 1 2 0m69-16a2 2 0 1 1-4 0 2 2 0 1 1 4 0m-8 4a1 1 0 1 1-2 0 1 1 0 1 1 2 0"/>
</svg>`;
