export type TopicIconName = 'code' | 'brain' | 'cpu' | 'rocket' | 'globe' | 'leaf' | 'music' | 'camera' | 'coins' | 'mic' | 'atom' | 'palette';
export interface TopicCard { label: string; prompt: string; icon: TopicIconName; tone: 'forest' | 'lime' | 'coral' | 'amber' | 'sage' }

/** The five headline prompts shown as big cards on the create screen. */
export const FEATURED: TopicCard[] = [
  { label: 'Learn Python from zero', prompt: 'Learn Python from zero.', icon: 'code', tone: 'forest' },
  { label: 'Explore the human brain', prompt: 'Explore the human brain.', icon: 'brain', tone: 'coral' },
  { label: 'Understand artificial intelligence', prompt: 'Understand artificial intelligence.', icon: 'cpu', tone: 'lime' },
  { label: 'Discover the secrets of space', prompt: 'Discover the secrets of space.', icon: 'rocket', tone: 'amber' },
  { label: 'Learn how the Internet works', prompt: 'Learn how the Internet works.', icon: 'globe', tone: 'sage' },
];

export const CATEGORIES: { name: string; topics: TopicCard[] }[] = [
  { name: 'Technology', topics: [
    { label: 'Python', prompt: 'Learn Python from zero.', icon: 'code', tone: 'forest' },
    { label: 'Artificial intelligence', prompt: 'Understand artificial intelligence.', icon: 'cpu', tone: 'lime' },
    { label: 'How the Internet works', prompt: 'Learn how the Internet works.', icon: 'globe', tone: 'sage' },
    { label: 'Web design', prompt: 'Teach me web design basics.', icon: 'palette', tone: 'coral' } ] },
  { name: 'Science', topics: [
    { label: 'Space', prompt: 'Discover the secrets of space.', icon: 'rocket', tone: 'amber' },
    { label: 'The human brain', prompt: 'Explore the human brain.', icon: 'brain', tone: 'coral' },
    { label: 'Climate science', prompt: 'Teach me climate science.', icon: 'leaf', tone: 'lime' },
    { label: 'Quantum physics', prompt: 'Teach me quantum physics basics.', icon: 'atom', tone: 'forest' } ] },
  { name: 'Creative', topics: [
    { label: 'Music theory', prompt: 'Teach me music theory.', icon: 'music', tone: 'amber' },
    { label: 'Photography', prompt: 'Teach me photography for beginners.', icon: 'camera', tone: 'forest' },
    { label: 'Visual design', prompt: 'Teach me visual design.', icon: 'palette', tone: 'coral' } ] },
  { name: 'Life skills', topics: [
    { label: 'Personal finance', prompt: 'Teach me personal finance basics.', icon: 'coins', tone: 'lime' },
    { label: 'Public speaking', prompt: 'Teach me public speaking.', icon: 'mic', tone: 'coral' },
    { label: 'Nutrition', prompt: 'Teach me nutrition and cooking.', icon: 'leaf', tone: 'sage' } ] },
];

/** Shown on the dashboard as "Recommended discoveries". */
export const DISCOVERIES: TopicCard[] = [
  FEATURED[3], FEATURED[1], FEATURED[2], CATEGORIES[3].topics[0], CATEGORIES[2].topics[0], CATEGORIES[1].topics[2],
];
