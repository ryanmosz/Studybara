#!/usr/bin/env python3
"""
Create comprehensive mock course data for Studybara
Generates realistic academic content for CS 101, MATH 201, BIO 150, and HIST 201
"""

import json
import urllib.request
import urllib.error
import base64
import time
from datetime import datetime, timedelta
import random

# Supabase configuration
SUPABASE_URL = "https://hordiavathuwzaggjuwy.supabase.co"
SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhvcmRpYXZhdGh1d3phZ2dqdXd5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTA3NTc5NTksImV4cCI6MjA2NjMzMzk1OX0.I2-RxzW6hhLqGnJ1t0SPkW6IWZTXPvxZjwlOI3X9r0U"

# Test users to use
TEST_USERS = [
    {"email": "a@test.com", "password": "123456", "name": "Alice"},
    {"email": "b@test.com", "password": "123456", "name": "Bob"},
    {"email": "c@test.com", "password": "123456", "name": "Charlie"},
]

# Course data structure
COURSES = {
    "CS 101": {
        "name": "CS 101 - Intro to Programming",
        "description": "Introduction to Programming with Python",
        "documents": [
            {
                "filename": "Lecture 1 - Variables and Data Types.txt",
                "content": """CS 101: Introduction to Programming
Lecture 1: Variables and Data Types
Professor Smith

LEARNING OBJECTIVES:
- Understand what variables are and how to use them
- Learn about different data types in Python
- Practice variable assignment and type conversion

1. WHAT ARE VARIABLES?
Variables are containers for storing data values. Think of them as labeled boxes where you can store information.

Example:
name = "Alice"
age = 20
gpa = 3.85

2. DATA TYPES IN PYTHON

2.1 Numeric Types:
- int: Whole numbers (5, -3, 1000)
- float: Decimal numbers (3.14, -0.5, 2.0)

2.2 Text Type:
- str: Strings of characters ("Hello", 'Python', "123")

2.3 Boolean Type:
- bool: True or False values

3. TYPE CONVERSION
Sometimes you need to convert between types:
- int("123") → 123
- str(456) → "456"
- float("3.14") → 3.14

IMPORTANT FOR EXAM:
- Know the difference between = (assignment) and == (comparison)
- Remember that variable names are case-sensitive
- Variables must start with a letter or underscore

PRACTICE PROBLEMS:
1. Create variables for a student's name, ID, and GPA
2. Convert a string input to an integer
3. Check the type of a variable using type()

Professor Smith's Tip: "Always use descriptive variable names. 'student_grade' is better than 'sg' or 'x'."
"""
            },
            {
                "filename": "Lecture 2 - Control Flow and Loops.txt",
                "content": """CS 101: Introduction to Programming
Lecture 2: Control Flow and Loops
Professor Smith

LEARNING OBJECTIVES:
- Master if/elif/else statements
- Understand while and for loops
- Learn about break and continue statements

1. CONDITIONAL STATEMENTS

1.1 Basic if statement:
if temperature > 30:
    print("It's hot!")

1.2 if-else:
if grade >= 60:
    print("Pass")
else:
    print("Fail")

1.3 if-elif-else:
if grade >= 90:
    print("A")
elif grade >= 80:
    print("B")
elif grade >= 70:
    print("C")
else:
    print("F")

2. LOOPS

2.1 For Loops:
Used when you know how many times to repeat:

for i in range(5):
    print(i)  # Prints 0, 1, 2, 3, 4

for letter in "Python":
    print(letter)  # Prints each letter

2.2 While Loops:
Used when you don't know how many times to repeat:

count = 0
while count < 5:
    print(count)
    count += 1

3. LOOP CONTROL
- break: Exit the loop immediately
- continue: Skip to the next iteration

IMPORTANT FOR EXAM:
- Indentation matters in Python!
- range(5) generates 0,1,2,3,4 (not 5)
- Be careful with infinite loops

COMMON MISTAKES:
- Forgetting to increment counter in while loops
- Using = instead of == in conditions
- Wrong indentation

Professor Smith's Tip: "When debugging loops, add print statements to see what's happening at each iteration."
"""
            },
            {
                "filename": "Assignment 1 - Calculator Program.txt",
                "content": """CS 101: Assignment 1
Basic Calculator Program
Due: End of Week 3

OBJECTIVE:
Create a simple calculator that can perform basic arithmetic operations.

REQUIREMENTS:
1. Your program should:
   - Ask the user for two numbers
   - Ask the user to choose an operation (+, -, *, /)
   - Perform the calculation
   - Display the result

2. Error Handling:
   - Check for division by zero
   - Handle invalid input gracefully

3. Features:
   - Allow the user to perform multiple calculations
   - Ask if they want to continue after each calculation

EXAMPLE OUTPUT:
Welcome to Calculator!
Enter first number: 10
Enter second number: 5
Choose operation (+, -, *, /): +
Result: 10 + 5 = 15

Do you want to continue? (yes/no): yes

GRADING RUBRIC:
- Basic functionality (40%)
- Error handling (20%)
- Code organization (20%)
- Comments and documentation (10%)
- Extra features (10%)

HINTS:
- Use float() to convert input to numbers
- Use a while loop for the "continue" feature
- Remember to handle the division by zero case!

SUBMISSION:
Submit your .py file on Canvas by midnight on Friday.
"""
            },
            {
                "filename": "Professor Smith's Python Best Practices.txt",
                "content": """Professor Smith's Python Best Practices
(IMPORTANT FOR EXAMS AND PROJECTS)

1. NAMING CONVENTIONS
- Variables: lowercase_with_underscores
- Constants: UPPERCASE_WITH_UNDERSCORES
- Functions: lowercase_with_underscores
- Classes: CapitalizedWords

BAD: myVariable, MyFunction, my-variable
GOOD: my_variable, my_function, MY_CONSTANT

2. CODE ORGANIZATION
- Import statements at the top
- Functions defined before main code
- Main code at the bottom (or in if __name__ == "__main__")

3. COMMENTS
- Use comments to explain WHY, not WHAT
- Bad: # Increment x by 1
- Good: # Adjust for zero-based indexing

4. COMMON PYTHON IDIOMS
- Use 'if x:' instead of 'if x == True:'
- Use 'if not x:' instead of 'if x == False:'
- Use enumerate() when you need index and value

5. DEBUGGING TIPS
- Print statements are your friend
- Use descriptive variable names
- Test one thing at a time
- Read error messages carefully

6. EXAM TIPS
- I always include at least one question about:
  * Variable scope
  * Mutable vs immutable types
  * Common errors (off-by-one, infinite loops)
- Practice tracing through code by hand
- Know your data types!

Remember: "Code is read more often than it is written" - Guido van Rossum
"""
            }
        ]
    },
    "MATH 201": {
        "name": "MATH 201 - Calculus II",
        "description": "Advanced Calculus with Professor Chen",
        "documents": [
            {
                "filename": "Chapter 5 - Integration Techniques.txt",
                "content": """MATH 201: Calculus II
Chapter 5: Integration Techniques
Professor Chen

5.1 INTEGRATION BY SUBSTITUTION

The substitution method (u-substitution) is used when an integral contains a function and its derivative.

General Steps:
1. Identify a part of the integrand as u
2. Find du/dx
3. Substitute and simplify
4. Integrate with respect to u
5. Substitute back

Example 1: ∫ 2x cos(x²) dx
Let u = x², then du = 2x dx
∫ cos(u) du = sin(u) + C = sin(x²) + C

Example 2: ∫ x√(x² + 1) dx
Let u = x² + 1, then du = 2x dx
∫ (1/2)√u du = (1/3)u^(3/2) + C = (1/3)(x² + 1)^(3/2) + C

5.2 INTEGRATION BY PARTS

Formula: ∫ u dv = uv - ∫ v du

LIATE Rule for choosing u:
L - Logarithmic functions
I - Inverse trig functions
A - Algebraic functions
T - Trigonometric functions
E - Exponential functions

Example: ∫ x sin(x) dx
Let u = x (algebraic), dv = sin(x) dx
Then du = dx, v = -cos(x)
∫ x sin(x) dx = -x cos(x) - ∫ -cos(x) dx
             = -x cos(x) + sin(x) + C

KEY POINTS FOR EXAM:
- Always check your answer by differentiating
- Don't forget the +C for indefinite integrals
- Practice recognizing which technique to use

Professor Chen's Tip: "If you see a product of functions, think integration by parts. If you see a composite function with its derivative lurking nearby, think substitution."
"""
            },
            {
                "filename": "Practice Problems - Integration by Parts.txt",
                "content": """MATH 201: Practice Problems
Integration by Parts
Professor Chen

Solve the following integrals using integration by parts:

1. ∫ x e^x dx
   Solution: x e^x - e^x + C

2. ∫ x² sin(x) dx
   Solution: -x² cos(x) + 2x sin(x) + 2cos(x) + C

3. ∫ ln(x) dx
   Solution: x ln(x) - x + C

4. ∫ x² e^(2x) dx
   Solution: (1/2)x² e^(2x) - (1/2)x e^(2x) + (1/4)e^(2x) + C

5. ∫ e^x cos(x) dx
   Solution: (1/2)e^x[sin(x) + cos(x)] + C

CHALLENGE PROBLEMS:

6. ∫ x³ ln(x) dx
   Hint: Let u = ln(x), dv = x³ dx

7. ∫ sec³(x) dx
   Hint: Use integration by parts twice

8. ∫ x² arctan(x) dx
   Hint: Let u = arctan(x)

COMMON MISTAKES TO AVOID:
- Forgetting to include dx when finding v from dv
- Not simplifying before integrating
- Choosing the wrong u and dv (remember LIATE)
- Forgetting the constant of integration

EXAM STRATEGY:
These types of problems appear frequently on exams. Practice until you can recognize which technique to use immediately. Time management is key!

Office Hours: Tuesdays 2-4 PM if you need help!
"""
            },
            {
                "filename": "Study Group Notes - Taylor Series.txt",
                "content": """MATH 201: Taylor Series Study Group Notes
Compiled by Students

TAYLOR SERIES BASICS

Definition: A Taylor series represents a function as an infinite sum of terms calculated from the function's derivatives at a single point.

General Form (centered at a):
f(x) = f(a) + f'(a)(x-a) + f''(a)(x-a)²/2! + f'''(a)(x-a)³/3! + ...

MACLAURIN SERIES (Taylor series at a = 0):

1. e^x = 1 + x + x²/2! + x³/3! + x⁴/4! + ...
   Converges for all x

2. sin(x) = x - x³/3! + x⁵/5! - x⁷/7! + ...
   Converges for all x

3. cos(x) = 1 - x²/2! + x⁴/4! - x⁶/6! + ...
   Converges for all x

4. ln(1+x) = x - x²/2 + x³/3 - x⁴/4 + ...
   Converges for -1 < x ≤ 1

5. 1/(1-x) = 1 + x + x² + x³ + x⁴ + ...
   Converges for |x| < 1

FINDING TAYLOR SERIES:

Method 1: Direct computation
- Find f(a), f'(a), f''(a), etc.
- Plug into general formula

Method 2: Substitution
- Use known series and substitute

Example: Find series for e^(x²)
Since e^x = 1 + x + x²/2! + x³/3! + ...
Replace x with x²:
e^(x²) = 1 + x² + x⁴/2! + x⁶/3! + ...

Method 3: Integration/Differentiation
- Differentiate or integrate known series

RADIUS OF CONVERGENCE:

Ratio Test: lim |a(n+1)/a(n)| < 1
Root Test: lim |a(n)|^(1/n) < 1

EXAM STRATEGY:
1. Memorize the basic series (Professor Chen always asks for at least 2)
2. Practice finding radius of convergence
3. Know how to use substitution method
4. Taylor polynomial approximations are worth 10-15 points

COMMON MISTAKES:
- Forgetting factorials in denominators
- Wrong signs in alternating series
- Not checking convergence at endpoints

Quick tip from last year's exam: "If you can't find the full series, at least write the first 4 terms for partial credit!"
"""
            },
            {
                "filename": "Professor Chen's Exam Tips.txt",
                "content": """MATH 201: Professor Chen's Exam Preparation Guide

EXAM FORMAT:
- 5 integration problems (60%)
- 2 series problems (25%)
- 1 application problem (15%)
- Time: 90 minutes
- Partial credit given for correct method

INTEGRATION TECHNIQUES TO MASTER:
1. U-substitution (at least 1 problem)
2. Integration by parts (at least 1 problem)
3. Trigonometric substitution
4. Partial fractions
5. Combining techniques

SERIES TOPICS:
- Convergence tests (ratio, root, comparison)
- Taylor/Maclaurin series
- Power series and radius of convergence

STUDY STRATEGY:
Week before exam:
- Day 1-2: Review notes and examples
- Day 3-4: Practice problems from textbook
- Day 5: Old exams (available on Canvas)
- Day 6: Review mistakes
- Day 7: Light review, rest

DURING THE EXAM:
1. Read all problems first
2. Start with what you know best
3. Show ALL work for partial credit
4. Check answers when possible
5. Manage your time (about 15 min per problem)

FORMULA SHEET:
You may bring one 3x5 index card with formulas (both sides)

COMMON ERRORS I SEE:
- Arithmetic mistakes (check your algebra!)
- Forgetting +C on indefinite integrals
- Wrong limits on definite integrals
- Not simplifying final answers

Remember: "Mathematics is not about numbers, equations, computations, or algorithms: it is about understanding." - William Paul Thurston

Good luck! 加油! (Jiāyóu!)
"""
            }
        ]
    },
    "BIO 150": {
        "name": "BIO 150 - Cell Biology",
        "description": "Cellular and Molecular Biology",
        "documents": [
            {
                "filename": "Lecture 8 - Cell Division and Mitosis.txt",
                "content": """BIO 150: Cell Biology
Lecture 8: Cell Division and Mitosis
Dr. Garcia

OBJECTIVES:
- Understand the cell cycle phases
- Learn the stages of mitosis
- Identify checkpoints and regulation

THE CELL CYCLE

1. INTERPHASE (90% of cycle)
   G1 Phase (Gap 1):
   - Cell growth
   - Organelle duplication
   - Normal metabolic activities
   
   S Phase (Synthesis):
   - DNA replication
   - Centrosome duplication
   
   G2 Phase (Gap 2):
   - Continued growth
   - Protein synthesis
   - Preparation for mitosis

2. M PHASE (MITOSIS + CYTOKINESIS)

STAGES OF MITOSIS:

1. PROPHASE
   - Chromatin condenses into chromosomes
   - Nuclear envelope breaks down
   - Spindle apparatus forms
   - Centrosomes migrate to poles

2. METAPHASE
   - Chromosomes align at cell equator
   - Spindle checkpoint active
   - Each chromosome attached to both poles

3. ANAPHASE
   - Sister chromatids separate
   - Move to opposite poles
   - Cell elongates

4. TELOPHASE
   - Nuclear envelopes reform
   - Chromosomes decondense
   - Spindle apparatus disassembles

5. CYTOKINESIS
   - Animal cells: cleavage furrow
   - Plant cells: cell plate formation

CELL CYCLE CHECKPOINTS:
1. G1/S checkpoint (Start/Restriction point)
2. G2/M checkpoint
3. Spindle checkpoint (M checkpoint)

KEY PROTEINS:
- Cyclins and CDKs
- p53 (tumor suppressor)
- Rb protein

EXAM FOCUS:
- Know the order of phases
- Understand what happens in each stage
- Be able to identify stages from microscope images
- Checkpoint regulation is always tested!

Dr. Garcia's Memory Trick: "PMAT" - Prophase, Metaphase, Anaphase, Telophase
"""
            },
            {
                "filename": "Lab Report Guidelines.txt",
                "content": """BIO 150: Lab Report Guidelines
Dr. Garcia

FORMAT REQUIREMENTS:
- 12-point Times New Roman font
- Double-spaced
- 1-inch margins
- APA citations
- 5-7 pages typical length

SECTIONS:

1. TITLE PAGE
   - Descriptive title
   - Your name
   - Lab section
   - Date

2. ABSTRACT (150-200 words)
   - Brief overview of entire report
   - Include purpose, methods, results, conclusions
   - Write this LAST

3. INTRODUCTION (1-2 pages)
   - Background information
   - Scientific context
   - Hypothesis clearly stated
   - Objectives of experiment

4. METHODS (1 page)
   - Written in past tense
   - Detailed enough to replicate
   - Include materials used
   - Don't copy from lab manual

5. RESULTS (1-2 pages)
   - Present data objectively
   - Include tables and figures
   - Reference all visuals in text
   - No interpretation here

6. DISCUSSION (2-3 pages)
   - Interpret your results
   - Compare to expected outcomes
   - Discuss sources of error
   - Suggest improvements
   - Connect to broader concepts

7. REFERENCES
   - At least 3 peer-reviewed sources
   - Proper APA format
   - No Wikipedia!

GRADING RUBRIC:
- Scientific accuracy (30%)
- Data presentation (20%)
- Analysis and discussion (25%)
- Writing quality (15%)
- Format and citations (10%)

COMMON MISTAKES:
- Copying introduction from lab manual
- Including raw data sheets
- Discussing results in Results section
- Poor figure captions
- Plagiarism (automatic F)

DUE: One week after lab completion
Late penalty: 10% per day

Dr. Garcia's Tip: "Start early! Good science writing takes time and multiple drafts."
"""
            },
            {
                "filename": "Practice Quiz - Cellular Respiration.txt",
                "content": """BIO 150: Practice Quiz - Cellular Respiration
Dr. Garcia

Instructions: Answer all questions. This mirrors the format of the actual exam.

1. What is the overall equation for cellular respiration?
   Answer: C6H12O6 + 6O2 → 6CO2 + 6H2O + ATP

2. List the three main stages of cellular respiration and their locations:
   Answer:
   - Glycolysis (cytoplasm)
   - Krebs Cycle/Citric Acid Cycle (mitochondrial matrix)
   - Electron Transport Chain (inner mitochondrial membrane)

3. How many ATP molecules are produced from one glucose molecule?
   Answer: 36-38 ATP (theoretical maximum)
   - Glycolysis: 2 ATP (net)
   - Krebs Cycle: 2 ATP
   - ETC: 32-34 ATP

4. What is the role of oxygen in cellular respiration?
   Answer: Final electron acceptor in the electron transport chain

5. Compare aerobic vs anaerobic respiration:
   Answer:
   - Aerobic: Uses oxygen, produces 36-38 ATP, complete oxidation
   - Anaerobic: No oxygen, produces 2 ATP, fermentation occurs

6. What are the products of glycolysis?
   Answer: 2 pyruvate, 2 ATP (net), 2 NADH

7. Explain chemiosmosis:
   Answer: Process where ATP is produced using the proton gradient created by the electron transport chain. Protons flow through ATP synthase.

8. What happens to pyruvate before entering the Krebs cycle?
   Answer: Oxidative decarboxylation - converted to acetyl-CoA, releases CO2, produces NADH

9. Name three electron carriers in cellular respiration:
   Answer: NAD+/NADH, FAD/FADH2, Cytochrome C

10. Why is cellular respiration considered more efficient than fermentation?
    Answer: Complete oxidation of glucose yields much more ATP (38 vs 2)

ESSAY QUESTION (10 points):
Explain how the structure of the mitochondrion is adapted for cellular respiration. Include the importance of the cristae and compartmentalization.

KEY POINTS FOR ESSAY:
- Double membrane creates compartments
- Cristae increase surface area for ETC
- Matrix contains Krebs cycle enzymes
- Inner membrane impermeable to protons
- Intermembrane space for proton gradient

Dr. Garcia's Note: "This represents about 25% of Exam 2. Know these processes cold!"
"""
            },
            {
                "filename": "Study Guide - Cell Organelles.txt",
                "content": """BIO 150: Cell Organelles Study Guide
For Exam 2

MUST-KNOW ORGANELLES:

1. NUCLEUS
   Function: Houses DNA, controls cell activities
   Structure: Double membrane with nuclear pores
   Key fact: Contains nucleolus for ribosome synthesis

2. MITOCHONDRIA
   Function: ATP production (cellular respiration)
   Structure: Double membrane, inner membrane folded into cristae
   Key fact: Has its own DNA and ribosomes

3. ENDOPLASMIC RETICULUM (ER)
   Rough ER:
   - Has ribosomes attached
   - Protein synthesis and modification
   
   Smooth ER:
   - No ribosomes
   - Lipid synthesis, detoxification

4. GOLGI APPARATUS
   Function: Protein modification and packaging
   Structure: Stack of flattened membrane sacs
   Key fact: Has cis (receiving) and trans (shipping) faces

5. LYSOSOMES
   Function: Digestion of materials
   Structure: Membrane-bound sacs with enzymes
   Key fact: pH ~5 (acidic)

6. PEROXISOMES
   Function: Break down fatty acids, detoxify
   Key fact: Produce and break down H2O2

7. RIBOSOMES
   Function: Protein synthesis
   Types: Free (cytoplasm) vs bound (ER)
   Composition: rRNA and proteins

PLANT-SPECIFIC:

8. CHLOROPLASTS
   Function: Photosynthesis
   Structure: Double membrane, contains thylakoids
   Key fact: Also has its own DNA

9. CELL WALL
   Function: Support and protection
   Composition: Cellulose in plants

10. CENTRAL VACUOLE
    Function: Storage, maintain turgor pressure
    Can occupy 90% of plant cell volume

EXAM TIPS:
- Know structure AND function
- Be able to identify in electron micrographs
- Understand how organelles work together
- Plant vs animal cell differences always tested!

PRACTICE: Draw and label a cell with all organelles!
"""
            }
        ]
    },
    "HIST 201": {
        "name": "HIST 201 - American History",
        "description": "American History 1865-Present",
        "documents": [
            {
                "filename": "Lecture Notes - Reconstruction Era.txt",
                "content": """HIST 201: American History 1865-Present
Lecture: The Reconstruction Era (1865-1877)
Professor Johnson

KEY QUESTIONS:
- How do we rebuild the nation after civil war?
- What is the status of former slaves?
- How do we readmit Confederate states?

PRESIDENTIAL RECONSTRUCTION (1865-1867)

Lincoln's 10% Plan:
- 10% of voters take loyalty oath
- State could form new government
- Lenient approach

Johnson's Plan:
- Similar to Lincoln's
- Pardoned many Confederates
- Allowed Black Codes

Black Codes:
- Restricted freedom of former slaves
- Vagrancy laws
- Labor contracts required
- No voting rights

RADICAL RECONSTRUCTION (1867-1877)

Congressional Response:
- Reconstruction Acts of 1867
- Divided South into 5 military districts
- Required new state constitutions
- Ratification of 14th Amendment

CONSTITUTIONAL AMENDMENTS:
13th Amendment (1865): Abolished slavery
14th Amendment (1868): Birthright citizenship, equal protection
15th Amendment (1870): Voting rights regardless of race

KEY LEGISLATION:
- Freedmen's Bureau (1865)
- Civil Rights Act (1866)
- Enforcement Acts (1870-71)

RECONSTRUCTION GOVERNMENTS:
- African Americans in political office
- Public school systems established
- Infrastructure improvements

RESISTANCE AND BACKLASH:
- Ku Klux Klan formation (1865)
- Violence and intimidation
- "Redeemer" governments

END OF RECONSTRUCTION:
- Compromise of 1877
- Withdrawal of federal troops
- "Home rule" for South

EXAM FOCUS:
- Know all three amendments
- Understand different phases
- Be able to evaluate success/failure
- Primary source analysis skills

Professor Johnson's View: "Reconstruction was America's first attempt at interracial democracy - understanding why it failed helps us understand modern civil rights movements."
"""
            },
            {
                "filename": "Primary Sources - Great Depression.txt",
                "content": """HIST 201: Primary Sources - The Great Depression
Compiled by Professor Johnson

DOCUMENT 1: Letter to President Roosevelt (1934)
"Dear Mr. President,
I am a farmer from Oklahoma. We haven't seen rain in months. The dust storms have buried our fences. My children are hungry. We heard about your New Deal. Can you help us? We are good people who just want to work.
Sincerely,
James Mitchell"

DOCUMENT 2: Dorothea Lange's Notes (1936)
"Nipomo, California. Destitute pea pickers living in tent. Mother of seven children. Age thirty-two. Father native Californian. Been in California fifteen years. 'We just existed,' she said. 'If you die, you're dead, that's all.'"

DOCUMENT 3: Bank Run Account (Detroit, 1933)
"The line stretched around the block. Everyone wanted their money. Mrs. Peterson fainted waiting. By noon, the bank closed its doors. Our life savings - gone."

DOCUMENT 4: WPA Worker Testimony (1937)
"The WPA gave me dignity. I'm not asking for charity. I'm working - building bridges, painting murals. My kids can hold their heads high. Their father has a job."

DOCUMENT 5: Unemployment Statistics
1929: 3.2%
1930: 8.7%
1931: 15.9%
1932: 23.6%
1933: 24.9% (peak)

DOCUMENT 6: FDR's First Inaugural (March 4, 1933)
"The only thing we have to fear is fear itself—nameless, unreasoning, unjustified terror which paralyzes needed efforts to convert retreat into advance."

ANALYSIS QUESTIONS:
1. What do these sources reveal about daily life?
2. How do different perspectives emerge?
3. What role did government play?
4. Compare urban vs rural experiences

EXAM TIP: Be able to contextualize these sources within broader New Deal policies.
"""
            },
            {
                "filename": "Timeline - 20th Century Events.txt",
                "content": """HIST 201: Key Events Timeline - 20th Century America
Professor Johnson

PROGRESSIVE ERA (1900-1920)
1901 - Theodore Roosevelt becomes President
1906 - Pure Food and Drug Act
1913 - 16th Amendment (income tax), 17th Amendment (direct election of senators)
1919 - 18th Amendment (Prohibition)
1920 - 19th Amendment (women's suffrage)

THE ROARING TWENTIES (1920-1929)
1920 - First commercial radio broadcast
1925 - Scopes Trial
1927 - Lindbergh flies Atlantic
1929 - Stock Market Crash (October 29)

THE GREAT DEPRESSION (1929-1941)
1932 - FDR elected
1933 - New Deal begins, Bank Holiday
1935 - Social Security Act, Wagner Act
1937 - "Roosevelt Recession"
1941 - Pearl Harbor (December 7)

WORLD WAR II (1941-1945)
1942 - Japanese internment begins
1944 - D-Day (June 6), GI Bill passed
1945 - Atomic bombs dropped, UN founded

EARLY COLD WAR (1945-1960)
1947 - Truman Doctrine, Marshall Plan
1948 - Berlin Airlift
1950 - Korean War begins
1954 - Brown v. Board of Education
1955 - Montgomery Bus Boycott
1957 - Little Rock Nine, Sputnik

THE SIXTIES (1960-1970)
1960 - JFK elected, Sit-ins begin
1961 - Freedom Rides, Bay of Pigs
1962 - Cuban Missile Crisis
1963 - March on Washington, JFK assassinated
1964 - Civil Rights Act, Gulf of Tonkin
1965 - Voting Rights Act, Vietnam escalation
1968 - MLK and RFK assassinated, Tet Offensive
1969 - Moon landing, Woodstock

SEVENTIES & EIGHTIES (1970-1989)
1972 - Watergate break-in
1973 - Roe v. Wade, Oil Crisis
1974 - Nixon resigns
1979 - Iran Hostage Crisis
1980 - Reagan elected
1987 - Iran-Contra hearings
1989 - Fall of Berlin Wall

THE NINETIES & BEYOND (1990-2000)
1991 - Gulf War, Soviet Union collapses
1992 - LA Riots
1995 - Oklahoma City bombing
1998 - Clinton impeachment
1999 - Columbine shooting
2000 - Bush v. Gore

EXAM FOCUS:
- Know dates for major legislation
- Understand cause-and-effect relationships
- Be able to place events in broader context
- Connect domestic and foreign policy

Professor Johnson's Tip: "Don't just memorize dates - understand how events connect to each other. Every cause has an effect, every effect becomes a cause."
"""
            },
            {
                "filename": "Essay Prompt - Civil Rights Movement.txt",
                "content": """HIST 201: Essay Assignment
The Civil Rights Movement (1954-1968)
Professor Johnson

PROMPT:
Analyze the strategies and effectiveness of the Civil Rights Movement from Brown v. Board of Education (1954) to the assassination of Martin Luther King Jr. (1968). Consider both the successes and limitations of the movement.

REQUIREMENTS:
- 5-7 pages, double-spaced
- Minimum 8 sources (at least 3 primary)
- Chicago style citations
- Due: End of Week 10

SUGGESTED STRUCTURE:

1. INTRODUCTION
   - Hook with compelling moment/quote
   - Clear thesis statement
   - Preview main arguments

2. LEGAL STRATEGY
   - Brown v. Board (1954)
   - NAACP's approach
   - Limitations of court decisions

3. DIRECT ACTION
   - Montgomery Bus Boycott
   - Sit-ins and Freedom Rides
   - Birmingham Campaign
   - March on Washington

4. LEGISLATIVE VICTORIES
   - Civil Rights Act of 1964
   - Voting Rights Act of 1965
   - Fair Housing Act of 1968

5. INTERNAL DIVISIONS
   - MLK vs Malcolm X
   - SNCC's evolution
   - Black Power movement

6. CONCLUSION
   - Assess overall impact
   - Continuing struggles
   - Historical significance

GRADING CRITERIA:
- Thesis and argument (25%)
- Use of evidence (25%)
- Historical analysis (25%)
- Writing and citations (25%)

STRONG ESSAYS WILL:
- Use specific examples
- Include multiple perspectives
- Address counterarguments
- Connect to broader themes

AVOID:
- Presentism (judging by today's standards)
- Oversimplification
- Lack of evidence
- Poor organization

Professor Johnson's Tip: "Start with primary sources - let the voices of the participants guide your analysis."
"""
            }
        ]
    }
}

def make_request(method, url, data=None, headers=None):
    """Make HTTP request using urllib"""
    if headers is None:
        headers = {
            "apikey": SUPABASE_ANON_KEY,
            "Content-Type": "application/json",
            "Accept": "application/json",
            "Prefer": "return=representation"  # Ensure Supabase returns created objects
        }
    
    request_data = None
    if data and method != "GET":
        request_data = json.dumps(data).encode('utf-8')
    
    req = urllib.request.Request(url, data=request_data, headers=headers, method=method)
    
    try:
        with urllib.request.urlopen(req) as response:
            response_data = response.read().decode('utf-8')
            return json.loads(response_data) if response_data else {}
    except urllib.error.HTTPError as e:
        error_body = e.read().decode('utf-8')
        print(f"HTTP {e.code}: {error_body}")
        return None

def sign_in_user(email, password):
    """Sign in a user and get their token"""
    result = make_request("POST", f"{SUPABASE_URL}/auth/v1/token?grant_type=password", {
        "email": email,
        "password": password
    })
    
    if result and result.get("access_token"):
        return result["access_token"], result["user"]["id"]
    return None, None

def create_or_get_group(name, description, creator_token, creator_id):
    """Create a group or get existing one"""
    headers = {
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": f"Bearer {creator_token}",
        "Content-Type": "application/json"
    }
    
    # Check if group exists
    existing = make_request("GET", 
                          f"{SUPABASE_URL}/rest/v1/groups?name=eq.{urllib.parse.quote(name)}", 
                          headers=headers)
    
    if existing and len(existing) > 0:
        print(f"  → Using existing group: {name}")
        return existing[0]["id"]
    
    # Create new group
    result = make_request("POST", f"{SUPABASE_URL}/rest/v1/groups", {
        "name": name,
        "description": description,
        "is_direct_message": False,
        "created_by": creator_id
    }, headers=headers)
    
    if result:
        # Handle both single object and array responses
        if isinstance(result, list):
            if len(result) > 0:
                group_id = result[0]["id"]
            else:
                print(f"  ❌ Empty result creating group")
                return None
        else:
            group_id = result.get("id")
            if not group_id:
                print(f"  ❌ No ID in result: {result}")
                return None
        
        # Add creator as admin
        member_result = make_request("POST", f"{SUPABASE_URL}/rest/v1/group_members", {
            "group_id": group_id,
            "user_id": creator_id,
            "is_admin": True
        }, headers=headers)
        
        print(f"  → Created new group: {name}")
        return group_id
    else:
        print(f"  ❌ No result from group creation")
    
    return None

def add_members_to_group(group_id, member_ids, admin_token):
    """Add members to a group"""
    headers = {
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": f"Bearer {admin_token}",
        "Content-Type": "application/json"
    }
    
    for member_id in member_ids:
        # Check if already member
        existing = make_request("GET", 
                              f"{SUPABASE_URL}/rest/v1/group_members?group_id=eq.{group_id}&user_id=eq.{member_id}",
                              headers=headers)
        
        if not existing or len(existing) == 0:
            make_request("POST", f"{SUPABASE_URL}/rest/v1/group_members", {
                "group_id": group_id,
                "user_id": member_id,
                "is_admin": False
            }, headers=headers)

def upload_document(group_id, user_id, filename, content, token):
    """Upload a document to a group"""
    headers = {
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
        "Prefer": "return=representation"
    }
    
    # First, create storage object (mock - in real app this would upload to storage)
    file_path = f"documents/{group_id}/{int(time.time())}_{filename.replace(' ', '_')}"
    
    # Create document record - we'll store content in description for now
    # In production, this would be stored in Supabase Storage and content would be in vector embeddings
    result = make_request("POST", f"{SUPABASE_URL}/rest/v1/documents", {
        "group_id": group_id,
        "uploaded_by": user_id,
        "filename": filename,
        "file_url": file_path,
        "description": f"{filename}\n\n{content[:500]}...",  # Store preview in description
        "file_size": len(content.encode('utf-8'))
    }, headers=headers)
    
    if result:
        # For testing, we'll also create a message with the full content
        # This simulates what would happen after OCR processing
        doc_id = result[0]["id"] if isinstance(result, list) else result.get("id")
        if doc_id:
            # Create a document message with the content
            make_request("POST", f"{SUPABASE_URL}/rest/v1/messages", {
                "group_id": group_id,
                "sender_id": user_id,
                "content_type": "document",
                "document_id": doc_id,
                "text_content": f"📄 Uploaded: {filename}\n\n{content}"  # Full content in message
            }, headers=headers)
    
    return result is not None

def create_sample_messages(group_id, user_ids, tokens):
    """Create some sample messages in the group"""
    headers_0 = {
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": f"Bearer {tokens[0]}",
        "Content-Type": "application/json"
    }
    
    messages = [
        {"sender": 0, "text": "Hey everyone! Who's ready for the midterm? 📚"},
        {"sender": 1, "text": "I've been reviewing the lecture notes. The professor said integration by parts will definitely be on it"},
        {"sender": 2, "text": "Thanks for the heads up! Anyone want to form a study group?"},
        {"sender": 0, "text": "Yes! I'm free tomorrow afternoon if anyone wants to meet at the library"},
        {"sender": 1, "text": "Count me in! I'll bring my practice problems"},
    ]
    
    for msg in messages[:3]:  # Only create first 3 messages
        headers = {
            "apikey": SUPABASE_ANON_KEY,
            "Authorization": f"Bearer {tokens[msg['sender']]}",
            "Content-Type": "application/json"
        }
        
        make_request("POST", f"{SUPABASE_URL}/rest/v1/messages", {
            "group_id": group_id,
            "sender_id": user_ids[msg["sender"]],
            "content_type": "text",
            "text_content": msg["text"]
        }, headers=headers)
        
        time.sleep(0.5)  # Small delay between messages

def main():
    print("🎓 Creating Comprehensive Mock Course Data for Studybara")
    print("="*60)
    
    # Sign in test users
    user_tokens = []
    user_ids = []
    
    for user in TEST_USERS:
        token, user_id = sign_in_user(user["email"], user["password"])
        if token:
            user_tokens.append(token)
            user_ids.append(user_id)
            print(f"✅ Signed in: {user['name']} ({user['email']})")
        else:
            print(f"❌ Failed to sign in: {user['email']}")
            return
    
    if len(user_tokens) < 3:
        print("❌ Need at least 3 users signed in")
        return
    
    print("\n📚 Creating Course Groups and Content...")
    print("-"*60)
    
    # Process each course
    for course_code, course_data in COURSES.items():
        print(f"\n{course_code}:")
        
        # Create or get group
        group_id = create_or_get_group(
            course_data["name"],
            course_data["description"],
            user_tokens[0],
            user_ids[0]
        )
        
        if not group_id:
            print(f"❌ Failed to create group for {course_code}")
            continue
        
        # Add all test users to the group
        add_members_to_group(group_id, user_ids[1:], user_tokens[0])
        print(f"  → Added {len(user_ids)} members")
        
        # Upload documents with different users
        uploaded = 0
        for i, doc in enumerate(course_data["documents"]):
            user_idx = i % len(user_ids)  # Rotate through users
            if upload_document(group_id, user_ids[user_idx], doc["filename"], 
                             doc["content"], user_tokens[user_idx]):
                uploaded += 1
                print(f"  → Uploaded: {doc['filename']}")
            else:
                print(f"  ❌ Failed: {doc['filename']}")
        
        print(f"  → Total documents: {uploaded}/{len(course_data['documents'])}")
        
        # Add some messages
        create_sample_messages(group_id, user_ids, user_tokens)
        print(f"  → Added sample messages")
    
    print("\n" + "="*60)
    print("🎉 Mock course data creation complete!")
    print("\nWhat was created:")
    print("- 4 course groups with realistic names")
    print("- 16 academic documents with substantial content")
    print("- Sample messages in each group")
    print("- Documents distributed among different users")
    print("\n✨ Ready for testing RAG features!")
    print("\nTest with:")
    print("- Login: a@test.com / 123456")
    print("- Navigate to any course group")
    print("- Try the Assistant tab for Q&A")
    print("- Generate study guides from documents")

if __name__ == "__main__":
    main() 