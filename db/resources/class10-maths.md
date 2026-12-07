@@ 10 | Mathematics | NCERT Mathematics, Class 10 | 1 | Real Numbers
**Big idea:** every whole number above 1 is built from primes in exactly one way, and that one fact explains HCF, LCM and why √2 can never be a fraction.

## The why first
Think of primes as atoms. 360 is not "just a number"; it is 2 × 2 × 2 × 3 × 3 × 5, and no other recipe of primes gives 360. Once you see numbers as prime recipes, most of this chapter becomes counting.

## Key ideas
- **Fundamental Theorem of Arithmetic:** every composite number can be written as a product of primes, and this factorisation is unique (apart from the order).
- **HCF** = product of the *smallest* power of each common prime.
- **LCM** = product of the *greatest* power of every prime that appears.
- For any two positive integers a and b: **HCF(a, b) × LCM(a, b) = a × b**. (This works for two numbers only, not three.)
- **Irrational numbers** cannot be written as p/q. √2, √3, √5 and √p for any prime p are irrational.
- Rational + irrational = irrational. Non-zero rational × irrational = irrational.

## Worked example
Find the HCF and LCM of 96 and 404.
- 96 = 2⁵ × 3, 404 = 2² × 101
- HCF = 2² = 4
- LCM = 2⁵ × 3 × 101 = 9696
- Check: 4 × 9696 = 38784 = 96 × 404 ✔

## How to prove √2 is irrational
1. Suppose √2 = a/b with a, b co-prime (no common factor).
2. Squaring: 2b² = a², so a² is even, so a is even. Write a = 2c.
3. Then 2b² = 4c², so b² = 2c², so b is even too.
4. Both even means 2 is a common factor. That contradicts "co-prime", so √2 is irrational.

## Common mistakes
- Using HCF × LCM = product for three numbers. It fails.
- Forgetting that 1 is neither prime nor composite.
- Writing 3 + √5 as rational because "3 is rational". It is irrational.

## Check yourself
1. Can 6ⁿ ever end with the digit 0? Why?
2. Find the LCM of 6, 72 and 120 using prime factors.
3. Show that 5 − √3 is irrational.

> **Answers:** 1) No. Ending in 0 needs a factor of 5, and 6ⁿ = 2ⁿ × 3ⁿ has none. 2) 360. 3) If 5 − √3 = r (rational), then √3 = 5 − r would be rational, which is false.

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
