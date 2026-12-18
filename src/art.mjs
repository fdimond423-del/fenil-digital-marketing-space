const paths={
 target:'M21 12a9 9 0 1 1-9-9 M17 12a5 5 0 1 1-5-5 M12 12l6-6 M17 7V4l4-3v3h3L20 7Z',
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 layout:'M3 3h18v18H3Z M3 8h18 M10 8v13 M13 12h5 M13 16h3',
 flow:'M3 3h7v6H3Z M14 15h7v6h-7Z M13 6h2a3 3 0 0 1 3 3v3 M6 12v3a3 3 0 0 0 3 3h2',
 calendar:'M4 5h16q1 0 1 1v14q0 1-1 1H4q-1 0-1-1V6q0-1 1-1Z M7 3v4 M17 3v4 M3 10h18 M8 15l3 3 5-5',
 search:'M17 10A7.3 7.3 0 1 1 2.4 10 7.3 7.3 0 1 1 17 10Z M15 15l7 7 M6 10q.5-3 3.5-3.5',
 ad:'M2 10v5h5l11 4V4L7 9H3q-1 0-1 1 M7 9v6l2 6H6l-2-6 M21 9q3 2 0 5',
 chart:'M3 3v18h18 M7 17v-3m6 3V9m6 8V5 M6 9l6-5',
 film:'M3 3h18v18H3Z M10 9l5 3-5 3Z M6 3v18 M18 3v18 M3 8h3m-3 8h3m12 0h3m-3-8h3',
 form:'M5 2h10l4 4v16H5Z M14 2v5h5 M8 10h7 M8 14h8 M8 18h5',
 web:'M2 4h20v16H2Z M2 8h20 M5 6h.1 M8 6h.1 M9 12l-2 2 2 2 M15 12l2 2-2 2',
 social:'M5 4h14q3 0 3 3v8q0 3-3 3h-9l-6 4 1-4q-3 0-3-3V7q0-3 3-3Z M7 11h.2 M12 11h.2 M17 11h.2',
 building:'M2 22h20M4 22V6l10-4v20 M14 9h6v13 M8 9h2m-2 4h2m-2 4h2 M17 13h.2M17 17h.2',
 mail:'M2 5h20v14H2Z M2 6l10 7 10-7 M2 19l7-8 M22 19l-7-8',
 pen:'M3 21l4-13 10-3 2 2-3 10Z M3 21l7-7 M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z M16 4l2-2 4 4-2 2Z',
 layers:'M2 7l10-5 10 5-10 5Z M2 12l10 5 10-5 M2 17l10 5 10-5',
 folder:'M2 6q0-2 2-2h6l2 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2Z M2 10h20',
 sound:'M2 11v3m4-7v10m4-14v18m4-13v8m4-11v14m4-9v4',
 phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2Z M10 5h4 M11 19h2',
 code:'M7 6l-6 6 6 6M17 6l6 6-6 6M14 3l-4 18',
 cart:'M1 3h3l3 13h12l3-10H5M10 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0 M19 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
 shield:'M12 2l9 4v5q0 7-9 11-9-4-9-11V6Z M8 12l3 3 5-6',
 cloud:'M6 18a5 5 0 0 1-1-10 7 7 0 0 1 13 1 4.5 4.5 0 0 1 0 9h-2 M12 21V11m-3 3 3-3 3 3',
 orbit:'M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0Z M5 12C-6 26 15 15 21 7Q25 1 15 6 M10 12h4',
 globe:'M22 12A10 10 0 1 1 2 12 10 10 0 1 1 22 12Z M12 2Q3 12 12 22Q21 12 12 2 M2 12h20 M4 6Q12 10 20 6 M4 18Q12 14 20 18',
 down:'M5 9l7 7 7-7',close:'M5 5l14 14 M19 5 5 19',plus:'M4 12h16 M12 4v16',
 play:'M6 4L20 12 6 20Z',pause:'M6 5h4v14H6Z M14 5h4v14h-4Z',
 grid:'M3 3h7v7H3Z M14 3h7v7h-7Z M3 14h7v7H3Z M14 14h7v7h-7Z',
 menu:'M2 8h20 M2 16h20',call:'M5 3h4l2 5-3 2a15 15 0 0 0 6 6l2-3 5 2v4q0 3-4 2A19 19 0 0 1 3 7Q2 3 5 3Z',
 whatsapp:'M2.6 21.4 4 16.5a9.4 9.4 0 1 1 3.5 3.6Z M8 7.5l1-.1 1.4 3-1 1a8 8 0 0 0 3.5 3.4l1.2-1.3 2.8 1.3-.2 1.6c-2 3-10.8-3.6-9.4-7.7Z'
}
export function icon(type){if(!paths[type])throw Error(type);return '<svg class="ico '+type+'" viewBox="0 0 24 24" aria-hidden="true" fill="'+(['play','pause'].includes(type)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="'+paths[type]+'"/></svg>'}
export const logo=`<svg class="fdm" viewBox="164 398 974 305" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Fenil Digital Marketing">
<g fill="#fff">
<path class="lf" d="M173 688l50-193q1-4 5-4h207q5 0 2 4l-34 37q-3 4-9 4H264l-37 153q-1 4-5 4h-45q-5 0-4-5Z"/>
<path class="ld" fill-rule="evenodd" d="M409 688l46-193q1-4 5-4h111c66 0 104 41 95 104-9 60-57 98-126 98H413q-5 0-4-5Z M470 647h73c38 0 63-21 70-56 6-36-11-55-51-55h-64Z"/>
<path class="lm" d="M661 688l39-193q1-4 5-4h40q5 0 7 4l68 109 110-110q3-3 8-3h44q5 0 2 4L807 679 738 565l-26 124q-1 4-5 4h-42q-5 0-4-5Z"/></g>
<g fill="#ff8700"><path class="lf" d="M256 614l11-40q1-4 6-4h129q6 0 2 5l-32 35q-7 8-18 8h-94q-5 0-4-4Z"/>
<path class="swoosh" d="M751 473C900 388 1112 370 1128 473C1147 570 964 676 904 693h-5q-7 0-5-8l21-102 73-80-30 155C1054 578 1096 518 1080 477C1056 411 918 410 751 473Z M921 693l33-18-4 18Z"/></g></svg>`
export function dial(type,caption,seed=0){
 return `<div class="dial" aria-hidden="true"><svg viewBox="-200 -200 400 400" class="tracks" fill="none" stroke="currentColor">
 <circle r="176" opacity=".48" stroke-width="1" stroke-dasharray="1 7.64"/>
 <g class="turn"><circle r="169" stroke="#ff7819" stroke-dasharray="91 440" stroke-width="1.8"/><circle r="3.8" fill="#fff" cy="-169"/></g>
 <circle r="145" opacity=".28" stroke-width=".7"/>
 <g transform="rotate(${seed*42-25})"><ellipse rx="196" ry="108" stroke-width=".9" opacity=".42"/>
 <g class="sat"><circle r="5" fill="#ff780a" stroke="none"><animateMotion dur="9s" repeatCount="indefinite" path="M196 0a196 108 0 1 1-392 0a196 108 0 1 1 392 0Z"/></circle></g></g>
 <circle r="94" stroke-width=".9" stroke-dasharray="2 4" stroke-opacity=".45" fill="#070707" fill-opacity=".68"/>
 <path d="M-160 0h40m240 0h40M0-160v40m0 240v40" opacity=".7"/>
 </svg>${icon(type)}<span>${caption}</span></div>`
}
export const bars='<i class="slashes" aria-hidden="true"></i>'
