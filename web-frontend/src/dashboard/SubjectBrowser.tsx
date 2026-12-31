import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const subjects = [
  ['Mathematics','Algebra, geometry, statistics','Can a longer bridge use less material?'],
  ['Natural sciences','Biology, chemistry, astronomy','Why do planets stay in orbit?'],
  ['Computer science','Programming, AI, data','Why does this Python loop never finish?'],
  ['Engineering and technology','Robotics, circuits, design','Which switch turns off just one lamp?'],
  ['English and literature','Reading, writing, rhetoric','Who is telling the truth in this scene?'],
  ['Languages','French, Spanish, linguistics','How would you ask for directions politely in French?'],
  ['History and geography','Civilizations, maps, migration','Why did this port grow here?'],
  ['Social sciences','Psychology, civics, sociology','Why do two witnesses disagree?'],
  ['Economics and business','Markets, finance, enterprise','What changes when a delivery is late?'],
  ['Arts and creativity','Design, drawing, music theory','How does an artist suggest depth?'],
  ['Health and life skills','Communication, planning, wellbeing','How would you plan a week with three deadlines?'],
  ['Philosophy and interdisciplinary studies','Ethics, logic, connections','When is sharing equally unfair?'],
];

export function SubjectBrowser() {
  const [query, search] = useState('');
  const matches = subjects.filter(row=>row.join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  return <details className="wf-browse wf-section">
    <summary>Browse subjects</summary>
    <p className="wf-muted">Pick a question to edit in Create. Some topics only have an outline.</p>
    <input type="search" aria-label="Search subjects" className="wf-input my-3" placeholder="Search subjects or questions" value={query} onChange={e=>search(e.target.value)}/>
    <ul>{matches.map(([subject,topics,question])=><li key={subject}>
      <Link to="/create" state={{bytePrompt:question}}>
        <span><strong>{subject}</strong><small>{topics}</small></span>
        <span>{question}</span><ArrowRight size={17} aria-hidden/>
      </Link>
    </li>)}</ul>
    {!matches.length && <p role="status">No matching subject. Try another term or use your own.</p>}
    <Link className="wf-link min-h-11" to="/create" state={{bytePrompt:query.trim()}}>Start with your own subject</Link>
  </details>;
}
