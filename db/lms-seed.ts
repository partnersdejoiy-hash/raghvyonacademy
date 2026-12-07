// A free starter test series, so the online section has something real on day one.
// Original questions written for Raghvyon on NCERT Class 10 chapters. Seeded once; the academy edits it freely afterwards.
type Q = [prompt: string, options: string[], answer: number, explanation: string];
export type SeedTest = { title: string; duration_min: number; body: string; questions: Q[] };

export const STARTER = {
  slug: 'class-10-free-chapter-tests',
  kind: 'tests' as const,
  title: 'Class 10 chapter tests (free)',
  tagline: 'Timed MCQ tests on NCERT chapters with a worked explanation for every answer.',
  description: `Short, board-style tests on single chapters. Take one after you finish the chapter notes in the Resources Center.

- 10 questions, 15 minutes each
- Your score the moment you submit
- Every answer explained, step by step
- Take each test as many times as you like

## How to use it
Read the chapter first, take the test without the book, then read every explanation, even for the questions you got right.`,
  grade: 'Class 10',
  subject: '',
  tests: [
    {
      title: 'Maths · Real Numbers',
      duration_min: 15,
      body: 'Covers Euclid’s division lemma, prime factorisation, HCF and LCM, and irrational numbers. Keep a pen and rough paper ready.',
      questions: [
        ['What is the HCF of 96 and 404?', ['2', '4', '8', '12'], 1, '96 = 2⁵ × 3 and 404 = 2² × 101. The only common prime is 2, and the smaller power is 2², so HCF = **4**.'],
        ['If HCF(26, 91) = 13, what is LCM(26, 91)?', ['91', '182', '273', '2366'], 1, 'For two numbers, HCF × LCM = product. So LCM = (26 × 91) ÷ 13 = 2366 ÷ 13 = **182**.'],
        ['Which of these numbers is irrational?', ['√16', '0.375', '√5', '22/7'], 2, '√16 = 4 and 0.375 = 3/8 are rational, 22/7 is a fraction. 5 is not a perfect square, so **√5** is irrational.'],
        ['The prime factorisation of 156 is:', ['2 × 78', '2² × 3 × 13', '2 × 3 × 26', '2³ × 13'], 1, '156 = 2 × 78 = 2 × 2 × 39 = 2 × 2 × 3 × 13 = **2² × 3 × 13**. Every factor must be prime, so 78 and 26 are not allowed.'],
        ['The decimal form of 13/3125 will be:', ['Terminating', 'Non-terminating repeating', 'Non-terminating non-repeating', 'Cannot be decided'], 0, '3125 = 5⁵. The denominator (in lowest terms) has only the primes 2 and/or 5, so the decimal **terminates**: 13/3125 = 0.00416.'],
        ['For any positive integer n, 6ⁿ can never end with which digit?', ['6', '0', 'Both are possible', 'It depends on n'], 1, '6ⁿ = 2ⁿ × 3ⁿ. To end in **0** a number needs both 2 and 5 as prime factors. 5 never appears, so 6ⁿ never ends in 0. (It always ends in 6.)'],
        ['LCM of 6, 72 and 120 is:', ['120', '240', '360', '720'], 2, '6 = 2 × 3, 72 = 2³ × 3², 120 = 2³ × 3 × 5. Take the highest power of each prime: 2³ × 3² × 5 = **360**.'],
        ['The product of a non-zero rational number and an irrational number is always:', ['Rational', 'Irrational', 'An integer', 'Zero'], 1, 'If r × x were rational (r rational, non-zero), then x = (r × x) ÷ r would be rational too, which is false. So the product is **irrational**.'],
        ['Two tankers hold 850 L and 680 L of milk. What is the largest measuring can that measures both exactly?', ['85 L', '170 L', '68 L', '340 L'], 1, 'We need HCF(850, 680). 850 = 2 × 5² × 17, 680 = 2³ × 5 × 17. Common part = 2 × 5 × 17 = **170 L**.'],
        ['In proving √2 is irrational, we assume √2 = p/q in lowest terms and show that:', ['p is odd', 'q is zero', 'p and q are both even', 'p = q'], 2, 'From 2q² = p², p is even; writing p = 2m gives q² = 2m², so q is even too. **Both even** contradicts “lowest terms”, so the assumption was wrong.'],
      ],
    },
    {
      title: 'Science · Chemical Reactions and Equations',
      duration_min: 15,
      body: 'Covers balancing equations and the five types of reactions: combination, decomposition, displacement, double displacement and redox.',
      questions: [
        ['Fe + CuSO₄ → FeSO₄ + Cu is an example of:', ['Combination', 'Decomposition', 'Displacement', 'Double displacement'], 2, 'Iron is more reactive than copper, so it **displaces** copper from copper sulphate. The blue solution turns pale green and a brown coat of copper forms on the iron.'],
        ['Which equation is correctly balanced?', ['H₂ + O₂ → H₂O', '2H₂ + O₂ → 2H₂O', 'H₂ + 2O₂ → 2H₂O', '2H₂ + 2O₂ → 2H₂O'], 1, 'Count atoms on both sides. In **2H₂ + O₂ → 2H₂O** there are 4 H and 2 O on each side. Never change a formula to balance; change only the numbers in front.'],
        ['When quicklime (CaO) reacts with water, the reaction is:', ['Combination and exothermic', 'Decomposition and endothermic', 'Displacement and exothermic', 'Combination and endothermic'], 0, 'CaO + H₂O → Ca(OH)₂ + heat. Two substances join into one (**combination**) and a lot of heat is given out (**exothermic**). That is why the beaker gets hot.'],
        ['Silver chloride turns grey in sunlight. This is:', ['Thermal decomposition', 'Photolytic decomposition', 'Electrolytic decomposition', 'Displacement'], 1, '2AgCl → 2Ag + Cl₂ in sunlight. Light breaks the compound down, so it is **photolytic** decomposition. The grey colour is silver metal. This reaction is used in black and white photography.'],
        ['In CuO + H₂ → Cu + H₂O, the substance that is oxidised is:', ['CuO', 'H₂', 'Cu', 'H₂O'], 1, '**H₂** gains oxygen to become H₂O, so it is oxidised. CuO loses oxygen, so it is reduced. A reaction where both happen is a redox reaction.'],
        ['Mixing sodium sulphate and barium chloride solutions gives a white precipitate of:', ['NaCl', 'BaSO₄', 'Na₂SO₄', 'BaCl₂'], 1, 'Na₂SO₄ + BaCl₂ → **BaSO₄**↓ + 2NaCl. The ions swap partners (double displacement), and barium sulphate is insoluble, so it settles as a white solid.'],
        ['Why are crisp packets filled with nitrogen?', ['To add weight', 'To prevent rancidity', 'To keep them cold', 'To add flavour'], 1, 'Oxygen oxidises the fats and oils in crisps, making them smell and taste bad (**rancidity**). Nitrogen is unreactive, so it keeps oxygen away.'],
        ['Heating ferrous sulphate crystals first gives off water and then:', ['Only oxygen', 'SO₂ and SO₃ with a smell of burning sulphur', 'Hydrogen gas', 'Carbon dioxide'], 1, '2FeSO₄ → Fe₂O₃ + **SO₂ + SO₃**. The green crystals turn white (losing water), then brown-red Fe₂O₃ is left and the gases smell of burning sulphur.'],
        ['During electrolysis of water, the gas collected at the cathode and its volume compared to the anode is:', ['Oxygen, double', 'Hydrogen, double', 'Hydrogen, half', 'Oxygen, half'], 1, '2H₂O → 2H₂ + O₂. **Hydrogen** collects at the cathode (negative), and there is twice as much of it as oxygen, matching the 2 : 1 ratio in the equation.'],
        ['The black coating that forms on silver articles over time is mainly:', ['Silver oxide', 'Silver sulphide', 'Silver chloride', 'Silver nitrate'], 1, 'Silver reacts with sulphur compounds in the air to form black **silver sulphide** (Ag₂S). This is corrosion, the same family of change as iron rusting.'],
      ],
    },
  ] as SeedTest[],
};
