// Starter curricula used by the mock generator.
// Lesson tuple: [title, description, minutes, terms[[term, definition], ...]]
export type LessonSeed = [string, string, number, [string, string][]];
export interface RegionSeed { title: string; description: string; kind?: 'project'; lessons: LessonSeed[] }
export interface TopicSeed { match: RegExp; title: string; regions: RegionSeed[] }

export const TOPICS: TopicSeed[] = [
  {
    match: /space|astronom|cosmos|universe|planet/i,
    title: 'The Secrets of Space',
    regions: [
      { title: 'Our Solar System', description: 'The neighbourhood we call home.', lessons: [
        ['The Sun', 'Our star and the engine of the solar system.', 10, [['Nuclear fusion', 'Hydrogen nuclei merging to release energy'], ['Solar wind', 'A stream of charged particles flowing from the Sun'], ['Corona', 'The Sun’s hot outer atmosphere']]],
        ['The Planets', 'Rocky worlds, gas giants and ice giants.', 14, [['Terrestrial planet', 'A small rocky planet such as Earth or Mars'], ['Gas giant', 'A huge planet made mostly of hydrogen and helium'], ['Orbit', 'The curved path an object takes around another']]],
        ['Moons and Asteroids', 'The smaller bodies that fill the gaps.', 12, [['Moon', 'A natural satellite orbiting a planet'], ['Asteroid belt', 'A ring of rocky bodies between Mars and Jupiter'], ['Comet', 'An icy body that grows a tail near the Sun']]],
      ] },
      { title: 'Stars and Galaxies', description: 'Beyond our own back yard.', lessons: [
        ['Life of a Star', 'From nebula to supernova.', 14, [['Nebula', 'A cloud of gas and dust where stars are born'], ['Main sequence', 'The long, stable stage of a star’s life'], ['Supernova', 'The explosion of a massive dying star']]],
        ['Galaxies', 'Islands of billions of stars.', 12, [['Galaxy', 'A huge system of stars, gas and dust bound by gravity'], ['Milky Way', 'The spiral galaxy that contains our solar system'], ['Light-year', 'The distance light travels in one year']]],
        ['Black Holes', 'Where gravity wins.', 14, [['Event horizon', 'The point of no return around a black hole'], ['Singularity', 'The dense centre where known physics breaks down'], ['Gravitational lensing', 'Light bending around massive objects']]],
      ] },
      { title: 'Cosmology', description: 'The story of the whole universe.', lessons: [
        ['The Big Bang', 'How space and time began.', 14, [['Big Bang', 'The hot, dense beginning of the expanding universe'], ['Cosmic microwave background', 'Leftover glow from the early universe'], ['Redshift', 'Light stretching to longer wavelengths as space expands']]],
        ['Dark Matter and Dark Energy', 'The unseen 95%.', 14, [['Dark matter', 'Invisible matter detected through its gravity'], ['Dark energy', 'A mysterious force speeding up cosmic expansion'], ['Expansion', 'The stretching of space over time']]],
      ] },
      { title: 'Projects and Practice', description: 'Observe and explore for yourself.', kind: 'project', lessons: [
        ['Stargazing Night', 'Find constellations and planets with the naked eye.', 25, [['Constellation', 'A pattern of stars named by cultures long ago'], ['Light pollution', 'Artificial light that hides the night sky'], ['Magnitude', 'A measure of how bright a star appears']]],
        ['Plan a Mars Mission', 'Think like a mission designer.', 30, [['Launch window', 'A time when a trip to another planet is most efficient'], ['Delta-v', 'The change in speed a spacecraft must achieve'], ['Payload', 'The cargo a rocket carries']]],
      ] },
    ],
  },
  {
    match: /python|programming|coding/i,
    title: 'Python Programming',
    regions: [
      { title: 'Fundamentals', description: 'The building blocks every Python program is made of.', lessons: [
        ['Variables', 'Give values names so your program can remember and reuse them.', 10, [['Variable', 'A name that refers to a value stored in memory'], ['Assignment', 'Binding a name to a value with the = sign'], ['snake_case', 'The Python style of lowercase words joined by underscores']]],
        ['Data Types', 'Numbers, text and true/false values and how Python tells them apart.', 12, [['int', 'A whole number such as 42'], ['str', 'A sequence of text characters'], ['bool', 'A value that is either True or False']]],
        ['Operators', 'Combine and compare values with symbols.', 10, [['Arithmetic operator', 'A symbol like + or * that calculates a number'], ['Comparison operator', 'A symbol like == or < that produces True or False'], ['Modulo', 'The % operator that returns a division remainder']]],
      ] },
      { title: 'Control Flow', description: 'Make programs decide and repeat.', lessons: [
        ['Conditions', 'Run different code depending on what is true.', 12, [['if statement', 'Runs a block only when its condition is True'], ['elif', 'Checks another condition when earlier ones failed'], ['else', 'Runs when no earlier condition matched']]],
        ['Loops', 'Repeat work without repeating code.', 15, [['for loop', 'Repeats once for each item in a sequence'], ['while loop', 'Repeats as long as a condition stays True'], ['break', 'Exits a loop immediately']]],
      ] },
      { title: 'Functions and Data', description: 'Package code and organise collections of values.', lessons: [
        ['Functions', 'Name a chunk of code so you can run it anywhere.', 15, [['def', 'The keyword that defines a function'], ['Parameter', 'A named input a function expects'], ['return', 'Sends a result back to the caller']]],
        ['Lists and Dictionaries', 'Store many values and look them up quickly.', 15, [['List', 'An ordered, changeable collection of items'], ['Dictionary', 'A collection of key-value pairs'], ['Index', 'The position number used to read a list item']]],
      ] },
      { title: 'Object-Oriented Programming', description: 'Model real things with classes and objects.', lessons: [
        ['Classes and Objects', 'Blueprints and the things built from them.', 18, [['Class', 'A blueprint that describes data and behaviour'], ['Object', 'A single instance created from a class'], ['Method', 'A function that belongs to a class']]],
        ['Inheritance', 'Reuse and specialise existing classes.', 15, [['Subclass', 'A class that inherits from another class'], ['Override', 'Replace an inherited method with your own'], ['super()', 'Calls the parent class implementation']]],
      ] },
      { title: 'Projects and Practice', description: 'Combine everything into real programs.', kind: 'project', lessons: [
        ['Build a Quiz Game', 'Use loops, lists and functions in one small game.', 30, [['Game loop', 'Code that repeats until the game ends'], ['Score tracking', 'Keeping a running total in a variable'], ['Input validation', 'Checking that user input is usable']]],
        ['Automate a Boring Task', 'Write a script that saves you time.', 30, [['Script', 'A file of Python code run from top to bottom'], ['File I/O', 'Reading from and writing to files'], ['Module', 'A file of reusable code you can import']]],
      ] },
    ],
  },
  {
    match: /machine learning|\bml\b|\bai\b|artificial intelligence/i,
    title: 'Machine Learning',
    regions: [
      { title: 'Foundations', description: 'What machine learning is and how data fuels it.', lessons: [
        ['What Is Machine Learning', 'Programs that learn patterns from examples.', 10, [['Model', 'A function learned from data that makes predictions'], ['Training', 'Adjusting a model using example data'], ['Inference', 'Using a trained model on new inputs']]],
        ['Data and Features', 'The raw material of every model.', 12, [['Feature', 'A measurable input property used for prediction'], ['Label', 'The correct answer the model should predict'], ['Dataset', 'A collection of examples used for learning']]],
        ['Training and Testing', 'Measuring whether a model really learned.', 12, [['Training set', 'Data the model learns from'], ['Test set', 'Held-back data used to measure performance'], ['Accuracy', 'The share of predictions that are correct']]],
      ] },
      { title: 'Core Algorithms', description: 'Classic methods you will meet again and again.', lessons: [
        ['Linear Regression', 'Predict a number by fitting a line.', 15, [['Regression', 'Predicting a continuous numeric value'], ['Slope', 'How much the output changes per unit of input'], ['Loss', 'A number describing how wrong the model is']]],
        ['Decision Trees', 'Predict by asking a series of questions.', 15, [['Node', 'A question the tree asks about a feature'], ['Leaf', 'A final prediction at the end of a branch'], ['Classification', 'Predicting which category something belongs to']]],
        ['Clustering', 'Find groups in data without labels.', 15, [['Unsupervised learning', 'Learning patterns from unlabeled data'], ['Cluster', 'A group of similar data points'], ['Centroid', 'The centre point of a cluster']]],
      ] },
      { title: 'Neural Networks', description: 'Layered models behind modern AI.', lessons: [
        ['Neurons and Layers', 'Simple units stacked into powerful models.', 15, [['Neuron', 'A unit that weighs inputs and produces an output'], ['Layer', 'A group of neurons that process data together'], ['Activation function', 'Adds non-linearity to a neuron output']]],
        ['Backpropagation', 'How networks learn from their mistakes.', 18, [['Gradient', 'The direction that reduces loss fastest'], ['Backpropagation', 'Sending error signals backwards to update weights'], ['Learning rate', 'How big each update step is']]],
        ['Overfitting', 'When a model memorises instead of learns.', 12, [['Overfitting', 'Performing well on training data but poorly on new data'], ['Regularisation', 'Techniques that discourage overly complex models'], ['Validation set', 'Data used to tune choices during training']]],
      ] },
      { title: 'Projects and Practice', description: 'Apply what you learned end to end.', kind: 'project', lessons: [
        ['Predict House Prices', 'A first regression project.', 30, [['Baseline', 'A simple model used for comparison'], ['Feature scaling', 'Putting features on similar numeric ranges'], ['RMSE', 'An error measure in the same units as the target']]],
        ['Classify Images', 'A first neural network project.', 35, [['Pixel', 'A single point of colour in an image'], ['Epoch', 'One full pass through the training data'], ['Confusion matrix', 'A table of correct and incorrect predictions per class']]],
      ] },
    ],
  },
  {
    match: /psycholog|mind|behaviou?r|brain/i,
    title: 'Human Psychology',
    regions: [
      { title: 'Mind and Brain', description: 'How the brain turns signals into experience.', lessons: [
        ['Neuroscience Basics', 'Neurons, networks and the major brain regions.', 12, [['Neuron', 'A nerve cell that sends electrical signals'], ['Neurotransmitter', 'A chemical messenger between neurons'], ['Cortex', 'The outer brain layer involved in thinking']]],
        ['Perception', 'How we build a picture of the world.', 12, [['Sensation', 'Raw input detected by the senses'], ['Perception', 'The brain interpreting sensory input'], ['Gestalt', 'The idea that we see wholes, not just parts']]],
        ['Memory', 'How memories form, fade and change.', 14, [['Working memory', 'Short-term mental workspace'], ['Encoding', 'Turning an experience into a memory'], ['Retrieval', 'Bringing a stored memory back to mind']]],
      ] },
      { title: 'Learning and Behaviour', description: 'Why we do what we do.', lessons: [
        ['Conditioning', 'Learning by association and consequence.', 14, [['Classical conditioning', 'Learning to link two stimuli'], ['Operant conditioning', 'Learning from rewards and punishments'], ['Reinforcement', 'A consequence that makes behaviour more likely']]],
        ['Motivation', 'What drives action and persistence.', 12, [['Intrinsic motivation', 'Doing something because it is rewarding itself'], ['Extrinsic motivation', 'Doing something for an outside reward'], ['Self-efficacy', 'Belief in your ability to succeed']]],
        ['Cognitive Biases', 'Predictable shortcuts in our thinking.', 14, [['Heuristic', 'A mental shortcut for quick decisions'], ['Confirmation bias', 'Favouring information that fits existing beliefs'], ['Anchoring', 'Leaning too heavily on the first number you see']]],
      ] },
      { title: 'People Together', description: 'Development, personality and social life.', lessons: [
        ['Social Influence', 'How groups shape individuals.', 14, [['Conformity', 'Adjusting behaviour to match a group'], ['Obedience', 'Following instructions from authority'], ['Bystander effect', 'Being less likely to help when others are present']]],
        ['Attachment', 'Early bonds and later relationships.', 12, [['Attachment', 'A lasting emotional bond with a caregiver'], ['Secure base', 'A trusted person who makes exploring feel safe'], ['Separation anxiety', 'Distress when apart from a caregiver']]],
        ['Personality', 'Traits that stay stable over time.', 12, [['Trait', 'A lasting pattern of thinking and behaving'], ['Big Five', 'A model with five broad personality dimensions'], ['Introversion', 'Gaining energy from time alone']]],
      ] },
      { title: 'Projects and Practice', description: 'Try the ideas in daily life.', kind: 'project', lessons: [
        ['Run a Habit Experiment', 'Test a small behaviour change for two weeks.', 25, [['Hypothesis', 'A testable prediction'], ['Variable', 'Something you can change or measure'], ['Habit loop', 'Cue, routine and reward']]],
        ['Read a Real Study', 'Learn to evaluate research claims.', 25, [['Sample', 'The group of people a study actually tested'], ['Correlation', 'A link between two things that may not be causal'], ['Replication', 'Repeating a study to check the result']]],
      ] },
    ],
  },
  {
    match: /internet|web|network/i,
    title: 'How the Internet Works',
    regions: [
      { title: 'Networks', description: 'How devices find and talk to each other.', lessons: [
        ['Packets and Routing', 'Data travels in small pieces across many hops.', 12, [['Packet', 'A small chunk of data sent across a network'], ['Router', 'A device that forwards packets toward a destination'], ['Latency', 'The delay before data starts to arrive']]],
        ['IP Addresses', 'Every device needs an address.', 10, [['IP address', 'A number that identifies a device on a network'], ['IPv6', 'A newer address format with far more addresses'], ['Subnet', 'A smaller network inside a larger one']]],
        ['DNS', 'The phone book of the internet.', 10, [['Domain name', 'A human-friendly website address'], ['DNS', 'The system that turns names into IP addresses'], ['Resolver', 'A server that looks up DNS answers for you']]],
      ] },
      { title: 'The Web', description: 'What happens when you open a page.', lessons: [
        ['HTTP', 'The language browsers and servers speak.', 12, [['Request', 'A message asking a server for something'], ['Response', 'The message a server sends back'], ['Status code', 'A number such as 404 describing the result']]],
        ['Browsers', 'Turning code into the page you see.', 12, [['Rendering', 'Drawing a page from its code'], ['Cache', 'Saved copies that make pages load faster'], ['Cookie', 'A small piece of data a site stores in your browser']]],
        ['HTML and CSS', 'Structure and style of every page.', 12, [['HTML', 'The markup that structures a web page'], ['CSS', 'The language that styles a web page'], ['DOM', 'The browser model of a page as a tree']]],
      ] },
      { title: 'Security', description: 'Keeping data private and safe.', lessons: [
        ['HTTPS and Encryption', 'Scrambling data so only the receiver can read it.', 14, [['Encryption', 'Scrambling data so outsiders cannot read it'], ['TLS', 'The protocol that secures HTTPS connections'], ['Certificate', 'Proof that a site is who it claims to be']]],
        ['Everyday Threats', 'Phishing, passwords and safe habits.', 12, [['Phishing', 'Tricking people into revealing secrets'], ['Two-factor authentication', 'Using a second proof of identity to sign in'], ['Firewall', 'A filter that blocks unwanted network traffic']]],
      ] },
      { title: 'Projects and Practice', description: 'Watch the internet at work.', kind: 'project', lessons: [
        ['Trace a Web Request', 'Follow one page load from click to pixels.', 25, [['Traceroute', 'A tool that shows each hop a packet takes'], ['Developer tools', 'Browser tools for inspecting network activity'], ['Waterfall', 'A timeline of everything a page loads']]],
        ['Publish a Tiny Site', 'Put a page online for the world.', 30, [['Hosting', 'A computer that serves your site to visitors'], ['Deployment', 'Publishing a new version of a site'], ['Domain registrar', 'A company that sells domain names']]],
      ] },
    ],
  },
];
