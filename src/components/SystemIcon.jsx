import { Activity, Bone, Brain, Heart, PersonStanding } from 'lucide-react';

export default function SystemIcon({ system, size = 26, ...props }) {
  const icons = { skeletal: Bone, muscular: PersonStanding, cardiovascular: Heart, nervous: Brain };
  const Icon = icons[system];
  if (Icon) return <Icon size={size} strokeWidth={1.7} {...props} />;
  if (system === 'respiratory') return <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 4v11l-4 4m8-15v11l4 4M12 10C8 9 3 17 3 23s6 5 9 3c2-1 2-5 2-7M20 10c4-1 9 7 9 13s-6 5-9 3c-2-1-2-5-2-7M14 8h4" /></svg>;
  if (system === 'digestive') return <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 3v8c0 3 3 5 5 3 4-5 9 0 8 5-1 6-8 8-13 5l-3-3M11 3v9c0 4-5 5-7 9-2 5 2 8 6 8h12M9 24c-3 0-3-5 1-5h4" /></svg>;
  return <Activity size={size} {...props} />;
}
