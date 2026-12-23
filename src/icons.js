// Drawn for the toy box, with text equivalents on every interactive button.
function icon(which){
  const paths={
    play:'<path fill="currentColor" stroke="none" d="M5 4Q5 1 8 2.5L22 10Q25 12 22 14L8 21.5Q5 23 5 20Z"/>',
    next:'<path d="M4 12h16m-7-7 7 7-7 7"/>',back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
    pause:'<rect x="5" y="4" width="3.5" height="16" rx="1.5" fill="currentColor"/><rect x="15.5" y="4" width="3.5" height="16" rx="1.5" fill="currentColor"/>',
    plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',up:'<path d="m5 15 7-7 7 7"/>',down:'<path d="m5 9 7 7 7-7"/>',
    check:'<path d="m4 13 5 5L20 6"/>',
    help:'<circle cx="12" cy="12" r="10"/><path d="M9 9c0-4.6 7-4.6 7-.6 0 2.8-4 2.6-4 5M12 17v.15"/>',
    people:'<circle cx="9" cy="8" r="4"/><path d="M2 20v-2c0-6 14-6 14 0v2M16 5a3.5 3.5 0 0 1 0 6m2 3q5 1 4 6"/>',
    cup:'<path d="M6 3h12v5c0 9-12 9-12 0ZM6 5H2q0 7 6 7m10-7h4q0 7-6 7m-4 3v5m-5 1h10"/>',
    star:'<path d="M12 2.5 14.5 8.5 21 9.1 16.1 13.3 17.6 19.7 12 16.3 6.4 19.7 7.9 13.3 3 9.1 9.5 8.5Z" fill="#ffcd39" stroke="#612e2c" stroke-width="1.4"/>',
    pencil:'<path d="m4 16 12-12q2-2 4 0t0 4L8 20l-5 1Zm10-9 4 4"/>',
    lang:'<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20"/>',
    full:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
    small:'<path d="M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5"/>',
    hop:'<path d="M5 16l7-7 7 7M8 21l4-4 4 4m-4-18v2M4 7l1 1m15-1-1 1"/>',
    fly:'<path d="m2 13 20-9-6 17-5-6-5 2 1-4z" fill="currentColor"/><path d="m8 13 9-5-6 6" stroke="#ba1c38" stroke-width="1.3"/>',
    aim:'<circle cx="12" cy="12" r="7"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/>',
    repeat:'<path d="M4 10a8.5 8.5 0 1 1 1 7M3 4v7h6"/>',
    bell:'<g stroke="#612e2c" stroke-width="1.3"><circle cx="12" cy="19" r="2.7" fill="#ffaf22"/><path fill="#ffcd39" d="M3 17c3-3 1-11 9-11s6 8 9 11Z"/><rect x="2.5" y="16" width="19" height="3.5" rx="1.7" fill="#ffe97a"/><path d="M12 6C8 0 1 2 5 6q2 2 7 0 5 2 7 0c4-4-3-6-7 0Z" fill="#ff4b57"/><circle cx="12" cy="5" r="2" fill="#f44b52"/></g><path d="m8 12 1-2" stroke="#fff" stroke-width="1.7"/>',
    gift:'<g stroke="#492a45" stroke-width="1.4"><rect x="3" y="9" width="18" height="13" rx="2" fill="#10bc9d"/><rect x="1.5" y="6.5" width="21" height="5" rx="1.6" fill="#4ae6c2"/><path d="M10 7v15h4V7m-2 0C9-1 2 1 5 5L9 7h6l4-2c3-4-5-6-7 2Z" fill="#ffc93d"/></g>',
    wind:'<path d="M3 8h10a3 3 0 1 0-3-3M2 12h17a2.5 2.5 0 1 0-2.5-2.5M5 16h9a2.5 2.5 0 1 1-2.5 2.5"/>',
    home:'<path d="M2 11 12 3l10 8m-17-2v12h5v-6h4v6h5V9"/>',
    sound:'<path fill="currentColor" d="M3 9h4l5-5v16l-5-5H3Z"/><path d="M16 8q4 4 0 8m3-11q7 7 0 14"/>',
    mute:'<path fill="currentColor" d="M3 9h4l5-5v16l-5-5H3Z"/><path d="m17 9 5 6m-5 0 5-6"/>',
    save:'<path d="M4 15v5h16v-5m-8-12v12l-5-5m5 5 5-5"/>'
  };
  if(!paths[which])throw new Error('Unknown picture '+which);
  return `<svg class="icon i-${which}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${paths[which]}</svg>`;
}
