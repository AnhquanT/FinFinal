// Stable letter IDs keep all existing backups and progress compatible.
// The visible profile identity is now an illustrated animal, not a letter.
const eyes='<circle cx="18" cy="23" r="1.4" fill="currentColor" stroke="none"/><circle cx="30" cy="23" r="1.4" fill="currentColor" stroke="none"/>';
const face='<path d="M12 17Q24 9 36 17L38 28Q36 39 24 40Q12 39 10 28Z"/>';
const smile='<path d="M21 30q3 4 6 0"/>';
const animals=[
 ['Monkey','<circle cx="7.5" cy="24" r="6"/><circle cx="40.5" cy="24" r="6"/><path d="M24 7c-10 0-17 8-17 18s7 16 17 16 17-6 17-16S34 7 24 7Z"/><path d="M24 18c-7-8-14 0-14 7s6 12 14 12 14-5 14-12-7-15-14-7Z"/>'+eyes+smile],
 ['Cat','<path d="M10 20 8 7 21 15h6L40 7l-2 13q5 8 0 15-6 8-14 8t-14-8q-5-7 0-15Z"/>'+eyes+'<path d="m22 28 2 2 2-2M24 30v3m-4 1 4-1 4 1M4 28l9 1M5 35l8-3m31-4-9 1m8 6-8-3"/>'],
 ['Dog','<path d="M12 16Q4 12 4 27q0 8 7 7l4-10M36 16q8-4 8 11 0 8-7 7l-4-10"/>'+face+eyes+'<path d="M19 31q5-4 10 0v4q-5 5-10 0Zm3-1h4"/>'],
 ['Snake','<path d="M11 40c-12-3-8-14 2-14h18c8 0 8-8 0-8H20c-8 0-8-10 0-10h11"/><path d="M30 5q13 0 13 8t-13 7l-4-7Z"/><circle cx="37" cy="11" r="1.3" fill="currentColor" stroke="none"/><path d="M43 14h4m-2 0 2-2m-2 2 2 2"/>'],
 ['Pig','<path d="m12 18-4-9 11 5m17 4 4-9-11 5"/>'+face+eyes+'<ellipse cx="24" cy="31" rx="8" ry="6"/><path d="M21 30v2m6-2v2"/>'],
 ['Rat','<circle cx="11" cy="14" r="7"/><circle cx="37" cy="14" r="7"/><path d="M24 13c-9 0-15 7-15 15 0 7 10 14 15 14s15-7 15-14c0-8-6-15-15-15Z"/>'+eyes+'<path d="m21 32 3 2 3-2m-3 2v3M5 29l9 2m-8 4 9-2m28-4-9 2m8 4-9-2"/>'],
 ['Bat','<path d="m24 17-6-9v12C13 14 6 12 2 14l4 15q4-4 9 1 0-6 5-3v7q4 7 8 0v-7q5-3 5 3 5-5 9-1l4-15c-4-2-11 0-16 6V8l-6 9Z"/><circle cx="21" cy="24" r="1" fill="currentColor"/><circle cx="27" cy="24" r="1" fill="currentColor"/>'],
 ['Fox','<path d="M10 22 5 5l16 11h6L43 5l-5 17q4 9-14 21Q6 31 10 22Z"/><path d="m10 24 14 14 14-14"/><path d="m15 23 5 2m13-2-5 2m-6 11h4"/>'],
 ['Rabbit','<path d="M14 21Q5 1 14 3q7 1 9 17m11 1q9-20 0-18-7 1-9 17"/><path d="M24 18q16 0 16 13t-16 12Q8 43 8 31t16-13Z"/>'+eyes+'<path d="m22 30 2 2 2-2m-2 2v3m-3 1h6"/>'],
 ['Bear','<circle cx="11" cy="12" r="7"/><circle cx="37" cy="12" r="7"/>'+face+eyes+'<ellipse cx="24" cy="31" rx="8" ry="6"/><path d="m21 28 3 2 3-2m-3 2v3"/>'],
 ['Panda','<circle cx="10" cy="12" r="7" fill="currentColor"/><circle cx="38" cy="12" r="7" fill="currentColor"/>'+face+'<ellipse cx="17" cy="24" rx="4.5" ry="5.5" transform="rotate(24 17 24)" fill="currentColor"/><ellipse cx="31" cy="24" rx="4.5" ry="5.5" transform="rotate(-24 31 24)" fill="currentColor"/><path d="m21 31 3 2 3-2m-3 2v3"/>'],
 ['Owl','<path d="M9 9l9 6h12l9-6v18q0 15-15 16T9 27Z"/><circle cx="17" cy="23" r="7"/><circle cx="31" cy="23" r="7"/><circle cx="17" cy="23" r="2" fill="currentColor"/><circle cx="31" cy="23" r="2" fill="currentColor"/><path d="m24 27-3 4 3 4 3-4Z"/>'],
 ['Frog','<path d="M11 20a8 8 0 1 1 14-8 8 8 0 1 1 13 8q7 6 1 14-5 6-15 6t-15-6q-6-8 2-14Z"/><circle cx="16" cy="15" r="2" fill="currentColor"/><circle cx="32" cy="15" r="2" fill="currentColor"/><path d="M12 28q12 11 24 0"/>'],
 ['Tiger','<path d="M12 17 8 8l11 6h10l11-6-4 9q7 9 2 18-5 7-14 7t-14-7q-5-9 2-18Z"/>'+eyes+'<path d="m21 29 3 2 3-2m-3 2v3m-4 2 4-2 4 2M14 18l5 2m-8 5 5 2m-5 5 5-1m18-13-5 2m8 5-5 2m5 5-5-1M24 14v5"/>'],
 ['Lion','<path d="M24 4q5 5 10 2l4 6 6 2-1 8 4 5-5 7-1 7-9 2-8 3-8-3-9-2-1-7-5-7 4-5-1-8 6-2 4-6q5 3 10-2Z"/>'+face+eyes+'<path d="m21 29 3 2 3-2m-3 2v3m-4 0 4 2 4-2"/>'],
 ['Koala','<circle cx="8" cy="18" r="7"/><circle cx="40" cy="18" r="7"/>'+face+eyes+'<ellipse cx="24" cy="28" rx="4" ry="7" fill="currentColor"/>'+smile],
 ['Deer','<path d="M15 17 9 9V3m0 6-6-3m12 11V6m18 11 6-8V3m0 6 6-3M33 17V6M17 19 5 15q1 10 9 9m17-5 12-4q-1 10-9 9"/><path d="M24 17q12 0 10 13l-6 10q-4 5-8 0l-6-10q-2-13 10-13Z"/>'+eyes+'<path d="m21 36 3 2 3-2"/>'],
 ['Penguin','<path d="M24 4q10 0 12 13l5 16q-5-3-8 3-2 7-9 7t-9-7q-3-6-8-3l5-16Q14 4 24 4Z"/><path d="M24 19q-11-6-11 8t11 15q11-1 11-15t-11-8Z"/><circle cx="20" cy="15" r="1.5" fill="currentColor"/><circle cx="28" cy="15" r="1.5" fill="currentColor"/><path d="m21 19 3 5 3-5Zm-6 24-4 2m22-2 4 2"/>'],
 ['Elephant','<path d="M11 14Q2 8 3 24q0 13 12 10m22-20q9-6 8 10 0 13-12 10M24 7q13 0 13 15 0 8-7 13v6q0 6-7 5-6-2-5-8l1-5q-8-6-8-13Q11 7 24 7Z"/><circle cx="18" cy="21" r="1.4" fill="currentColor"/><circle cx="30" cy="21" r="1.4" fill="currentColor"/><path d="M21 30q5 2 7 0"/>'],
 ['Giraffe','<path d="M17 12V5m14 7V5"/><circle cx="17" cy="4" r="2"/><circle cx="31" cy="4" r="2"/><path d="M14 18 4 13q0 12 9 11m21-6 10-5q0 12-9 11M24 10q11 0 11 13l-3 10v11H16V33l-3-10q0-13 11-13Z"/>'+eyes+'<ellipse cx="24" cy="30" rx="6" ry="4"/><path d="M19 38h3m5 4h3"/>'],
 ['Turtle','<path d="M8 27q0-17 16-17t16 17q0 11-16 11T8 27Zm0 0H4l-2 6 9 1m27 0 8-1-2-6h-4M17 38l-4 6 9-3m9-3 4 6-9-3"/><path d="M19 11V6q5-7 10 0v5M24 18l-7 7 3 8h8l3-8-7-7Zm-7 7H8m23 0h9m-16-7v-8"/>'],
 ['Whale','<path d="M4 29q4-16 22-16 14 0 15 12l6-5q0 13-11 14-5 7-14 7T4 29Z"/><path d="M4 29q8 7 17 6m4-22q-6-13-12-5m12 5q6-13 12-5"/><circle cx="12" cy="25" r="1.5" fill="currentColor"/>'],
 ['Shark','<path d="M5 27q5-11 18-12l5-10 6 12q6 2 9 8l4-7-1 20-5-7q-8 6-18 5L14 42l2-8Q7 33 5 27Z"/><circle cx="15" cy="23" r="1.5" fill="currentColor"/><path d="m8 29 8 1 4-4m7-5v7m4-8v7"/>'],
 ['Octopus','<path d="M24 5q15 0 15 16 0 7-5 12 1 8 6 4 5-4 6 0-4 12-12 4l-5-6q0 12-5 11-5 1-5-11l-5 6Q6 49 2 37q1-4 6 0 5 4 6-4-5-5-5-12Q9 5 24 5Z"/>'+eyes+smile],
 ['Bird','<path d="M11 27q-5-15 7-20 12-5 18 7l9 4-9 5q-2 17-19 17H6l6-8Z"/><circle cx="29" cy="16" r="1.5" fill="currentColor"/><path d="M16 24q2-7 10-3-1 13-12 11m4 8-2 5m10-5 2 5"/>'],
 ['Raccoon','<path d="M10 18 8 6l13 8h6L40 6l-2 12q8 11-2 20l-12 5-12-5q-10-9-2-20Z"/><path d="M12 22q7-5 12 3 5-8 12-3l1 7q-7 7-13 1-6 6-13-1Z" fill="currentColor"/><path d="m21 34 3 2 3-2m-3 2v3"/><path d="M17 26h2m10 0h2" stroke="var(--card, #fff)"/>']
];
export const ANIMALS=animals.map(([name,art],i)=>({id:String.fromCharCode(65+i),name,art}));
export function animalName(letter){return ANIMALS.find(a=>a.id===letter)?.name||'Profile';}
export function animalGlyph(letter){
 const a=ANIMALS.find(a=>a.id===letter);
 return '<svg class="animal-glyph" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(a?.art||'<circle cx="24" cy="24" r="17"/>')+'</svg>';
}
export function animalAvatar(letter){return '<span class="profile-avatar animal-avatar" aria-hidden="true">'+animalGlyph(letter)+'</span>';}
