export const STEP_EXAMPLES: Record<string, object> = {
  workout_checkin: {
    id: 'step-1',
    type: 'workout_checkin',
    muscle: 'Side Delts',
    mode: 'reps',
    baseVal: 12,
    sets: 2,
    tempo: '2s up • 2s down',
    defaultVariant: {
      name: 'Wall Slide Scapular Press',
      cues: [
        'Stand flat against a wall with ribs tucked down.',
        'Slide arms smoothly overhead into a Y.',
        'Pull elbows down feeling your side and rear delts work.',
      ],
    },
    variants: {
      dumbbells: {
        name: 'Seated Lateral Raises',
        cues: [
          'Lead with elbows and keep pinkies level.',
          'Lower slowly over 2 full seconds.',
        ],
      },
    },
    regression: 'Bend elbows slightly to shorten leverage.',
  },
  multiple_choice: {
    id: 'step-2',
    type: 'multiple_choice',
    prompt: "How do you say 'Good morning' in Spanish?",
    audio: { text: 'Buenos días', lang: 'es-ES' },
    glossary: {
      'Buenos días': 'Good morning (morning greeting)',
      'Buenas noches': 'Good night / evening',
    },
    options: [
      { id: 'a', label: 'Buenos días', sublabel: 'Morning greeting' },
      { id: 'b', label: 'Buenas noches', sublabel: 'Night greeting' },
    ],
    correctOptionId: 'a',
    explanation: "'Buenos días' literally means 'good days' and is used for 'Good morning'.",
  },
  word_bank: {
    id: 'step-3',
    type: 'word_bank',
    prompt: 'Build this sentence in Spanish',
    sourceText: 'I want water, please.',
    audio: { text: 'Quiero agua, por favor.', lang: 'es-ES' },
    glossary: { 'I want': 'Quiero', water: 'agua', please: 'por favor' },
    correctTokens: ['Quiero', 'agua,', 'por', 'favor.'],
    distractors: ['café', 'adiós'],
    explanation: "'Quiero agua, por favor' is clear, natural, and polite.",
  },
  type_answer: {
    id: 'step-4',
    type: 'type_answer',
    prompt: "Type the Spanish word for 'coffee'",
    acceptedAnswers: ['café', 'cafe'],
    ignoreAccents: true,
    hint: '4 letters starting with c',
    explanation: "'Café' takes an acute accent on the final é.",
  },
  match_pairs: {
    id: 'step-5',
    type: 'match_pairs',
    prompt: 'Tap the matching pairs',
    pairs: [
      { id: 'p1', left: 'Hola', right: 'Hello' },
      { id: 'p2', left: 'Gracias', right: 'Thank you' },
      { id: 'p3', left: 'Adiós', right: 'Goodbye' },
    ],
    explanation: 'Core greeting and politeness words.',
  },
  fill_blank: {
    id: 'step-6',
    type: 'fill_blank',
    prompt: 'Fill in the missing Python keyword',
    template: '___ greet(name):\n    return name',
    choices: ['def', 'func', 'fn'],
    acceptedAnswers: ['def'],
    codeStyle: true,
    explanation: 'Python defines reusable functions with the `def` keyword.',
  },
  reorder: {
    id: 'step-7',
    type: 'reorder',
    prompt: 'Order these steps from first to last',
    items: [
      { id: 'i2', label: 'Stretch & fold dough' },
      { id: 'i1', label: 'Mix flour, water & starter' },
      { id: 'i3', label: 'Bake in preheated Dutch oven' },
    ],
    correctOrder: ['i1', 'i2', 'i3'],
    explanation: 'Mix first, build gluten with folds during bulk fermentation, then bake.',
  },
  flashcard_concept: {
    id: 'step-8',
    type: 'flashcard_concept',
    badge: 'Core Idea',
    title: 'The 1:2 Espresso Ratio',
    body: 'Start with 18g dry coffee grounds and aim for 36g liquid espresso in 25–32 seconds.',
    highlight: '18g in → 36g out (~28s)',
    glossary: { 'under-extracted': 'Fast & sour shot — grind finer' },
    bullets: ['Sour & fast → grind finer', 'Bitter & slow → grind coarser'],
    tip: 'Always weigh output on a digital scale.',
  },
  listening: {
    id: 'step-9',
    type: 'listening',
    prompt: 'Listen and pick what was ordered',
    audio: { text: 'Un café con leche, por favor.', lang: 'es-ES' },
    mode: 'choice',
    options: [
      { id: 'a', label: 'Coffee with milk' },
      { id: 'b', label: 'Tea with lemon' },
    ],
    correctOptionId: 'a',
    transcript: 'Un café con leche, por favor.',
    explanation: "'Un café con leche' means a coffee with milk.",
  },
  dialogue: {
    id: 'step-10',
    type: 'dialogue',
    title: 'Morning Café Chat',
    setting: 'Madrid Café',
    glossary: { 'Aquí tiene': 'Here you go' },
    messages: [
      { speaker: 'Barista', side: 'left', text: '¡Buenos días!', translation: 'Good morning!' },
      { speaker: 'Ana', side: 'right', text: 'Un café, por favor.', translation: 'A coffee, please.' },
    ],
    question: {
      prompt: 'What did Ana order?',
      options: [
        { id: 'a', label: 'A coffee' },
        { id: 'b', label: 'Water' },
      ],
      correctOptionId: 'a',
      explanation: "Ana said 'Un café, por favor' which means 'A coffee, please.'",
    },
  },
  checklist_lab: {
    id: 'step-11',
    type: 'checklist_lab',
    title: 'Feed Your Starter',
    intro: 'Check off each action as you prep your jar:',
    durationSec: 60,
    items: [
      { id: 'c1', text: 'Spoon 25g starter into clean jar' },
      { id: 'c2', text: 'Mix 50g water and 50g flour' },
    ],
    tip: 'Use lukewarm water (~78°F) for faster rise.',
  },
  code_predict: {
    id: 'step-12',
    type: 'code_predict',
    prompt: 'What does this Python snippet print?',
    language: 'python',
    code: 'x = [10, 20, 30]\nprint(x[1])',
    options: [
      { id: 'a', label: '10' },
      { id: 'b', label: '20' },
    ],
    correctOptionId: 'b',
    explanation: 'Python lists are zero-indexed, so index 1 points to the second item: 20.',
  },
};

export const AUTHORING_GUIDE = `
# LibreLearn Authoring Guide (Anti-Slop Multi-Hour Autonomous Loop)

## Core Principles (Zero Hearts, Teach Before Testing)
1. **No Hearts / Punishment**: LibreLearn never locks learners out for mistakes. Focus on clear explanations and supportive repetition.
2. **Teach Before Quizzing**: Every \`lesson\` node (unless pure \`workout_checkin\`) MUST start with a \`flashcard_concept\` or \`dialogue\` step introducing the vocabulary, grammar, or mental model BEFORE testing it.
3. **Hover-to-Translate Glossaries**: For language and terminology-heavy steps, populate \`glossary: { "word": "meaning" }\` so learners can hover or tap underlined words inside lessons.
4. **Anti-Slop Quality Bar**:
   - Aim for **4–6 varied steps** per node (interleaving recognition, recall, listening, and production).
   - Never use placeholder text ("TODO", "Option A", "Lorem ipsum").
   - Every explanation must explain **why** (>= 20 characters).
   - Never repeat the exact same prompt or stack 3+ identical step types in a row.
   - Always run \`validate_course\` and confirm **score >= 95/100** across all 4 breakdown axes (\`schema\`, \`pacing\`, \`variety\`, \`clarity\`).

## Recommended Multi-Hour Agent Loop
1. Call \`get_schema_reference\`.
2. Call \`scaffold_course_blueprint\` with all units and draft nodes first.
3. Loop: call \`get_generation_progress\` -> populate \`nextRecommendedNode\` via \`update_node\` -> mark \`status: "complete"\`.
4. Run \`validate_course\` and polish warnings until score >= 95/100.

## Mascots & Themes
- Mascots: \`reppy\` (Fitness), \`pip\` (Languages & General), \`byte\` (Coding), \`cadence\` (Music), \`sprout\` (Cooking), \`nova\` (Science).
- Themes: \`navy\` (Signature LibreLearn Navy), \`blue\`, \`green\`, \`orange\`, \`rose\`, \`purple\`, \`teal\`.
- Topics: \`languages\`, \`fitness\`, \`coding\`, \`cooking\`, \`music\`, \`science\`, \`life\`, \`art\`.
`.trim();
