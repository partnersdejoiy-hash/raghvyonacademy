@@ 10 | Mathematics | NCERT Mathematics, Class 10 | 1 | Real Numbers
**Big idea:** every whole number greater than 1 is built from prime numbers in exactly one way. That single fact explains HCF, LCM, and why numbers like √2 can never be written as a fraction.

## The why first
Think of prime numbers as the atoms of arithmetic. Water is always H₂O, never anything else. In the same way 360 is always 2 × 2 × 2 × 3 × 3 × 5, and no other set of primes multiplies to 360. Once you start seeing a number as its "prime recipe", finding HCF and LCM becomes simple counting, and proving that √2 is irrational becomes a short argument about even and odd numbers.

This chapter has three parts:
1. The Fundamental Theorem of Arithmetic (prime factorisation).
2. Using it to find HCF and LCM.
3. Irrational numbers, and how to prove that a number is irrational.

## 1. Where real numbers come from
Before the theorem, recall the family tree of numbers:

| Set | Symbol | Examples | Note |
|---|---|---|---|
| Natural numbers | N | 1, 2, 3, … | counting numbers |
| Whole numbers | W | 0, 1, 2, … | natural numbers and 0 |
| Integers | Z | …, −2, −1, 0, 1, 2, … | whole numbers and negatives |
| Rational numbers | Q | 3/4, −5, 0.25, 0.333… | can be written as p/q, q ≠ 0 |
| Irrational numbers | — | √2, √3, π, 0.1010010001… | cannot be written as p/q |
| Real numbers | R | all of the above | rational + irrational |

**How to recognise them from decimals:**
- A rational number has a decimal that either **terminates** (0.375) or **repeats** (0.272727…).
- An irrational number has a decimal that **never ends and never repeats** (√2 = 1.41421356…).

## 2. Prime and composite numbers
- A **prime** has exactly two factors: 1 and itself (2, 3, 5, 7, 11, 13, …).
- A **composite** number has more than two factors (4, 6, 8, 9, …).
- **1 is neither prime nor composite.** It has only one factor.
- **2 is the only even prime.** Every other even number has 2 as a factor.

## 3. The Fundamental Theorem of Arithmetic
> Every composite number can be expressed (factorised) as a product of primes, and this factorisation is unique, apart from the order in which the prime factors occur.

**What "unique" means:** you might write 60 = 2 × 2 × 3 × 5 or 60 = 5 × 3 × 2 × 2. The order changes, but the primes used and how many times each is used do not.

### How to find the prime factorisation
Use the **factor tree** or **repeated division** method. Keep dividing by the smallest prime that works.

Example: factorise 32760.
- 32760 ÷ 2 = 16380
- 16380 ÷ 2 = 8190
- 8190 ÷ 2 = 4095
- 4095 ÷ 3 = 1365
- 1365 ÷ 3 = 455
- 455 ÷ 5 = 91
- 91 ÷ 7 = 13
- 13 is prime.

So **32760 = 2³ × 3² × 5 × 7 × 13**.

Always write the answer in **exponent form, with primes in increasing order**. Examiners expect this.

### A useful consequence: which numbers end in 0?
A number ends in 0 only if it is divisible by 10 = 2 × 5, so its prime factorisation must contain **both 2 and 5**.

**Example:** can 4ⁿ end with the digit 0 for any natural number n?
- 4ⁿ = (2²)ⁿ = 2²ⁿ. The only prime factor is 2.
- There is no 5 in the factorisation, and by uniqueness there never can be.
- So 4ⁿ **never** ends in 0.

The same argument works for 6ⁿ (= 2ⁿ × 3ⁿ), 8ⁿ, 9ⁿ and 12ⁿ.

## 4. HCF and LCM using prime factorisation
- **HCF (Highest Common Factor):** the largest number that divides all the given numbers.
- **LCM (Lowest Common Multiple):** the smallest number that all the given numbers divide.

**Rules:**
- **HCF** = product of the **smallest power** of each **common** prime factor.
- **LCM** = product of the **greatest power** of **each** prime factor that appears in any of the numbers.

**Key relation (for two numbers only):**
**HCF(a, b) × LCM(a, b) = a × b**

This does **not** work for three numbers. For three numbers p, q, r you only have:
- LCM(p, q, r) = p·q·r·HCF(p, q, r) / [HCF(p, q) · HCF(q, r) · HCF(p, r)]
(You rarely need this; it is enough to know that the simple product rule fails.)

### Worked example 1
Find the HCF and LCM of 6 and 20, and verify the product rule.
- 6 = 2 × 3
- 20 = 2² × 5
- HCF = 2¹ = **2** (2 is the only common prime; the smallest power is 2¹)
- LCM = 2² × 3 × 5 = **60**
- Check: HCF × LCM = 2 × 60 = 120 and 6 × 20 = 120 ✔

### Worked example 2 (three numbers)
Find the HCF and LCM of 12, 15 and 21.
- 12 = 2² × 3
- 15 = 3 × 5
- 21 = 3 × 7
- HCF = **3**
- LCM = 2² × 3 × 5 × 7 = **420**
- Note: 3 × 420 = 1260, but 12 × 15 × 21 = 3780. The product rule fails for three numbers.

### Worked example 3 (using the relation)
The HCF of 306 and 657 is 9. Find their LCM.
- LCM = (306 × 657) / 9 = 201042 / 9 = **22338**

### Worked example 4 (word problem: LCM)
Sonia takes 18 minutes to drive one round of a field; Ravi takes 12 minutes. They start together at the same point in the same direction. After how many minutes will they meet again at the start?
- They meet when both have completed whole rounds, so we need LCM(18, 12).
- 18 = 2 × 3², 12 = 2² × 3
- LCM = 2² × 3² = **36 minutes**

### Worked example 5 (word problem: HCF)
An army contingent of 616 members marches behind a band of 32 members. Both groups must march in the same number of columns. What is the maximum number of columns?
- The number of columns must divide both 616 and 32, and we want the largest, so HCF(616, 32).
- 616 = 2³ × 7 × 11, 32 = 2⁵
- HCF = 2³ = **8 columns**

### How to tell which one the question wants
| Words in the question | Usually means |
|---|---|
| "maximum number", "greatest size", "largest", "equal groups with nothing left over" | **HCF** |
| "together again", "at the same time", "least number that is divisible by", "minimum" | **LCM** |

## 5. Irrational numbers
A number is **irrational** if it **cannot** be written as p/q with p, q integers and q ≠ 0.

### Theorem used in proofs
> Let p be a prime. If p divides a², then p divides a (a is a positive integer).

**Why it is true:** write a = p₁ × p₂ × … × pₙ (its prime factors). Then a² = p₁² × p₂² × … × pₙ². If p divides a², then p is one of the primes in a², and by uniqueness of factorisation those are the same primes as in a. So p divides a.

### Proof that √2 is irrational (method of contradiction)
1. **Assume the opposite:** suppose √2 is rational. Then √2 = a/b, where a and b are integers, b ≠ 0, and a and b are **co-prime** (we can always cancel common factors first).
2. Then √2 b = a. Squaring both sides: **2b² = a²**.
3. So 2 divides a². By the theorem above, **2 divides a**.
4. Write a = 2c for some integer c. Then 2b² = 4c², so **b² = 2c²**.
5. So 2 divides b², hence **2 divides b**.
6. Now 2 divides both a and b. But we said a and b are co-prime (no common factor other than 1). **Contradiction.**
7. So our assumption was wrong: **√2 is irrational.**

The same proof works for √3, √5, √7 and √p for any prime p: replace 2 by that prime.

### Proving numbers like 5 − √3 or 3 + 2√5 are irrational
Use the facts:
- rational + irrational = irrational
- rational − irrational = irrational
- (non-zero rational) × irrational = irrational
- (non-zero rational) ÷ irrational = irrational

**Example:** prove that 3 + 2√5 is irrational.
1. Suppose 3 + 2√5 = r, where r is rational.
2. Then √5 = (r − 3)/2.
3. The right side is rational (rationals are closed under subtraction and division by a non-zero number).
4. So √5 would be rational, which contradicts the fact that √5 is irrational.
5. Hence 3 + 2√5 is irrational.

**Warning:** irrational + irrational can be rational. For example (2 + √3) + (2 − √3) = 4. And √2 × √2 = 2. So these rules only work when one part is rational.

## 6. Quick reference

| Fact | Use it when |
|---|---|
| Prime factorisation is unique | proving a number cannot end in 0, or has no factor 5, etc. |
| HCF = smallest powers of common primes | "largest", "maximum", equal groups |
| LCM = greatest powers of all primes | "least", "together again", "minimum" |
| HCF × LCM = product (two numbers only) | one of HCF/LCM is given, find the other |
| p divides a² ⇒ p divides a | proving √p is irrational |
| rational ± irrational = irrational | proving 5 − √3, 2√7 etc. are irrational |

## 7. Common mistakes
- **Using HCF × LCM = product for three numbers.** It only works for two.
- **Writing the HCF as the product of all common factors.** Take each common prime only to its **smallest** power.
- **Forgetting exponent form.** 2 × 2 × 2 × 3 should be written as 2³ × 3.
- **Calling 1 a prime.** It is neither prime nor composite.
- **In irrationality proofs, forgetting to say "a and b are co-prime".** The contradiction depends on it.
- **Assuming irrational + irrational is always irrational.** It is not.

## 8. Board exam corner
**1-mark type**
- The HCF of two numbers is 27 and their LCM is 162. If one number is 54, find the other. *(Answer: 81)*
- Express 156 as a product of primes. *(2² × 3 × 13)*
- What is the HCF of the smallest prime and the smallest composite number? *(HCF(2, 4) = 2)*

**2-mark type**
- Check whether 6ⁿ can end with the digit 0 for any natural number n.
- Find the LCM and HCF of 26 and 91 and verify LCM × HCF = product.

**3-mark type**
- Prove that √5 is irrational.
- Prove that 2√3 − 1 is irrational, given that √3 is irrational.

**Case-study style**
A shopkeeper has 420 notebooks and 130 pens. He wants to pack them in bundles with the same number of items in each, and only one type per bundle, using the largest possible bundle size.
- (a) What is the largest bundle size? *(HCF(420, 130) = 10)*
- (b) How many bundles of notebooks will there be? *(42)*
- (c) How many bundles in total? *(42 + 13 = 55)*

## 9. Practice set
1. Express as a product of primes: (a) 140 (b) 3825 (c) 5005 (d) 7429.
2. Find the HCF and LCM of 336 and 54, and verify the product rule.
3. Find the HCF and LCM of 8, 9 and 25.
4. Two tankers hold 850 litres and 680 litres of kerosene. Find the largest container that can measure both exactly.
5. Find the smallest number that, when divided by 35, 56 and 91, leaves a remainder of 7 each time.
6. Explain why 7 × 11 × 13 + 13 is a composite number.
7. Prove that √3 is irrational.
8. Prove that 1/√2 is irrational.
9. Prove that 6 + √2 is irrational.
10. Can the HCF of two numbers be 18 and their LCM be 380? Give a reason.

> **Answers:** 1) (a) 2² × 5 × 7 (b) 3² × 5² × 17 (c) 5 × 7 × 11 × 13 (d) 17 × 19 × 23. 2) HCF 6, LCM 3024; 6 × 3024 = 18144 = 336 × 54. 3) HCF 1, LCM 1800. 4) HCF(850, 680) = 170 litres. 5) LCM(35, 56, 91) + 7 = 3640 + 7 = 3647. 6) It equals 13 × (7 × 11 + 1) = 13 × 78, so it has factors other than 1 and itself. 7) Same method as √2, using 3. 8) If 1/√2 = r (rational, non-zero), then √2 = 1/r would be rational, a contradiction. 9) If 6 + √2 = r, then √2 = r − 6 would be rational, a contradiction. 10) No, because the HCF must divide the LCM, and 18 does not divide 380.

## 10. One-minute revision
- Every composite number has exactly one prime factorisation.
- HCF: smallest powers of common primes. LCM: greatest powers of all primes.
- HCF × LCM = a × b, for two numbers only.
- A number ends in 0 only if it has both 2 and 5 as prime factors.
- √p is irrational for any prime p; prove it by contradiction using co-prime a and b.
- rational ± irrational, and non-zero rational × or ÷ irrational, are irrational.

@@ 10 | Mathematics | NCERT Mathematics, Class 10 | 2 | Polynomials
**Big idea:** the zeroes of a polynomial are where its graph meets the x-axis, and the coefficients secretly tell you their sum and product.

## The why first
Draw y = x² − 5x + 6. It cuts the x-axis at 2 and 3. Now look at the coefficients: −(−5)/1 = 5 = 2 + 3, and 6/1 = 6 = 2 × 3. That is not luck. It is why the formulas below work.

## Key ideas
- **Degree** = highest power of x. Linear (1), quadratic (2), cubic (3).
- A **zero** of p(x) is a value k where p(k) = 0. Graphically, it is where the curve meets the x-axis.
- A polynomial of degree n has **at most n** zeroes.
- Graph shapes: linear → straight line; quadratic → parabola (opens up if a > 0, down if a < 0).

## Formulas to remember
For ax² + bx + c with zeroes α and β:

| | Formula |
|---|---|
| Sum of zeroes α + β | −b/a |
| Product αβ | c/a |
| Quadratic from zeroes | k[x² − (α + β)x + αβ] |

For a cubic ax³ + bx² + cx + d with zeroes α, β, γ: α + β + γ = −b/a, αβ + βγ + γα = c/a, αβγ = −d/a.

## Worked example
Find a quadratic whose zeroes have sum −3 and product 2.
- x² − (sum)x + product = x² + 3x + 2. Zeroes: −1 and −2 ✔

## Common mistakes
- Sign slip in the sum: it is **minus** b over a.
- Counting a point where the graph only touches the x-axis as two different zeroes (it is one repeated zero).

## Check yourself
1. Find the zeroes of 6x² − 3 − 7x and verify the sum and product.
2. How many zeroes can a graph that never meets the x-axis have?
3. Write a quadratic with zeroes √2 and −√2.

> **Answers:** 1) 3/2 and −1/3; sum 7/6 = −(−7)/6, product −1/2 = −3/6. 2) None (no real zeroes). 3) x² − 2.

@@ 10 | Mathematics | NCERT Mathematics, Class 10 | 3 | Pair of Linear Equations in Two Variables
**Big idea:** two straight lines either meet once, never meet, or lie on top of each other, and that picture tells you how many solutions a pair of equations has.

## The why first
"A pen and two notebooks cost ₹50; two pens and a notebook cost ₹55." Each sentence is a line on a graph. The answer to the puzzle is the point where the two lines cross.

## Key ideas
For a₁x + b₁y + c₁ = 0 and a₂x + b₂y + c₂ = 0:

| Ratio test | Lines | Solutions | Called |
|---|---|---|---|
| a₁/a₂ ≠ b₁/b₂ | intersect | exactly one | consistent |
| a₁/a₂ = b₁/b₂ ≠ c₁/c₂ | parallel | none | inconsistent |
| a₁/a₂ = b₁/b₂ = c₁/c₂ | coincident | infinitely many | dependent (consistent) |

## Methods
- **Graphical:** draw both lines, read the meeting point.
- **Substitution:** make one variable the subject, put it into the other equation.
- **Elimination:** multiply to make one coefficient equal, then add or subtract.

## Worked example (elimination)
x + 2y = 50 and 2x + y = 55.
- Double the first: 2x + 4y = 100.
- Subtract the second: 3y = 45, so y = 15.
- Then x = 50 − 30 = 20. Pen ₹20, notebook ₹15.

## Common mistakes
- Subtracting only some terms when eliminating. Subtract every term, constants too.
- Calling parallel lines "consistent". No meeting point means no solution.

## Check yourself
1. For what k do 2x + 3y = 5 and 4x + ky = 10 have infinitely many solutions?
2. Solve: 3x − y = 7, x + y = 5.
3. The sum of a two-digit number and its reverse is 66 and the digits differ by 2. Find the numbers.

> **Answers:** 1) k = 6. 2) x = 3, y = 2. 3) 42 and 24.

@@ 10 | Mathematics | NCERT Mathematics, Class 10 | 4 | Quadratic Equations
**Big idea:** a quadratic asks "where does this parabola touch zero?", and the discriminant tells you before you solve whether the answer is two, one or no real numbers.

## The why first
A rectangle's length is 3 more than its width and its area is 40. Write w(w + 3) = 40 and you already have a quadratic: w² + 3w − 40 = 0. Real problems produce these all the time.

## Key ideas
- Standard form: **ax² + bx + c = 0**, a ≠ 0.
- **Factorisation:** split the middle term so that the two parts multiply to ac and add to b.
- **Quadratic formula:** x = [−b ± √(b² − 4ac)] / 2a
- **Discriminant D = b² − 4ac**

| D | Roots |
|---|---|
| D > 0 | two distinct real roots |
| D = 0 | two equal real roots, −b/2a |
| D < 0 | no real roots |

## Worked example
w² + 3w − 40 = 0. Need two numbers with product −40 and sum 3: 8 and −5.
- (w + 8)(w − 5) = 0, so w = 5 (a width cannot be −8).
- Rectangle: 5 by 8 ✔

## Common mistakes
- Dividing both sides by x and losing the root x = 0.
- Keeping a negative length or age as an answer. Always check the context.
- Writing √(b² − 4ac) when D is negative and carrying on.

## Check yourself
1. Find the nature of roots of 2x² − 4x + 3 = 0.
2. For what k does kx² + 6x + 1 = 0 have equal roots?
3. The product of two consecutive positive integers is 306. Find them.

> **Answers:** 1) D = 16 − 24 = −8, no real roots. 2) k = 9. 3) 17 and 18.

@@ 10 | Mathematics | NCERT Mathematics, Class 10 | 5 | Arithmetic Progressions
**Big idea:** when something grows by the same amount each step, you can jump straight to any step, or add up all the steps, without listing them.

## The why first
You save ₹100 in January and ₹50 more each month after that. What do you save in December, and in the whole year? Listing twelve numbers works. A formula works for 120 months too.

## Key ideas
- An **AP** is a list where each term minus the one before is the same: the **common difference d**.
- First term **a**, nth term **aₙ**, number of terms **n**.

| What | Formula |
|---|---|
| nth term | aₙ = a + (n − 1)d |
| Sum of n terms | Sₙ = n/2 [2a + (n − 1)d] |
| Sum if last term l is known | Sₙ = n/2 (a + l) |
| nth term from the sum | aₙ = Sₙ − Sₙ₋₁ |

## Worked example
Savings: a = 100, d = 50.
- December (n = 12): a₁₂ = 100 + 11 × 50 = ₹650.
- Whole year: S₁₂ = 12/2 (100 + 650) = ₹4500.

## Common mistakes
- Using n instead of (n − 1) in the nth-term formula.
- Assuming a list is an AP without checking that the difference stays the same.

## Check yourself
1. Which term of 3, 8, 13, 18, … is 78?
2. Find the sum of the first 40 positive integers divisible by 6.
3. How many two-digit numbers are divisible by 3?

> **Answers:** 1) 16th. 2) 4920. 3) 30.

@@ 10 | Mathematics | NCERT Mathematics, Class 10 | 6 | Triangles
**Big idea:** similar triangles have the same shape but not the same size, so their sides stay in the same ratio, and that lets you measure things you cannot reach.

## The why first
Your shadow is 1.5 m when you are 1.5 m tall. A tree's shadow is 12 m at the same time. The sun makes two similar triangles, so the tree is 12 m tall. You just measured a tree without climbing it.

## Key ideas
- **Similar** (∼): corresponding angles equal and corresponding sides in the same ratio.
- **Basic Proportionality Theorem (Thales):** a line parallel to one side of a triangle divides the other two sides in the same ratio. Its converse is also true.
- **Tests for similarity:** AAA (or AA), SSS (sides in proportion), SAS (one angle equal, sides around it in proportion).

## Worked example
In △ABC, DE ∥ BC with D on AB and E on AC. AD = 3 cm, DB = 2 cm, AE = 4.5 cm. Find EC.
- By BPT, AD/DB = AE/EC, so 3/2 = 4.5/EC, so EC = 3 cm.

## Common mistakes
- Matching the wrong sides. Write the similarity in order (△ABC ∼ △PQR means A↔P, B↔Q, C↔R) and read sides from it.
- Treating similar as congruent. Similar triangles can have different sizes.

## Check yourself
1. A 6 m pole casts a 4 m shadow. A tower casts a 28 m shadow at the same time. How tall is the tower?
2. Are triangles with sides 3, 4, 5 and 6, 8, 10 similar? Which test?
3. Why are all equilateral triangles similar?

> **Answers:** 1) 42 m. 2) Yes, SSS (every ratio is 1/2). 3) All their angles are 60°, so AAA holds.

@@ 10 | Mathematics | NCERT Mathematics, Class 10 | 7 | Coordinate Geometry
**Big idea:** once every point has an address (x, y), distances and middle points become simple arithmetic.

## The why first
Two friends live at (2, 3) and (8, 11) on a city grid in km. How far apart are they, and where should they meet halfway? Pythagoras and averages answer both.

## Formulas

| What | Formula |
|---|---|
| Distance between (x₁, y₁) and (x₂, y₂) | √[(x₂ − x₁)² + (y₂ − y₁)²] |
| Point dividing in ratio m : n (internally) | ((mx₂ + nx₁)/(m + n), (my₂ + ny₁)/(m + n)) |
| Midpoint | ((x₁ + x₂)/2, (y₁ + y₂)/2) |
| Distance from origin | √(x² + y²) |

## Worked example
Friends at (2, 3) and (8, 11).
- Distance = √(6² + 8²) = √100 = 10 km.
- Midpoint = (5, 7).

## Using distance to test shapes
- Three points are **collinear** if the two shorter distances add up to the longest.
- Four points make a **square** if all four sides are equal and both diagonals are equal.

## Common mistakes
- Subtracting in different orders for x and y. Keep it (x₂ − x₁) and (y₂ − y₁).
- Swapping m and n in the section formula. m goes with the second point.

## Check yourself
1. Find the distance between (−5, 7) and (−1, 3).
2. Find the point dividing the join of (4, −3) and (8, 5) in the ratio 3 : 1.
3. Find y if the distance between (2, −3) and (10, y) is 10.

> **Answers:** 1) 4√2. 2) (7, 3). 3) y = 3 or y = −9.

@@ 10 | Mathematics | NCERT Mathematics, Class 10 | 8 | Introduction to Trigonometry
**Big idea:** in a right triangle, the ratios of the sides depend only on the angle, so an angle can tell you a length and a length can tell you an angle.

## The why first
Every 30° ramp, whether it is 1 m or 100 m long, rises half its length. That fixed ratio is sin 30° = 1/2. Trigonometry is a table of these fixed ratios.

## Key ideas
For angle A in a right triangle (opposite, adjacent, hypotenuse):
- sin A = opp/hyp, cos A = adj/hyp, tan A = opp/adj
- cosec A = 1/sin A, sec A = 1/cos A, cot A = 1/tan A
- tan A = sin A / cos A

## Standard values

| | 0° | 30° | 45° | 60° | 90° |
|---|---|---|---|---|---|
| sin | 0 | 1/2 | 1/√2 | √3/2 | 1 |
| cos | 1 | √3/2 | 1/√2 | 1/2 | 0 |
| tan | 0 | 1/√3 | 1 | √3 | not defined |

Memory trick: sin goes 0, 1, 2, 3, 4 under a square root and over 2: √0/2, √1/2, √2/2, √3/2, √4/2. cos is the same list backwards.

## Identities
- sin²A + cos²A = 1
- 1 + tan²A = sec²A
- 1 + cot²A = cosec²A

## Worked example
If sin A = 3/5, find cos A and tan A.
- cos A = √(1 − 9/25) = 4/5, tan A = (3/5)/(4/5) = 3/4.

## Common mistakes
- Writing sin A × 2 for sin 2A. They are different.
- Reading sin²A as sin(A²). It means (sin A)².

## Check yourself
1. Evaluate 2 tan²45° + cos²30° − sin²60°.
2. Prove (1 + tan²A)/(1 + cot²A) = tan²A.
3. If tan A = 1/√3, find A.

> **Answers:** 1) 2. 2) sec²A/cosec²A = sin²A/cos²A = tan²A. 3) 30°.

@@ 10 | Mathematics | NCERT Mathematics, Class 10 | 9 | Some Applications of Trigonometry
**Big idea:** stand somewhere, look up or down at an angle, know one distance, and trigonometry gives you the height or distance you could not measure.

## The why first
From 30 m away, you look up at the top of a building at 60°. The building is 30 × tan 60° = 30√3 ≈ 52 m tall. No ladder needed.

## Key ideas
- **Line of sight:** the line from your eye to the object.
- **Angle of elevation:** looking **up** from the horizontal.
- **Angle of depression:** looking **down** from the horizontal. It equals the angle of elevation from the other point (alternate angles).
- Almost every problem is a right triangle. Draw it, mark the right angle and the given angle, then pick the ratio that links what you know to what you want. tan is the most common, because heights and ground distances are the two legs.

## Worked example
A kite flies on a 60 m string making 30° with the ground. How high is it?
- height/string = sin 30°, so height = 60 × 1/2 = 30 m.

## Steps that always work
1. Draw a neat figure with the horizontal line.
2. Mark heights vertical and ground distances horizontal.
3. Write one equation per right triangle.
4. Solve, then check that the answer is sensible.

## Common mistakes
- Measuring the angle of depression from the vertical instead of the horizontal.
- Forgetting to add the observer's eye height when the problem gives it.

## Check yourself
1. A tower 15 m high casts a shadow 15√3 m long. Find the sun's elevation.
2. From the top of a 7 m building, the elevation of a tower's top is 60° and the depression of its foot is 45°. Find the tower's height.

> **Answers:** 1) 30°. 2) 7(1 + √3) ≈ 19.1 m.

@@ 10 | Mathematics | NCERT Mathematics, Class 10 | 10 | Circles
**Big idea:** a tangent just touches a circle, and it always meets the radius at a right angle. Almost every result here comes from that right angle.

## The why first
Roll a coin on a table. At each moment it touches the table at exactly one point, and the line from the coin's centre to that point stands straight up. The table is a tangent.

## Key ideas
- A **tangent** meets the circle at exactly one point, the **point of contact**.
- A **secant** cuts the circle at two points.
- At any point of a circle there is exactly one tangent.
- **Theorem 1:** the tangent is perpendicular to the radius at the point of contact.
- **Theorem 2:** the two tangents from an outside point are equal in length.
- No tangent can be drawn from a point inside the circle; one from a point on it; two from a point outside.

## Worked example
From a point 13 cm from the centre, a tangent is drawn to a circle of radius 5 cm. Find its length.
- The radius ⟂ tangent, so length = √(13² − 5²) = √144 = 12 cm.

## Classic result
If a quadrilateral is drawn around a circle (every side is a tangent), then AB + CD = AD + BC. Each side is made of two tangent pieces, and equal tangents pair up.

## Common mistakes
- Forgetting the right angle at the point of contact when using Pythagoras.
- Assuming any line touching the circle in a drawing is a tangent. It must be stated or proved.

## Check yourself
1. Two tangents from P to a circle with centre O meet it at A and B. If ∠APB = 80°, find ∠AOB.
2. Prove that the tangents at the ends of a diameter are parallel.

> **Answers:** 1) 100° (the angles of quadrilateral OAPB add to 360°, with two 90° angles). 2) Both are perpendicular to the same diameter.

@@ 10 | Mathematics | NCERT Mathematics, Class 10 | 11 | Areas Related to Circles
**Big idea:** a sector is a slice of pizza: its area and arc are just the fraction θ/360 of the whole circle.

## The why first
A pizza of radius 14 cm is cut into 8 equal slices. Each slice is 1/8 of πr². That is the whole chapter: find what fraction of the circle you have.

## Formulas (angle θ in degrees)

| What | Formula |
|---|---|
| Area of circle | πr² |
| Circumference | 2πr |
| Area of sector | (θ/360) × πr² |
| Length of arc | (θ/360) × 2πr |
| Area of minor segment | area of sector − area of triangle |
| Area of major segment | πr² − area of minor segment |

For θ = 60°, the triangle is equilateral, with area (√3/4)r². For θ = 90°, the triangle area is r²/2.

## Worked example
Radius 21 cm, angle 60°. Find the arc and the sector area (π = 22/7).
- Arc = (60/360) × 2 × 22/7 × 21 = 22 cm.
- Sector = (60/360) × 22/7 × 441 = 231 cm².

## Common mistakes
- Mixing diameter and radius. Read the question twice.
- Leaving out the triangle when the question asks for a segment.

## Check yourself
1. A clock's minute hand is 14 cm long. What area does it sweep in 5 minutes?
2. Find the area of a quadrant of a circle with circumference 22 cm.

> **Answers:** 1) 30° sector: 154/3 ≈ 51.3 cm². 2) r = 3.5 cm, quadrant = 77/8 = 9.625 cm².

@@ 10 | Mathematics | NCERT Mathematics, Class 10 | 12 | Surface Areas and Volumes
**Big idea:** most real objects are a few simple solids stuck together, so find the pieces, then add the parts you can see (for area) or everything inside (for volume).

## The why first
A capsule tablet is a cylinder with a hemisphere on each end. Its volume is one cylinder plus one full sphere. Its surface is the cylinder's curved side plus the sphere's surface, but not the flat circles, which are hidden inside.

## Formulas

| Solid | Curved / total surface area | Volume |
|---|---|---|
| Cuboid | 2(lb + bh + hl) | lbh |
| Cube | 6a² | a³ |
| Cylinder | CSA 2πrh, TSA 2πr(r + h) | πr²h |
| Cone | CSA πrl (l = √(r² + h²)), TSA πr(l + r) | ⅓πr²h |
| Sphere | 4πr² | ⁴⁄₃πr³ |
| Hemisphere | CSA 2πr², TSA 3πr² | ⅔πr³ |

## Worked example
A toy is a cone of radius 3.5 cm on a hemisphere of the same radius. The total height is 15.5 cm. Find its surface area.
- Cone height = 15.5 − 3.5 = 12, slant l = √(12² + 3.5²) = 12.5.
- Area = πrl + 2πr² = 22/7 × 3.5 × (12.5 + 7) = 214.5 cm².

## Common mistakes
- Adding the hidden joining circles into the surface area.
- Using height h where slant height l is needed for a cone's curved surface.

## Check yourself
1. Two 64 cm³ cubes are joined end to end. Find the surface area of the new cuboid.
2. How many spheres of radius 1 cm can be made by melting a sphere of radius 4 cm?

> **Answers:** 1) 160 cm². 2) 64 (volume scales as r³).

@@ 10 | Mathematics | NCERT Mathematics, Class 10 | 13 | Statistics
**Big idea:** mean, median and mode are three different answers to "what is typical?", and grouped data needs a formula for each.

## The why first
In a class, most students score around 60, but one topper scores 100 and pulls the mean up. The median does not move much. Choosing the right "average" is half the skill.

## Formulas for grouped data
- **Mean (direct):** x̄ = Σfᵢxᵢ / Σfᵢ, with xᵢ the class mark (midpoint).
- **Mean (assumed mean):** x̄ = a + Σfᵢdᵢ / Σfᵢ, with dᵢ = xᵢ − a.
- **Mode:** l + [(f₁ − f₀) / (2f₁ − f₀ − f₂)] × h. Here l is the lower limit of the modal class, f₁ its frequency, f₀ and f₂ the frequencies of the classes before and after, and h the width.
- **Median:** l + [(n/2 − cf) / f] × h. Here l and f belong to the median class and cf is the cumulative frequency of the class before it.
- Empirical link: **3 Median = Mode + 2 Mean**.

## Steps for the median
1. Make a cumulative-frequency column.
2. Find n/2.
3. The median class is the first whose cumulative frequency reaches n/2.
4. Put the numbers into the formula.

## Common mistakes
- Taking the modal class as the one with the biggest class mark. It is the one with the highest **frequency**.
- Using the median class's own cumulative frequency as cf. Use the class **before** it.

## Check yourself
1. If mode = 24 and mean = 30, estimate the median.
2. Which measure would you report for typical house prices in a city, and why?

> **Answers:** 1) 3M = 24 + 60, so M = 28. 2) The median, because a few very costly houses distort the mean.

@@ 10 | Mathematics | NCERT Mathematics, Class 10 | 14 | Probability
**Big idea:** probability is "favourable outcomes over all equally likely outcomes", a number from 0 (impossible) to 1 (certain).

## The why first
Before a cricket match the captains toss a coin, because both sides trust that heads and tails are equally likely. Probability starts from that idea of fairness.

## Key ideas
- **P(E) = number of favourable outcomes / total number of equally likely outcomes**
- 0 ≤ P(E) ≤ 1. P(sure event) = 1, P(impossible event) = 0.
- **Complement:** P(not E) = 1 − P(E).
- The probabilities of all the elementary outcomes add up to 1.

## Know your sample spaces
- One coin: 2 outcomes. Two coins: 4 (HH, HT, TH, TT).
- One die: 6. Two dice: 36 ordered pairs.
- A pack of cards: 52 = 4 suits × 13; 26 red and 26 black; 12 face cards (J, Q, K); 4 aces.

## Worked example
Two dice are thrown. Find P(sum = 8).
- Favourable: (2,6), (3,5), (4,4), (5,3), (6,2) = 5.
- P = 5/36.

## Common mistakes
- Counting (2, 6) and (6, 2) as one outcome. With two dice they are different.
- Treating outcomes that are not equally likely (like "sum = 2" and "sum = 7") as if they were.

## Check yourself
1. A bag has 3 red and 5 black balls. P(not red)?
2. One card is drawn from a pack. P(a red king)?
3. Two coins are tossed. P(at least one head)?

> **Answers:** 1) 5/8. 2) 2/52 = 1/26. 3) 3/4.
