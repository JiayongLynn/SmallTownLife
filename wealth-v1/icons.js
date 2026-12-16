const strokes={
 work:'M3 7h18v13H3z M8 7V4h8v3M3 11q9 4 18 0M12 12v3',
 learn:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 social:'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 21v-2q1-5 8-5t8 5v2M17 5q5 3 0 6m2 3q4 1 3 6',
 rest:'M21 14A9.5 9.5 0 0 1 10 3a9.5 9.5 0 1 0 11 11ZM18 3v5m-2.5-2.5h5',
 stock:'M3 3v18h18M6 15l5-6 4 3 6-8m-5 0h5v5',
 chart:'M4 20v-7m8 7V8m8 12V3',shop:'M4 13v8h16v-8M2 9l2-6h16l2 6a3 3 0 0 1-5 3q-3 3-5 0-3 3-5 0-5 2-5-3zM9 21v-6h6v6',
 house:'M2 11 12 3l10 8m-17-2v12h14V9m-9 12v-7h4v7',heart:'M12 21C-7 8 7-2 12 7 17-2 31 8 12 21Z',
 mood:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 10v.4m8-.4v.4m-8 4q4 5 8 0',
 skill:'m12 2 9 6-9 6-9-6zM3 13l9 6 9-6M3 17l9 6 9-6',
 wallet:'M21 9V7H5q-4 0-1-3l13-2v5M3 6v13q0 2 2 2h16v-5m0-5h-5a2.5 2.5 0 0 0 0 5h6v-5z',
 calendar:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 14h1m3 0h1m3 0h1M8 17h1m3 0h1',
 sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q6 7 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3zM16 10l6 6m0-6-6 6',
 settings:'M9 3l.6-1h4.8l.6 2 2.5 1.5 2-.5 2 4-1.5 1.5v3l1.5 1.5-2 4-2-.5L15 20l-.6 2H9.6L9 20l-2.5-1.5-2 .5-2-4L4 13.5v-3L2.5 9l2-4 2 .5L9 4zM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 save:'M3 3h14l4 4v14H3zM7 3v6h9V3M7 21v-8h10v8',
 pin:'M20 10q0 5-8 12-8-7-8-12a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 book:'M6 3h14v18H6q-3-1-1-4V5q0-2 1-2zM5 17h15M9 3v14m3-10h5',
 bolt:'M14 2 4 14h7l-1 8 10-12h-7z',
 next:'M3 12h18m-7-7 7 7-7 7',fast:'m5 6 6 6-6 6m9-12 6 6-6 6',
 phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2zm4 17h2',
 story:'M12 22v-8q0-5 7-6V3m-3 3 3-3 3 3M12 14q0-5-7-6V3M2 6l3-3 3 3',
 logo:'M1 21h22M3 18V9l5-3v12m2 0V4l5-2v16m2 0v-8l4 2v6',
 star:'M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4Z',
 cat:'M3 13V3l6 4h6l6-4v10c0 11-18 11-18 0m5-1v1m8-1v1m-5 2h2',
 sprout:'M12 21V9Q11 4 3 4q0 9 9 9 0-8 9-8 0 8-9 9'
};
strokes.family=strokes.heart;
function icon(name,cls=''){
 return '<span class="ico '+cls+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(strokes[name]||strokes.star)+'"/></svg></span>'
}
