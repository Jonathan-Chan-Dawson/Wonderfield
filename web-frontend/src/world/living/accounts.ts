import type { FindId } from './finds';

type Account = {
  scene: string;
  details: [string, string][];
  action: string;
  result: string;
  returnVisit: string;
  undo: string;
};

// Entirely authored local fiction. Never append these lines to teaching prompts.
export const accounts: Record<FindId, Account> = {
  yard: {
    scene: 'Empty WF-001 shells rest in a row of green cradles. A wren has tucked a nest into the nearest one.',
    details: [
      ['Look in the nest', 'One strip of paper runs through the twigs. It has the same blue squares as the surveyor’s pad.'],
      ['Inspect the cradle', 'The sockets are empty. A wren tugs at a loose blue thread just beyond its reach.'],
    ],
    action: 'Loosen the blue thread',
    result: 'The wren carries the thread up to the rim. A folded survey slip falls out.',
    returnVisit: 'The nest has a blue seam now. On the recovered slip, a surveyor asks, “Do the birds follow our routes, or did we follow theirs?”',
    undo: 'Wind the thread back',
  },
  refuge: {
    scene: 'A paved road ends above a dark cut. There are boot prints on the far bank. A shutter moves.',
    details: [
      ['Follow the prints', 'Two sets head out. Only the smaller boots come back, heavy with pale clay.'],
      ['Study the shutter', 'A lamp shines through the slats. Someone has set a second cup beside it.'],
    ],
    action: 'Set the lantern in the gap',
    result: 'A low beam picks out wet steps below the missing road. A light answers across the gap.',
    returnVisit: 'Fresh prints lead both ways. A scrap of clay on the lantern reads, “Can you see our steps from your side?”',
    undo: 'Take back the lantern',
  },
  helm: {
    scene: 'An immense broken visor shelters a pine forest. A torn metal band crosses the sky behind it.',
    details: [
      ['Look through the visor', 'Every trunk leans toward a seam in the bronze. A forester has marked the youngest tree with wool.'],
      ['Trace the seam', 'A hand-sized vent is stuck under a mat of needles. Light comes through when the wind lifts them.'],
    ],
    action: 'Clear the vent',
    result: 'Light reaches the forest floor. A forester shifts a tray of seedlings into the beam.',
    returnVisit: 'Two rows of seedlings face the opening. The forester has pinned up a question. “Which way will they lean if we turn the tray?”',
    undo: 'Cover the vent again',
  },
  market: {
    scene: 'Raindrops hang above a canvas stall. A pear has stopped halfway between two hands.',
    details: [
      ['Watch the pear', 'Its reflection wobbles in a puddle. The pear itself has not moved.'],
      ['Inspect the scale', 'One brass pan is wet. On the other, the merchant has drawn a circle around a dry spot.'],
    ],
    action: 'Slide a pan under a drop',
    result: 'One drop lands. A single dark spot spreads in the pan. The merchant turns her head.',
    returnVisit: 'A row of bowls stretches into the square. The merchant asks, “Where does the rain start falling again?”',
    undo: 'Return the pan',
  },
  willow: {
    scene: 'Through a broken window, a bicycle leans against a willow. A low culvert carries the river under a street.',
    details: [
      ['Examine the bicycle', 'The front wheel has a playing card clipped to its spokes. The word on the frame is almost familiar.'],
      ['Look under the willow', 'One flat stone is missing from a row along the bank. Its outline matches the stone on your sill.'],
    ],
    action: 'Fit the stone into the bank',
    result: 'The water parts around it. A child on the far bank crouches to watch.',
    returnVisit: 'The small channel now turns a paper wheel. In chalk on the sill, “Could a river remember its old shape?”',
    undo: 'Lift the stone back out',
  },
  arc: {
    scene: 'A ribbed arc rises from windblown sand. One pale star is visible through a gap in the metal.',
    details: [
      ['Sight along the rim', 'A brass sight slides in a groove. Its last setting points well below the pale star.'],
      ['Rest a hand on the metal', 'A faint double tap travels up from the sand. There is a long pause, then another pair.'],
    ],
    action: 'Align the sight with the star',
    result: 'Two points of light meet in the sight. The metal answers with another pair of taps.',
    returnVisit: 'Someone has copied the curve on a strip of vellum. A note asks, “Why does the same star sit over the other end?”',
    undo: 'Reset the sight',
  },
};
