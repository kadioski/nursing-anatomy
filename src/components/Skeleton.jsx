import { bones } from '../data/bones';

// Shared, original anterior-view SVG. Paired bones share one learning entry.
// This is a simplified teaching illustration, not a diagnostic image.
export default function Skeleton({ selected, onSelect, decorative = false }) {
  const labels = [
    { id: 'cranium', text: 'Cranium', x: 249, y: 31, width: 81, boneX: 216, boneY: 31 },
    { id: 'clavicle', text: 'Clavicle', x: 7, y: 117, width: 76, boneX: 133, boneY: 129 },
    { id: 'ribs', text: 'Ribs', x: 9, y: 204, width: 50, boneX: 119, boneY: 204 },
    { id: 'humerus', text: 'Humerus', x: 280, y: 226, width: 77, boneX: 273, boneY: 226 },
    { id: 'ulna', text: 'Ulna', x: 3, y: 326, width: 51, boneX: 73, boneY: 326 },
    { id: 'pelvis', text: 'Pelvis', x: 275, y: 315, width: 66, boneX: 239, boneY: 315 },
    { id: 'femur', text: 'Femur', x: 22, y: 431, width: 68, boneX: 140, boneY: 431 },
    { id: 'tibia', text: 'Tibia', x: 268, y: 579, width: 57, boneX: 210, boneY: 579 },
  ];

  function part(id, children) {
    const name = bones.find((bone) => bone.id === id)?.name;
    return <g key={id} className={`bone ${selected === id ? 'selected' : ''}`} {...(!decorative && { role: 'button', tabIndex: 0, 'aria-label': `Learn about the ${name}`, 'aria-pressed': selected === id, onClick: () => onSelect?.(id), onKeyDown: (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onSelect?.(id); } } })}><title>{name}</title>{children}</g>;
  }

  return (
    <svg className={`skeleton-svg ${decorative ? 'is-decorative' : ''}`} viewBox="0 0 360 700" fill="none" xmlns="http://www.w3.org/2000/svg" role={decorative ? 'img' : 'group'} aria-label="Simplified anterior skeleton. Choose a bone to explore it.">
      <defs><linearGradient id={decorative ? 'bone-home' : 'bone-explorer'} x1="100" y1="0" x2="240" y2="500" gradientUnits="userSpaceOnUse"><stop stopColor="#fffef9" /><stop offset="1" stopColor="#e3ded1" /></linearGradient></defs>
      <g className="skeleton-parts" style={{ '--bone-fill': `url(#${decorative ? 'bone-home' : 'bone-explorer'})` }} strokeLinejoin="round" strokeLinecap="round">
        {part('cranium', <><path d="M151 64c-7-7-7-16-6-26 1-23 15-33 35-33s34 10 35 33c1 10 1 19-6 26l-8 9-21 4-21-4z" /><path d="M151 44c4-7 15-8 20-1l-2 13-13 1zm58 0c-4-7-15-8-20-1l2 13 13 1zm-29 9-5 10h10z" className="bone-shadow" /><path d="M162 66h36v12h-36zm7 0v12m7-12v12m7-12v12m7-12v12" /></>)}
        {part('mandible', <path d="m151 61 5 21c5 10 13 15 24 15s19-5 24-15l5-21-8 5-6 15h-30l-6-15z" />)}
        {part('vertebral-column', <>{Array.from({ length: 18 }, (_, i) => <path key={i} d={`M173 ${99 + i * 12}q7-4 14 0l2 8q-9 4-18 0z`} />)}</>)}
        {part('scapula', <><path d="m124 133-23 8 5 50 18 18 13-47z" /><path d="m236 133 23 8-5 50-18 18-13-47z" /></>)}
        {part('ribs', <>{[0, 1, 2, 3, 4, 5, 6].map((i) => <g key={i}><path d={`M173 ${145 + i * 14}C${140 - i} ${131 + i * 12} ${110 - i * 2} ${140 + i * 13} ${115 + i * 3} ${151 + i * 14}S153 ${171 + i * 12} 175 ${155 + i * 14}l-1 6c-29 12-58 9-64-5-8-18 23-33 63-18z`} /><path d={`M187 ${145 + i * 14}C${220 + i} ${131 + i * 12} ${250 + i * 2} ${140 + i * 13} ${245 - i * 3} ${151 + i * 14}S207 ${171 + i * 12} 185 ${155 + i * 14}l1 6c29 12 58 9 64-5 8-18-23-33-63-18z`} /></g>)}</>)}
        {part('sternum', <path d="m174 137-5 11 5 13-1 49 7 16 7-16-1-49 5-13-5-11z" />)}
        {part('clavicle', <><path d="M174 127c-14 7-25-8-36-5l-26 10 3 8 26-10c8-2 22 13 34 5z" /><path d="M186 127c14 7 25-8 36-5l26 10-3 8-26-10c-8-2-22 13-34 5z" /></>)}
        {part('humerus', <><path d="M107 137c-10 0-15 10-12 19l-17 91-5 11 8 8 10-4 2-13 19-93c8-7 4-19-5-19z" /><path d="M253 137c10 0 15 10 12 19l17 91 5 11-8 8-10-4-2-13-19-93c-8-7-4-19 5-19z" /></>)}
        {part('radius', <><path d="m75 271-7 6-14 81-6 13 9 6 6-8 17-86z" /><path d="m285 271 7 6 14 81 6 13-9 6-6-8-17-86z" /></>)}
        {part('ulna', <><path d="m87 266 6 7-12 32-14 64-7-2 14-70 5-22-4-8z" /><path d="m273 266-6 7 12 32 14 64 7-2-14-70-5-22 4-8z" /></>)}
        {part('carpals', <>{[0, 1, 2, 3, 4, 5].map((i) => <g key={i}><rect x={45 + (i % 3) * 7} y={378 + Math.floor(i / 3) * 7} width="6" height="6" rx="2" /><rect x={295 + (i % 3) * 7} y={378 + Math.floor(i / 3) * 7} width="6" height="6" rx="2" /></g>)}</>)}
        {part('metacarpals', <>{[0, 1, 2, 3, 4].map((i) => <g key={i}><path d={`m${47 + i * 4} 394-5 25-5-1 4-26z`} /><path d={`m${313 - i * 4} 394 5 25 5-1-4-26z`} /></g>)}</>)}
        {part('phalanges-hand', <>{[0, 1, 2, 3, 4].map((i) => <g key={i}><path d={`m${37 + i * 5} ${420 - i * 2}-4 ${19 - Math.abs(i - 2) * 3} 4 2 5-${19 - Math.abs(i - 2) * 3}zm-1 7 4 1`} /><path d={`m${323 - i * 5} ${420 - i * 2} 4 ${19 - Math.abs(i - 2) * 3}-4 2-5-${19 - Math.abs(i - 2) * 3}zm1 7-4 1`} /></g>)}</>)}
        {part('pelvis', <><path d="M170 304c-16 3-21-21-39-14-12 4-17 20-11 36l18 31 24 10 14-17-3-16-21 9-12-20 15 3 15-10z" /><path d="M190 304c16 3 21-21 39-14 12 4 17 20 11 36l-18 31-24 10-14-17 3-16 21 9 12-20-15 3-15-10z" /><path d="m164 355 16 5 16-5-7 12h-18z" /></>)}
        {part('sacrum', <><path d="m169 309 11 38 11-38-5-10h-12z" /><path d="m175 313 10 0m-8 8h6m-4 8h2" /></>)}
        {part('femur', <><path d="M151 348c7-7 17-4 19 3 3 8-4 15-12 13l-12 16 14 111 5 10-7 10-11-2-7-9 3-13-14-110-6-13 8-11 13 7z" /><path d="M209 348c-7-7-17-4-19 3-3 8 4 15 12 13l12 16-14 111-5 10 7 10 11-2 7-9-3-13 14-110 6-13-8-11-13 7z" /></>)}
        {part('patella', <><path d="M145 504q9-7 16 0l-2 14-6 5-7-7z" /><path d="M215 504q-9-7-16 0l2 14 6 5 7-7z" /></>)}
        {part('tibia', <><path d="m147 526 14-2 3 10-4 104 4 9-9 8-9-5 4-14-4-101z" /><path d="m213 526-14-2-3 10 4 104-4 9 9 8 9-5-4-14 4-101z" /></>)}
        {part('fibula', <><path d="m137 527 6 3-1 108 3 12-7 4-3-11 3-103-4-7z" /><path d="m223 527-6 3 1 108-3 12 7 4 3-11-3-103 4-7z" /></>)}
        {part('tarsals', <><path d="m138 657 20-1 4 11-12 7-20-3z" /><path d="m222 657-20-1-4 11 12 7 20-3z" /><path d="m140 662 12 6m-8-11 1 13m71-8-8 6m8-11-1 13" /></>)}
        {part('metatarsals', <>{[0, 1, 2, 3, 4].map((i) => <g key={i}><path d={`m${132 + i * 5} 673-7 11 4 2 8-12z`} /><path d={`m${228 - i * 5} 673 7 11-4 2-8-12z`} /></g>)}</>)}
        {part('phalanges-foot', <>{[0, 1, 2, 3, 4].map((i) => <g key={i}><rect x={120 + i * 6} y={686 + i * 0.4} width="5" height="7" rx="2" /><rect x={235 - i * 6} y={686 + i * 0.4} width="5" height="7" rx="2" /></g>)}</>)}
      </g>
      {!decorative && <g className="diagram-labels">{labels.map((label) => <g key={label.id} role="button" tabIndex={0} aria-label={`Select ${label.text}`} aria-pressed={selected === label.id} className={`diagram-label ${selected === label.id ? 'active' : ''}`} onClick={() => onSelect?.(label.id)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onSelect?.(label.id); } }}><path d={`M${label.boneX} ${label.boneY}L${label.x < 180 ? label.x + label.width : label.x} ${label.y}`} /><circle cx={label.boneX} cy={label.boneY} r="2.5" /><rect x={label.x} y={label.y - 11} width={label.width} height="23" rx="5" /><text x={label.x + label.width / 2} y={label.y + 4} textAnchor="middle">{label.text}</text></g>)}</g>}
    </svg>
  );
}
