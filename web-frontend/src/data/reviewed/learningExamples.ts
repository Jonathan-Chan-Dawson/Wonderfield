export type Case = [question: string, correct: string, distractor: string, reason: string];

// Prepared miniatures. Names and excerpts are fictional so a source exercise
// never attributes invented testimony to a real person or archive.
export const examples: Record<string, Case[]> = {
  Mathematics: [
    ['2x + 4 = 10 → 2x = 6 → x = 4. Which step fails?', 'Dividing by 2', 'Subtracting 4', 'Six divided by two is three. Substituting three gives ten.'],
    ['3x − 2 = 7 → 3x = 5 → x = 5/3. Which step first fails?', 'Removing −2', 'Dividing by 3', 'Add two to both sides. That gives 3x = 9.'],
  ],
  Engineering: [
    ['Lengths 3, 5, 6 cost 2, 5, 4 respectively. Join two end to end to span at least 8 with budget 7. Which listed pair works?', '3 and 5', '5 and 6', '3 + 5 reaches 8 and costs 7. The longer pair costs 9. Another valid pair is 3 and 6.'],
    ['Same beams. Span at least 9 with budget 6.', '3 and 6', '3 and 5', 'The first and third beams reach 9 and cost 6. The 5-unit beam is too expensive and too short with the 3.'],
  ],
  History: [
    ['Practice archive · Ada’s diary, 3 May, records a strike. A port bulletin on 4 May and a paper on 5 May both quote only Ada. How many independent accounts?', 'One', 'Two', 'Both reports depend on one witness. A second publication does not add a witness.'],
    ['A dockworker’s separately written 3 May log describes taking part. What changes?', 'A second source exists', 'Every detail is certain', 'An independent origin helps corroborate the event. Details still need checking.'],
  ],
  English: [
    ['“The board finally admitted the delay.” Which word most clearly suggests impatience?', 'finally', 'board', 'Finally implies the writer thought the wait was long.'],
    ['Which description assumes waste?', 'Squandered an hour', 'Spent an hour', 'Squandered judges the use of time.'],
  ],
  Literature: [['“She left a second cup beside the cold hearth.” What directly supports a reading of expectation?', 'The second cup', 'A named guest', 'The cup suggests company. The text leaves the guest unnamed.']],
  Languages: [['Ask an unfamiliar colleague for help in French.', 'Pouvez-vous m’aider ?', 'Aide-moi !', 'The first means “Can you help me?” and uses formal vous. The second is a familiar command.']],
  Chemistry: [['●–○  ●–○ compared with ●–●  ○–○. Each dot is an atom and each line a bond. What changed?', 'Bond partners', 'Atom counts', 'Both have two of each atom. Only the pairing differs.']],
  Biology: [['Grass feeds rabbits. Rabbits feed foxes. If rabbit numbers fall, what immediately changes for foxes?', 'Less prey available', 'More prey available', 'Fewer rabbits are available. A later change in fox numbers depends on other food too.']],
  Astronomy: [['Starting at new Moon, which comes first in the same cycle?', 'First quarter', 'Full Moon', 'The lit fraction we see grows from nearly zero through half to full.']],
  Geography: [['Map key · ≈ river, ■ house, ▲ summit. A row reads ■ ■ ≈ ■ ▲. Which feature touches houses on both sides?', 'River', 'Summit', 'The river symbol has a house on each side. A map alone cannot prove why people settled there.']],
  Economics: [['In a standard market with downward-sloping demand and upward-sloping supply, supply shifts right. Demand stays put. What happens to equilibrium price?', 'It falls', 'It rises', 'More is offered at each price. A lower price brings buyers and sellers back into balance.']],
  Finance: [['Budget 60. Travel costs 25 and supplies rise from 30 to 40. Minimum cut needed?', '5', '10', 'The new total is 65. The original budget had 5 to spare.']],
  Civics: [['A club charter says members propose rules and the council alone amends them. Who can change the wording?', 'Council', 'Any member', 'The charter separates proposing a rule from amending it.']],
  Psychology: [['Volunteers who took a course scored higher than nonparticipants. What else could explain it?', 'They began more motivated', 'The course must work', 'Self-selection can bias the comparison. Compare prior motivation and scores.']],
  Design: [['A poster shows a face beside a bright sign. Which crop removes that competing detail?', 'Keep the face and cut out the sign', 'Keep both and enlarge the sign', 'Removing the sign isolates the face. Other choices could serve a different goal.']],
  Planning: [['One task per day. A is due Monday, B Wednesday and C Tuesday. Start Monday. Which order meets all deadlines?', 'A, C, B', 'A, B, C', 'C must finish by Tuesday. B can wait until Wednesday.']],
  Philosophy: [['Which example refutes “Every even number is divisible by four”?', '6', '8', 'Six is even, but four leaves a remainder of two. One exception defeats the universal claim.']],
  Statistics: [['Two bars show 98 and 100. Which baseline makes the increase look bigger?', '97', '0', 'With a baseline of 97 the drawn lengths are 1 and 3. The underlying change is still two.']],
};
