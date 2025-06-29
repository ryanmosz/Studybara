#!/usr/bin/env node

/**
 * Upload document files to Supabase storage
 * This script uploads the actual text files for documents that exist in the database
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
);

// Document templates - comprehensive content for all course materials
const documentTemplates = {
  // CS 101 Documents
  'Lecture 1 - Variables and Data Types.txt': `CS 101: Introduction to Computer Science
Lecture 1 - Variables and Data Types
Professor Smith
Date: Week 1

Learning Objectives:
- Understand what variables are and how they store data
- Learn about different data types in Python
- Master type conversion and type checking
- Apply best practices for variable naming

1. Introduction to Variables
A variable is a named storage location in computer memory that holds a value. Think of it as a labeled box where you can store information that your program can use and modify.

In Python, creating a variable is simple:
name = "Alice"
age = 21
gpa = 3.85
is_student = True

Key Concepts:
- Variables are created when you first assign a value to them
- Python is dynamically typed (you don't need to declare the type)
- Variable names should be descriptive and follow conventions

2. Data Types in Python

2.1 Numeric Types
- int: Whole numbers (e.g., 42, -17, 0)
- float: Decimal numbers (e.g., 3.14, -0.5, 2.0)
- complex: Complex numbers (e.g., 3+4j)

Examples:
count = 10              # int
temperature = 98.6      # float
score = 100.0          # float (even though it's a whole number)

2.2 String Type (str)
Strings are sequences of characters enclosed in quotes.
- Single quotes: 'Hello'
- Double quotes: "World"
- Triple quotes: '''Multi-line
                   string'''

String operations:
greeting = "Hello, " + "World!"  # Concatenation
repeated = "Ha" * 3              # Repetition: "HaHaHa"
length = len(greeting)           # Get length

2.3 Boolean Type (bool)
Represents True or False values.
is_valid = True
has_error = False
result = 5 > 3  # True

2.4 None Type
Represents the absence of a value.
result = None

3. Type Conversion (Type Casting)

Implicit conversion (Python does automatically):
x = 5      # int
y = 2.5    # float
z = x + y  # Result is 7.5 (float)

Explicit conversion (you specify):
str_num = "123"
int_num = int(str_num)      # Convert string to int
float_num = float(str_num)  # Convert string to float

age = 21
age_str = str(age)          # Convert int to string

Common conversion functions:
- int(): Convert to integer
- float(): Convert to float
- str(): Convert to string
- bool(): Convert to boolean

4. Type Checking

Use type() to check a variable's type:
x = 42
print(type(x))  # <class 'int'>

Use isinstance() to check if a variable is of a certain type:
if isinstance(x, int):
    print("x is an integer")

5. Variable Naming Conventions

Rules:
- Must start with letter or underscore
- Can contain letters, numbers, underscores
- Case sensitive (age and Age are different)
- Cannot use Python keywords (if, for, while, etc.)

Best Practices:
- Use descriptive names: user_age not a
- Use snake_case for variables: student_name
- Use UPPER_CASE for constants: MAX_SCORE = 100
- Avoid single letters except for counters (i, j)

6. Common Pitfalls and Solutions

Pitfall 1: Type mismatch in operations
# Wrong:
age = "21"
next_year = age + 1  # TypeError!

# Correct:
age = "21"
next_year = int(age) + 1

Pitfall 2: Using reserved keywords
# Wrong:
class = "CS101"  # SyntaxError!

# Correct:
class_name = "CS101"

Practice Problems:
1. Create variables of each data type
2. Convert a string "3.14" to a float and multiply by 2
3. Check the type of different variables
4. Create meaningful variable names for a student record system

Summary:
- Variables store data in named memory locations
- Python has several built-in data types
- Type conversion allows changing between types
- Good naming conventions improve code readability`,

  'Lecture 2 - Control Flow and Loops.txt': `CS 101: Introduction to Computer Science
Lecture 2 - Control Flow and Loops
Professor Smith
Date: Week 2

Learning Objectives:
- Master conditional statements (if/elif/else)
- Understand comparison and logical operators
- Implement for loops and while loops
- Recognize when to use each type of loop
- Avoid common loop pitfalls

1. Conditional Statements

1.1 The if Statement
The if statement allows your program to make decisions:

temperature = 75
if temperature > 70:
    print("It's warm outside!")
    print("Perfect weather for a walk")

Key points:
- Condition must evaluate to True or False
- Indentation defines the code block
- Multiple statements can be in the block

1.2 The if-else Statement
Provides an alternative path when condition is False:

age = 17
if age >= 18:
    print("You can vote")
else:
    print("Too young to vote")
    print(f"Wait {18 - age} more years")

1.3 The if-elif-else Chain
For multiple conditions:

score = 85
if score >= 90:
    grade = 'A'
elif score >= 80:
    grade = 'B'
elif score >= 70:
    grade = 'C'
elif score >= 60:
    grade = 'D'
else:
    grade = 'F'
print(f"Your grade is: {grade}")

Important: Only the first True condition executes!

2. Comparison Operators

==  Equal to
!=  Not equal to
>   Greater than
<   Less than
>=  Greater than or equal to
<=  Less than or equal to

Examples:
x = 10
y = 20
print(x == y)   # False
print(x != y)   # True
print(x < y)    # True

3. Logical Operators

and: Both conditions must be True
or:  At least one condition must be True
not: Reverses the boolean value

Examples:
age = 25
has_license = True

# Can drive if 16+ AND has license
if age >= 16 and has_license:
    print("You can drive")

# Student discount if under 25 OR has student ID
if age < 25 or has_student_id:
    print("You get a discount")

# Not operator
is_weekend = False
if not is_weekend:
    print("It's a weekday")

4. For Loops

4.1 Looping over a range
# Print numbers 0-4
for i in range(5):
    print(i)

# Print numbers 1-10
for i in range(1, 11):
    print(i)

# Count by 2s from 0 to 10
for i in range(0, 11, 2):
    print(i)  # 0, 2, 4, 6, 8, 10

4.2 Looping over collections
fruits = ["apple", "banana", "orange"]
for fruit in fruits:
    print(f"I like {fruit}")

# With index
for index, fruit in enumerate(fruits):
    print(f"{index}: {fruit}")

4.3 Nested loops
for i in range(3):
    for j in range(3):
        print(f"({i}, {j})", end=" ")
    print()  # New line

5. While Loops

Continues while condition is True:

count = 0
while count < 5:
    print(count)
    count += 1

Interactive example:
password = "python123"
attempt = ""
while attempt != password:
    attempt = input("Enter password: ")
    if attempt != password:
        print("Wrong password, try again")
print("Access granted!")

6. Loop Control Statements

6.1 break - Exit the loop early
for i in range(10):
    if i == 5:
        break
    print(i)  # Prints 0-4

6.2 continue - Skip to next iteration
for i in range(5):
    if i == 2:
        continue
    print(i)  # Prints 0, 1, 3, 4

6.3 else with loops (Python special feature)
for i in range(5):
    if i == 10:  # Never True
        break
else:
    print("Loop completed normally")

7. Common Patterns and Best Practices

Pattern 1: Accumulator
total = 0
for num in [1, 2, 3, 4, 5]:
    total += num
print(f"Sum: {total}")

Pattern 2: Finding maximum/minimum
numbers = [45, 23, 67, 12, 89, 34]
max_num = numbers[0]
for num in numbers:
    if num > max_num:
        max_num = num
print(f"Maximum: {max_num}")

Pattern 3: Filtering
numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
evens = []
for num in numbers:
    if num % 2 == 0:
        evens.append(num)
print(f"Even numbers: {evens}")

8. Common Pitfalls

Pitfall 1: Infinite loops
# Wrong:
x = 1
while x > 0:
    print(x)
    # Forgot to change x!

# Correct:
x = 5
while x > 0:
    print(x)
    x -= 1

Pitfall 2: Off-by-one errors
# Wrong (if you want 1-10):
for i in range(10):
    print(i)  # Prints 0-9

# Correct:
for i in range(1, 11):
    print(i)  # Prints 1-10

Practice Exercises:
1. Write a program that prints all multiples of 3 between 1 and 30
2. Create a number guessing game using a while loop
3. Find the factorial of a number using a for loop
4. Print a triangle pattern using nested loops

Summary:
- if/elif/else allows branching logic
- Comparison and logical operators create conditions
- for loops are best for known iterations
- while loops are best for unknown iterations
- break and continue provide loop control`,

  'Assignment 1 - Calculator Program.txt': `CS 101: Introduction to Computer Science
Assignment 1 - Building a Calculator Program
Professor Smith
Due: End of Week 2
Points: 100

Objectives:
- Apply knowledge of variables and data types
- Implement control flow with if/elif/else statements
- Handle user input and type conversion
- Practice error handling and edge cases
- Write clean, well-documented code

Assignment Description:
Create a Python calculator program that performs basic arithmetic operations. Your calculator should be user-friendly, handle errors gracefully, and continue running until the user chooses to exit.

Requirements:

1. Basic Operations (40 points)
Your calculator must support:
- Addition (+)
- Subtraction (-)
- Multiplication (*)
- Division (/)
- Exponentiation (**)
- Modulo (%)

2. User Interface (20 points)
- Display a welcome message
- Show a menu of available operations
- Prompt user for operation choice
- Prompt user for two numbers
- Display the result clearly
- Ask if user wants to perform another calculation

3. Error Handling (20 points)
- Handle division by zero
- Handle invalid operation choices
- Handle non-numeric input
- Display helpful error messages

4. Code Quality (20 points)
- Use meaningful variable names
- Include comments explaining complex logic
- Follow Python naming conventions
- Organize code into logical sections

Sample Run:
\`\`\`
Welcome to Python Calculator!

Available operations:
1. Addition (+)
2. Subtraction (-)
3. Multiplication (*)
4. Division (/)
5. Exponentiation (**)
6. Modulo (%)
7. Exit

Choose an operation (1-7): 1
Enter first number: 10.5
Enter second number: 5
Result: 10.5 + 5.0 = 15.5

Would you like to perform another calculation? (yes/no): yes

Choose an operation (1-7): 4
Enter first number: 10
Enter second number: 0
Error: Cannot divide by zero!

Would you like to perform another calculation? (yes/no): no
Thank you for using Python Calculator!
\`\`\`

Starter Code:
\`\`\`python
# Calculator Program
# Your Name
# Date

def main():
    # Welcome message
    print("Welcome to Python Calculator!")
    print()
    
    # Main calculator loop
    while True:
        # Show menu
        show_menu()
        
        # Get operation choice
        # TODO: Implement this
        
        # Get numbers from user
        # TODO: Implement this
        
        # Perform calculation
        # TODO: Implement this
        
        # Display result
        # TODO: Implement this
        
        # Ask to continue
        # TODO: Implement this

def show_menu():
    """Display the calculator menu"""
    print("Available operations:")
    print("1. Addition (+)")
    # TODO: Complete the menu

# Run the program
if __name__ == "__main__":
    main()
\`\`\`

Hints:
- Use float() for number input to handle decimals
- Use a try-except block for error handling
- Consider using a dictionary to map operation choices
- Test edge cases like very large numbers, negative numbers

Grading Rubric:
- Correct calculations: 40 points
- User interface: 20 points
- Error handling: 20 points
- Code quality: 20 points

Extra Credit (10 points):
Add these advanced features:
- Square root operation
- Memory function (store/recall)
- History of last 5 calculations

Submission Instructions:
1. Name your file: lastname_firstname_calculator.py
2. Include your name and date in comments at the top
3. Submit via Canvas by 11:59 PM on the due date
4. Late submissions: -10% per day

Academic Integrity:
This is an individual assignment. You may discuss concepts with classmates, but all code must be your own. Cite any resources used.`,

  "Professor Smith's Python Best Practices.txt": `Professor Smith's Python Best Practices
CS 101 - Introduction to Computer Science

These guidelines will help you write clean, maintainable, and Pythonic code throughout this course and your programming career.

1. Code Style and Formatting

1.1 Follow PEP 8
PEP 8 is Python's official style guide. Key points:
- Use 4 spaces for indentation (not tabs)
- Limit lines to 79 characters
- Use blank lines to separate functions and classes
- Put imports at the top of the file

1.2 Naming Conventions
Variables and functions: snake_case
  student_name = "Alice"
  def calculate_average(scores):

Constants: UPPER_CASE
  MAX_STUDENTS = 30
  DEFAULT_GRADE = 0

Classes: PascalCase
  class StudentRecord:

Private attributes: Leading underscore
  _internal_id = 12345

2. Variable Best Practices

2.1 Use Descriptive Names
# Bad:
x = 5
y = x * 2

# Good:
hours_worked = 5
total_pay = hours_worked * HOURLY_RATE

2.2 Avoid Magic Numbers
# Bad:
if score >= 90:
    grade = 'A'

# Good:
A_THRESHOLD = 90
if score >= A_THRESHOLD:
    grade = 'A'

2.3 Initialize Variables Close to First Use
# Bad:
total = 0
count = 0
# ... 50 lines of code ...
for item in items:
    total += item
    count += 1

# Good:
# ... other code ...
total = 0
count = 0
for item in items:
    total += item
    count += 1

3. Function Best Practices

3.1 Keep Functions Small and Focused
Each function should do one thing well:

# Bad:
def process_student_data(students):
    # Calculate grades
    # Send emails
    # Update database
    # Generate reports
    # 200 lines of code

# Good:
def calculate_grades(students):
    # Just calculate grades

def send_grade_emails(students):
    # Just send emails

3.2 Use Docstrings
def calculate_gpa(grades):
    """
    Calculate Grade Point Average from a list of grades.
    
    Args:
        grades (list): List of letter grades (A, B, C, D, F)
    
    Returns:
        float: The calculated GPA
    
    Example:
        >>> calculate_gpa(['A', 'B', 'A'])
        3.67
    """
    # Implementation here

4. Comments and Documentation

4.1 Write Self-Documenting Code
# Bad:
# Increment x by 1
x += 1

# Good (code is self-explanatory):
user_count += 1

4.2 Explain Why, Not What
# Bad:
# Set price to 19.99
price = 19.99

# Good:
# Psychological pricing - items ending in .99 appear cheaper
price = 19.99

4.3 Keep Comments Up to Date
Outdated comments are worse than no comments!

5. Error Handling

5.1 Use Specific Exceptions
# Bad:
try:
    value = int(user_input)
except:
    print("Error occurred")

# Good:
try:
    value = int(user_input)
except ValueError:
    print(f"Invalid number: {user_input}")

5.2 Don't Suppress Errors Silently
# Bad:
try:
    risky_operation()
except:
    pass  # Dangerous!

# Good:
try:
    risky_operation()
except SpecificError as e:
    log_error(e)
    handle_error_appropriately()

6. Data Structure Choices

6.1 Use the Right Tool
Lists: Ordered, allows duplicates
  grades = [85, 90, 85, 92]

Sets: Unordered, no duplicates
  unique_students = {"Alice", "Bob", "Charlie"}

Dictionaries: Key-value pairs
  student_grades = {"Alice": 90, "Bob": 85}

Tuples: Immutable sequences
  coordinates = (10, 20)

7. Testing Your Code

7.1 Test Edge Cases
Always test:
- Empty inputs
- Single elements
- Very large inputs
- Negative numbers
- Zero values
- Invalid types

7.2 Use Descriptive Test Cases
def test_calculate_average():
    # Test normal case
    assert calculate_average([80, 90, 100]) == 90
    
    # Test edge cases
    assert calculate_average([]) == 0  # Empty list
    assert calculate_average([100]) == 100  # Single value
    assert calculate_average([-10, 10]) == 0  # Negative values

8. Performance Considerations

8.1 Don't Optimize Prematurely
First make it work, then make it fast (if needed)

8.2 Use Built-in Functions
# Slower:
total = 0
for num in numbers:
    total += num

# Faster:
total = sum(numbers)

9. Common Pitfalls to Avoid

9.1 Mutable Default Arguments
# Bad:
def add_item(item, list=[]):
    list.append(item)
    return list

# Good:
def add_item(item, list=None):
    if list is None:
        list = []
    list.append(item)
    return list

9.2 Modifying Lists While Iterating
# Bad:
for item in items:
    if condition:
        items.remove(item)  # Dangerous!

# Good:
items = [item for item in items if not condition]

10. Final Thoughts

- Readability counts - code is read more often than written
- Explicit is better than implicit
- Simple is better than complex
- If it's hard to explain, it's probably a bad idea
- There should be one obvious way to do it

Remember: These are guidelines, not rules. Use your judgment and always prioritize code clarity and maintainability.

"Programs must be written for people to read, and only incidentally for machines to execute." - Harold Abelson`,

  // Math 220 Documents
  'Chapter 5 - Integration Techniques.txt': `MATH 220: Calculus II
Chapter 5 - Integration Techniques
Professor Chen

Chapter Overview:
This chapter covers advanced integration techniques beyond basic antiderivatives. Master these methods as they form the foundation for solving complex integrals in physics, engineering, and advanced mathematics.

5.1 Integration by Substitution (u-substitution)

The substitution method is the inverse of the chain rule for derivatives.

Basic Procedure:
1. Identify a substitution u = g(x)
2. Find du = g'(x)dx
3. Rewrite integral in terms of u
4. Integrate with respect to u
5. Substitute back to get answer in terms of x

Example 1: ∫ 2x cos(x²) dx
Let u = x², then du = 2x dx
∫ 2x cos(x²) dx = ∫ cos(u) du = sin(u) + C = sin(x²) + C

Example 2: ∫ x/√(1-x²) dx
Let u = 1-x², then du = -2x dx, so x dx = -½ du
∫ x/√(1-x²) dx = -½ ∫ u^(-½) du = -½ · 2u^(½) + C = -√(1-x²) + C

Key Recognition Patterns:
- Look for function and its derivative
- Consider the inner function of a composition
- Sometimes rearrange to make substitution clearer

Common Substitutions:
∫ f(ax+b) dx → u = ax+b
∫ f(x)f'(x) dx → u = f(x)
∫ x^n f(x^(n+1)) dx → u = x^(n+1)

5.2 Integration by Parts

Based on the product rule: d(uv) = u dv + v du
Integration by parts formula: ∫ u dv = uv - ∫ v du

LIATE Rule for choosing u:
L - Logarithmic functions (ln x)
I - Inverse trig functions (arcsin x, arctan x)
A - Algebraic functions (x^n)
T - Trigonometric functions (sin x, cos x)
E - Exponential functions (e^x)

Example 1: ∫ x sin x dx
Let u = x (algebraic), dv = sin x dx
Then du = dx, v = -cos x
∫ x sin x dx = -x cos x - ∫ -cos x dx
            = -x cos x + sin x + C

Example 2: ∫ ln x dx
Let u = ln x, dv = dx
Then du = 1/x dx, v = x
∫ ln x dx = x ln x - ∫ x · 1/x dx
          = x ln x - ∫ 1 dx
          = x ln x - x + C

Example 3 (Repeated Parts): ∫ e^x sin x dx
Let u = sin x, dv = e^x dx
Then du = cos x dx, v = e^x
∫ e^x sin x dx = e^x sin x - ∫ e^x cos x dx

For the second integral:
Let u = cos x, dv = e^x dx
Then du = -sin x dx, v = e^x
∫ e^x cos x dx = e^x cos x + ∫ e^x sin x dx

Combining: ∫ e^x sin x dx = e^x sin x - e^x cos x - ∫ e^x sin x dx
Therefore: 2∫ e^x sin x dx = e^x(sin x - cos x)
           ∫ e^x sin x dx = ½e^x(sin x - cos x) + C

5.3 Trigonometric Substitution

Used for integrals containing √(a²-x²), √(a²+x²), or √(x²-a²)

Case 1: √(a²-x²)
Use x = a sin θ, dx = a cos θ dθ
√(a²-x²) = a cos θ

Example: ∫ √(9-x²) dx
Let x = 3 sin θ, dx = 3 cos θ dθ
√(9-x²) = 3 cos θ
∫ √(9-x²) dx = ∫ 3 cos θ · 3 cos θ dθ = 9 ∫ cos² θ dθ
= 9/2 ∫ (1 + cos 2θ) dθ = 9/2(θ + ½ sin 2θ) + C
= 9/2(arcsin(x/3) + x/3 · √(9-x²)/3) + C
= 9/2 arcsin(x/3) + x√(9-x²)/2 + C

Case 2: √(a²+x²)
Use x = a tan θ, dx = a sec² θ dθ
√(a²+x²) = a sec θ

Case 3: √(x²-a²)
Use x = a sec θ, dx = a sec θ tan θ dθ
√(x²-a²) = a tan θ

5.4 Partial Fractions

For rational functions P(x)/Q(x) where degree of P < degree of Q

Step 1: Factor denominator completely
Step 2: Write partial fraction decomposition
Step 3: Find constants
Step 4: Integrate each term

Example: ∫ (3x+1)/(x²-x-2) dx

Factor: x²-x-2 = (x-2)(x+1)
Decompose: (3x+1)/((x-2)(x+1)) = A/(x-2) + B/(x+1)

Finding constants:
3x+1 = A(x+1) + B(x-2)
Let x = 2: 7 = 3A, so A = 7/3
Let x = -1: -2 = -3B, so B = 2/3

Therefore:
∫ (3x+1)/(x²-x-2) dx = 7/3 ∫ 1/(x-2) dx + 2/3 ∫ 1/(x+1) dx
                     = 7/3 ln|x-2| + 2/3 ln|x+1| + C

For repeated factors:
1/(x-a)² → A/(x-a) + B/(x-a)²

For irreducible quadratics:
1/((x-a)(x²+bx+c)) → A/(x-a) + (Bx+C)/(x²+bx+c)

5.5 Integration Strategies

1. Try simple substitution first
2. Look for patterns suggesting specific techniques
3. For products, consider integration by parts
4. For roots of quadratics, try trig substitution
5. For rational functions, use partial fractions
6. Sometimes combine techniques

Practice Problems:
1. ∫ x² e^(x³) dx
2. ∫ x² ln x dx  
3. ∫ 1/√(4-x²) dx
4. ∫ x³/(x²+1) dx
5. ∫ e^x cos 2x dx

Summary:
- Substitution reverses the chain rule
- Parts reverses the product rule
- Trig substitution handles certain roots
- Partial fractions decompose rational functions
- Often need to combine techniques`,

  'Practice Problems - Integration by Parts.txt': `MATH 220: Calculus II
Practice Problems - Integration by Parts
Professor Chen

Instructions: Solve each integral using integration by parts. Show all work, clearly indicating your choice of u and dv. Remember the formula: ∫ u dv = uv - ∫ v du

Basic Problems:

1. ∫ x cos x dx
   Solution approach: Let u = x, dv = cos x dx
   
2. ∫ x² sin x dx
   Solution approach: Let u = x², dv = sin x dx
   
3. ∫ x e^x dx
   Solution approach: Let u = x, dv = e^x dx
   
4. ∫ ln x dx
   Solution approach: Let u = ln x, dv = dx
   
5. ∫ x ln x dx
   Solution approach: Let u = ln x, dv = x dx

Intermediate Problems:

6. ∫ x² e^x dx
   Hint: You'll need to apply integration by parts twice
   
7. ∫ e^x sin x dx
   Hint: Apply parts twice, then solve for the original integral
   
8. ∫ x³ ln x dx
   Hint: Let u = ln x to avoid repeated integration by parts
   
9. ∫ x sec² x dx
   Hint: What's the derivative of tan x?
   
10. ∫ arctan x dx
    Hint: Let u = arctan x, dv = dx

Advanced Problems:

11. ∫ x² cos 2x dx
    Hint: Requires integration by parts twice
    
12. ∫ e^(2x) cos 3x dx
    Hint: Use parts twice, then solve algebraically
    
13. ∫ x³ e^(-x) dx
    Hint: Requires parts three times, or consider a pattern
    
14. ∫ (ln x)² dx
    Hint: Let u = (ln x)², then parts again on the result
    
15. ∫ x arcsin x dx
    Hint: Remember d/dx[arcsin x] = 1/√(1-x²)

Challenge Problems:

16. ∫ x² arctan x dx
    Hint: After first parts, you'll need substitution for the remaining integral
    
17. ∫ e^x sin x cos x dx
    Hint: Use the identity sin x cos x = ½ sin 2x first
    
18. ∫ x^n ln x dx (where n ≠ -1)
    Hint: Find a general formula
    
19. ∫ sin(ln x) dx
    Hint: Try substitution u = ln x first, then parts
    
20. ∫ x^n e^x dx
    Hint: Look for a pattern after doing n = 1, 2, 3

Detailed Solution for Problem 7:

∫ e^x sin x dx

Let u = sin x, dv = e^x dx
Then du = cos x dx, v = e^x

∫ e^x sin x dx = e^x sin x - ∫ e^x cos x dx

Now for ∫ e^x cos x dx:
Let u = cos x, dv = e^x dx
Then du = -sin x dx, v = e^x

∫ e^x cos x dx = e^x cos x - ∫ e^x (-sin x) dx
                = e^x cos x + ∫ e^x sin x dx

Substituting back:
∫ e^x sin x dx = e^x sin x - (e^x cos x + ∫ e^x sin x dx)
∫ e^x sin x dx = e^x sin x - e^x cos x - ∫ e^x sin x dx
2∫ e^x sin x dx = e^x(sin x - cos x)
∫ e^x sin x dx = ½e^x(sin x - cos x) + C

Common Mistakes to Avoid:
1. Forgetting the constant of integration
2. Sign errors when integrating/differentiating
3. Not simplifying the final answer
4. Choosing u and dv inefficiently (use LIATE)
5. Algebraic errors when solving for the original integral

Tips for Success:
- Always check your answer by differentiating
- Look for patterns in repeated integration by parts
- Sometimes it's easier to use a different method
- Practice recognizing when to stop (circular integrals)
- Keep your work organized and neat`,

  // Biology 150 Documents
  'Lecture 8 - Cell Division and Mitosis.txt': `BIO 150: Introduction to Biology
Lecture 8 - Cell Division and Mitosis
Dr. Johnson
Date: Week 8

Learning Objectives:
- Understand why cells divide
- Describe the cell cycle and its checkpoints
- Explain the stages of mitosis in detail
- Compare cytokinesis in plant and animal cells
- Relate cell division to growth, repair, and reproduction

1. Introduction: Why Do Cells Divide?

Cells divide for three main reasons:
1. Growth - Organisms grow by producing more cells
2. Repair - Replace damaged or dead cells
3. Reproduction - Asexual reproduction in single-celled organisms

The Cell Theory states that all cells come from pre-existing cells through division.

Surface Area to Volume Ratio:
As cells grow larger, volume increases faster than surface area. This limits cell size because:
- Nutrients must enter through the surface
- Waste must exit through the surface
- Large cells can't exchange materials efficiently

2. The Cell Cycle

The cell cycle is the series of events that cells go through as they grow and divide.

2.1 Interphase (90% of the cycle)
G1 Phase (Gap 1):
- Cell grows and accumulates nutrients
- Synthesizes enzymes required for DNA replication
- Duration: Variable (hours to years)
- Some cells exit to G0 (non-dividing state)

S Phase (Synthesis):
- DNA replication occurs
- Cell duplicates its genetic material
- Centrosomes duplicate
- Duration: 6-8 hours

G2 Phase (Gap 2):
- Cell continues to grow
- Proteins necessary for mitosis are synthesized
- Organelles are duplicated
- Duration: 2-5 hours

2.2 M Phase (Mitotic Phase)
Includes mitosis (nuclear division) and cytokinesis (cytoplasmic division)
Duration: About 1 hour

3. Cell Cycle Checkpoints

Checkpoints ensure the cell is ready to proceed:

G1/S Checkpoint (Restriction Point):
- Is the cell large enough?
- Are nutrients available?
- Is DNA damaged?
- Are growth signals present?

G2/M Checkpoint:
- Is all DNA replicated?
- Is DNA damaged?
- Is cell large enough?

Spindle Checkpoint (M Checkpoint):
- Are all chromosomes attached to spindle fibers?
- Are chromosomes aligned at metaphase plate?

If checkpoints fail, the cell may:
- Pause for repairs
- Undergo apoptosis (programmed cell death)
- Become cancerous (if checkpoints malfunction)

4. Mitosis: Nuclear Division

Mitosis produces two identical daughter nuclei from one parent nucleus.

4.1 Prophase
- Chromatin condenses into visible chromosomes
- Each chromosome consists of two sister chromatids joined at centromere
- Centrioles move to opposite poles
- Nuclear envelope begins to break down
- Spindle apparatus begins to form

4.2 Metaphase
- Chromosomes align at the cell's equator (metaphase plate)
- Each chromosome attached to spindle fibers from both poles
- Cell checkpoint ensures proper attachment

4.3 Anaphase
- Sister chromatids separate and move to opposite poles
- Spindle fibers shorten
- Cell elongates
- Ensures each daughter cell gets identical genetic information

4.4 Telophase
- Chromosomes begin to decondense
- Nuclear envelopes reform around each set of chromosomes
- Spindle apparatus disassembles
- Two nuclei now present in one cell

5. Cytokinesis: Cytoplasmic Division

5.1 In Animal Cells:
- Cleavage furrow forms at cell equator
- Actin and myosin filaments contract
- Furrow deepens until cell splits in two
- Begins in anaphase, completes after telophase

5.2 In Plant Cells:
- Cell plate forms at cell equator
- Vesicles from Golgi apparatus fuse
- New cell wall material deposited
- Cell plate grows outward until it reaches cell walls

6. Regulation of Cell Division

Controlled by:
- Growth factors (external signals)
- Cyclins and CDKs (internal regulators)
- Tumor suppressor genes (p53)
- Proto-oncogenes

When Regulation Fails:
- Cancer: Uncontrolled cell division
- Tumors: Benign (localized) or malignant (metastatic)
- Mutations in checkpoint genes

7. Chromosome Structure

During mitosis, chromosomes are highly condensed:
- DNA wraps around histone proteins
- Forms nucleosomes ("beads on a string")
- Further coiling creates chromatin fibers
- Maximum condensation during metaphase

Key Terms:
- Chromatin: DNA-protein complex
- Chromosome: Condensed chromatin
- Sister chromatids: Identical copies joined at centromere
- Centromere: Region where chromatids attach
- Kinetochore: Protein structure at centromere

8. Importance of Mitosis

Genetic Consistency:
- Maintains chromosome number
- Produces genetically identical cells
- Essential for growth and repair

Medical Relevance:
- Cancer research focuses on cell cycle control
- Chemotherapy targets rapidly dividing cells
- Stem cells use controlled division for therapy

Laboratory Applications:
- Cell culture for research
- Cloning technology
- Tissue engineering

Practice Questions:
1. Why must DNA replicate before mitosis?
2. How do plant and animal cytokinesis differ?
3. What would happen if the spindle checkpoint failed?
4. Why do neurons rarely divide?
5. How does cancer relate to cell cycle control?

Summary:
- Cell division is essential for life
- The cell cycle is highly regulated
- Mitosis ensures genetic continuity
- Cytokinesis divides the cytoplasm
- Errors in division can lead to disease`,

  'Study Guide - Cell Organelles.txt': `BIO 150: Introduction to Biology
Study Guide - Cell Organelles
Compiled by Dr. Johnson's Students

This guide covers the major organelles found in eukaryotic cells, their structures, functions, and how they work together.

1. NUCLEUS - The Control Center

Structure:
- Largest organelle in most cells
- Double membrane (nuclear envelope) with pores
- Contains chromatin (DNA + proteins)
- Nucleolus visible inside (ribosome production)

Functions:
- Stores genetic information (DNA)
- Controls cell activities through gene expression
- Site of DNA replication
- Transcription (DNA → RNA) occurs here

Key Points:
- Nuclear pores control what enters/exits
- During cell division, nuclear envelope breaks down
- Some cells have multiple nuclei (muscle cells)
- Red blood cells lose nucleus when mature

2. MITOCHONDRIA - The Powerhouse

Structure:
- Double membrane organelle
- Outer membrane smooth, inner membrane folded (cristae)
- Matrix contains enzymes and mitochondrial DNA
- Size of bacteria (endosymbiotic origin)

Functions:
- Cellular respiration (glucose → ATP)
- Produces ~95% of cell's ATP
- Involved in apoptosis (cell death)
- Calcium storage

Key Points:
- Have their own DNA and ribosomes
- Can reproduce independently
- Inherited maternally
- Number varies by cell type (muscle cells have many)

ATP Production Process:
1. Glycolysis (cytoplasm): Glucose → Pyruvate
2. Krebs Cycle (matrix): Pyruvate → CO2 + electron carriers
3. Electron Transport Chain (cristae): Electron carriers → ATP

3. ENDOPLASMIC RETICULUM (ER) - The Factory

Rough ER:
- Studded with ribosomes
- Continuous with nuclear envelope
- Protein synthesis and modification
- Proteins fold and get tagged for destination

Smooth ER:
- No ribosomes
- Lipid synthesis
- Detoxification (liver cells)
- Calcium storage (muscle cells)

Transport:
- Proteins packaged into vesicles
- Vesicles bud off and go to Golgi
- Quality control for protein folding

4. GOLGI APPARATUS - The Post Office

Structure:
- Stack of flattened membrane sacs (cisternae)
- Has cis face (receiving) and trans face (shipping)
- Usually near nucleus and ER

Functions:
- Modifies proteins from ER
- Adds carbohydrate tags (glycosylation)
- Sorts and packages proteins
- Creates lysosomes

Process:
1. Vesicles from ER fuse with cis face
2. Proteins modified as they move through
3. Packaged into vesicles at trans face
4. Shipped to final destination

5. LYSOSOMES - The Recycling Center

Structure:
- Membrane-bound sacs
- Contains ~50 digestive enzymes
- Acidic interior (pH 5)

Functions:
- Digests worn-out organelles (autophagy)
- Breaks down pathogens
- Processes nutrients
- Programmed cell death

Diseases:
- Lysosomal storage diseases (Tay-Sachs)
- Caused by missing enzymes
- Materials accumulate in cells

6. RIBOSOMES - The Protein Makers

Structure:
- Made of rRNA and proteins
- Two subunits (large and small)
- Free floating or ER-attached

Function:
- Translation (mRNA → protein)
- Read genetic code
- Link amino acids into proteins

Types:
- Free ribosomes: Make cytoplasmic proteins
- Bound ribosomes: Make membrane/exported proteins

7. CYTOSKELETON - The Framework

Microfilaments (Actin):
- Thinnest fibers (7 nm)
- Cell movement and shape
- Muscle contraction
- Cell division (cleavage furrow)

Intermediate Filaments:
- Medium size (8-12 nm)
- Mechanical support
- Anchor organelles
- Nuclear lamina

Microtubules:
- Thickest fibers (25 nm)
- Made of tubulin
- Tracks for organelle movement
- Form centrioles and cilia/flagella

8. SPECIALIZED STRUCTURES

Chloroplasts (Plant Cells):
- Double membrane
- Site of photosynthesis
- Contains chlorophyll
- Has own DNA

Cell Wall (Plants, Fungi, Bacteria):
- Rigid structure outside membrane
- Made of cellulose (plants)
- Provides support and protection

Vacuoles:
- Storage compartments
- Large central vacuole in plants
- Stores water, maintains turgor pressure

Peroxisomes:
- Break down fatty acids
- Detoxify harmful substances
- Produce hydrogen peroxide

9. HOW ORGANELLES WORK TOGETHER

Protein Production Pathway:
1. DNA in nucleus transcribed to mRNA
2. mRNA exits through nuclear pores
3. Ribosomes translate mRNA to protein
4. Rough ER modifies and folds protein
5. Transport vesicle carries to Golgi
6. Golgi further modifies and packages
7. Vesicle delivers to destination

Energy Flow:
- Chloroplasts capture light energy (plants)
- Mitochondria convert glucose to ATP
- ATP powers cellular processes

10. STUDY TIPS

Memory Devices:
- "Mighty Mitochondria Make ATP"
- "Rough ER has Ribosomes"
- "Lysosomes Love Leftovers"

Key Comparisons:
- Plant vs Animal cells
- Prokaryotic vs Eukaryotic cells
- Smooth vs Rough ER

Common Exam Questions:
- Structure-function relationships
- Organelle interactions
- Disease connections
- Evolution (endosymbiotic theory)`,

  // History 201 Documents
  'Lecture Notes - Reconstruction Era.txt': `HIST 201: American History
Lecture Notes - The Reconstruction Era (1865-1877)
Professor Williams

I. Overview of Reconstruction
The Reconstruction Era represents one of the most transformative and controversial periods in American history. Following the Civil War, the nation faced the enormous challenge of reuniting, rebuilding, and redefining itself.

Key Questions of the Era:
1. How should the Confederate states be readmitted?
2. What rights should former slaves have?
3. Who should control Reconstruction - Congress or the President?
4. How can the South be rebuilt economically?

II. Presidential Reconstruction (1865-1867)

A. Lincoln's Plan (1863-1865)
- 10% Plan: When 10% of 1860 voters took loyalty oath, state could rejoin
- Pardoned all but highest Confederate officials
- Lenient approach aimed at quick reunification
- Pocket vetoed Wade-Davis Bill (required 50% oath)

Lincoln's Vision:
"With malice toward none, with charity for all... let us strive on to finish the work we are in, to bind up the nation's wounds."

B. Johnson's Plan (1865-1867)
Andrew Johnson (Tennessee Democrat) became president after Lincoln's assassination

Johnson's Policies:
- Pardoned thousands of Confederates
- Allowed states to quickly reorganize
- Opposed rights for freedmen
- Vetoed Freedmen's Bureau and Civil Rights Act

Black Codes:
Southern states passed laws restricting African Americans:
- Vagrancy laws (forced labor)
- Prohibited voting, serving on juries
- Restricted movement and assembly
- Apprenticeship laws (child labor)

III. Radical Reconstruction (1867-1877)

A. Congressional Takeover
Radical Republicans gained control in 1866 elections

Key Legislation:
1. Civil Rights Act of 1866
   - Citizenship for all born in US
   - Equal rights under law
   
2. 14th Amendment (1868)
   - Birthright citizenship
   - Equal protection clause
   - Due process clause
   - Reduced representation for denying vote

3. Reconstruction Acts of 1867
   - Divided South into 5 military districts
   - Required new state constitutions
   - Universal male suffrage required
   - Ratification of 14th Amendment required

4. 15th Amendment (1870)
   - Voting rights regardless of race
   - "The right to vote shall not be denied... on account of race, color, or previous condition of servitude"

B. Impeachment of Johnson
- First presidential impeachment
- Violated Tenure of Office Act
- Acquitted by one vote in Senate

IV. Life During Reconstruction

A. African American Experience
Political Participation:
- 16 African Americans served in Congress
- 600+ in state legislatures
- Hiram Revels: First Black Senator

Education:
- Freedmen's Bureau schools
- Howard, Fisk, Hampton Universities founded
- Literacy rates rose from 5% to 20%

Economic Challenges:
- Sharecropping system developed
- Cycle of debt and poverty
- Limited land ownership

B. Southern White Response
Resistance Organizations:
- Ku Klux Klan (1865)
- White League
- Red Shirts

Violence and Intimidation:
- Lynchings and murders
- Burning of schools and churches
- Political assassinations

"Redeemers":
- Southern Democrats
- Sought to restore white supremacy
- Used violence and fraud

V. Economics of Reconstruction

A. Southern Economy
Devastation:
- Infrastructure destroyed
- Labor system transformed
- Capital disappeared
- $2 billion in slave "property" lost

New Systems:
1. Sharecropping
   - Landowner provides land, tools
   - Sharecropper provides labor
   - Crop split (often unfairly)

2. Crop Lien System
   - Merchants extend credit
   - Crop as collateral
   - High interest rates

B. Northern Interests
- Railroad expansion
- Cotton still valuable
- Investment opportunities
- "Carpetbaggers" - Northern opportunists

VI. End of Reconstruction

A. Northern Fatigue
- Economic depression of 1873
- Scandals in Grant administration
- Desire for reconciliation
- Rising racism nationwide

B. Compromise of 1877
Disputed Election of 1876:
- Hayes (Republican) vs. Tilden (Democrat)
- Electoral votes contested

The Deal:
- Hayes becomes president
- Federal troops withdrawn from South
- Federal funding for Southern improvements
- Effective end of Reconstruction

VII. Legacy and Evaluation

Achievements:
- Constitutional amendments
- Public education systems
- Black political participation
- Legal framework for civil rights

Failures:
- Economic inequality persisted
- Violence largely unchecked
- Limited land redistribution
- Jim Crow laws followed

Historical Interpretations:
1. Dunning School (early 1900s)
   - Reconstruction as mistake
   - Racist interpretation

2. Revisionist (1960s-present)
   - Emphasized achievements
   - Highlighted Black agency
   - Tragic end to promising start

Key Takeaway:
Reconstruction represented both the promise and failure of American democracy. It established crucial legal precedents while failing to create lasting racial equality.

Modern Connections:
- Civil Rights Movement as "Second Reconstruction"
- Voting rights debates
- Federal vs. state power
- Racial justice movements

Study Questions:
1. Why did Presidential and Congressional Reconstruction differ?
2. How did African Americans exercise newfound freedom?
3. What factors led to Reconstruction's end?
4. Was Reconstruction a success or failure? Why?
5. How did Reconstruction shape modern America?`,

  'Primary Sources - Great Depression.txt': `HIST 201: American History
Primary Sources - The Great Depression (1929-1939)
Professor Williams

These primary sources provide firsthand accounts of life during America's worst economic crisis. Read each carefully, considering the author's perspective and historical context.

SOURCE 1: Franklin D. Roosevelt's First Inaugural Address
March 4, 1933

"I am certain that my fellow Americans expect that on my induction into the Presidency I will address them with a candor and a decision which the present situation of our Nation impels. This is preeminently the time to speak the truth, the whole truth, frankly and boldly. Nor need we shrink from honestly facing conditions in our country today. This great Nation will endure as it has endured, will revive and will prosper.

So, first of all, let me assert my firm belief that the only thing we have to fear is fear itself—nameless, unreasoning, unjustified terror which paralyzes needed efforts to convert retreat into advance. In every dark hour of our national life a leadership of frankness and vigor has met with that understanding and support of the people themselves which is essential to victory. I am convinced that you will again give that support to leadership in these critical days.

...The money changers have fled from their high seats in the temple of our civilization. We may now restore that temple to the ancient truths. The measure of the restoration lies in the extent to which we apply social values more noble than mere monetary profit.

Happiness lies not in the mere possession of money; it lies in the joy of achievement, in the thrill of creative effort. The joy and moral stimulation of work no longer must be forgotten in the mad chase of evanescent profits..."

SOURCE 2: Letter from a Dust Bowl Farmer
Guymon, Oklahoma
April 28, 1935

Dear Sister,

I must write to tell you of our troubles here, though I scarcely know where to begin. The dust storms have been the worst yet this spring. Last week we had a black blizzard that lasted near three days. The dust was so thick you couldn't see your hand in front of your face. We had to tie ropes from the house to the barn so as not to get lost.

The wheat is gone. What didn't die from drought got buried under dirt. We've lost most of the topsoil - you can see the hardpan in places now. Half our neighbors have packed up and headed to California. They say there's work in the orchards, but I don't know if I believe it.

Mary keeps the windows sealed with wet sheets, but the dust gets in anyway. Little James has been coughing something terrible. The doctor says it's dust pneumonia. We may have to send him to stay with you if he doesn't improve.

I don't know how much longer we can hold on. The bank wants their payment, but there's no crop to sell. Roosevelt's programs haven't reached us yet, though we hear tell of some government men buying up cattle. Ours are too skinny to be worth anything.

Pray for rain and for us.

Your brother,
William

SOURCE 3: Oral History - Detroit Auto Worker
Interviewed 1970, recalling 1936

"I'll never forget the Sit-Down Strike of '36-'37. We took over Fisher Body Plant No. 1 in Flint and just sat there. Wouldn't leave, wouldn't work. The company couldn't bring in scabs because we were inside.

My wife brought food to the windows. The Women's Auxiliary, God bless 'em, they kept us fed. We organized everything - cleaning committees, entertainment, education classes. Some guys learned to read in there.

The company tried everything. Turned off the heat in January - we built fires in metal drums. Sent in the police - we fought 'em off with fire hoses and thrown bolts. They called it the 'Battle of Bulls Run' after the cops ran away.

After 44 days, General Motors gave in. Recognized the UAW. Wages went up, hours went down. We showed 'em that working men united could beat the biggest corporation in the world. That strike changed everything. Suddenly, everyone wanted to join the union."

SOURCE 4: Federal Writers' Project Interview
Mrs. Anna Roosevelt, African American domestic worker
Chicago, Illinois, 1938

"The Depression hit us colored folks twice as hard. We were already poor, then it got worse. I was doing day work for white families - washing, cleaning, cooking. When the crash came, they let me go. Said they couldn't afford help anymore.

For a while, I stood on street corners with other women, hoping to get hired for a day's work. They called it the 'slave market.' White ladies would drive by and pick who they wanted. Pay was maybe 10 cents an hour, if you were lucky.

My husband lost his job at the stockyards. Lot of places wouldn't hire Negroes at all. Signs said 'No Coloreds Need Apply.' We moved in with my sister's family - twelve of us in a three-room apartment.

The relief programs helped some. WPA hired my husband to dig ditches. Wasn't much, but it was something. My oldest boy got into the CCC, sent money home. But they kept the camps segregated, and colored boys got the worst assignments.

We survived by helping each other. Church gave out food. Neighbors shared what they had. We made it through, but it wasn't easy. Still isn't."

SOURCE 5: Photograph Descriptions
By Dorothea Lange, Farm Security Administration photographer

"Migrant Mother" (1936):
"I saw and approached the hungry and desperate mother, as if drawn by a magnet. I do not remember how I explained my presence or my camera to her, but I do remember she asked me no questions. I made five exposures, working closer and closer from the same direction. I did not ask her name or her history. She told me her age, that she was thirty-two. She said that they had been living on frozen vegetables from the surrounding fields, and birds that the children killed. She had just sold the tires from her car to buy food. There she sat in that lean-to tent with her children huddled around her, and seemed to know that my pictures might help her, and so she helped me. There was a sort of equality about it."

"White Angel Breadline" (1933):
"The man in the breadline, his back turned to the others, wearing a cap and overcoat, leaning on a railing. His isolation despite being in a crowd. The desperation and dignity mixed together. This was San Francisco, supposed to be prosperous. But here were hundreds of men, formerly employed, waiting for a handout."

SOURCE 6: New Deal Administrator's Memo
Harry Hopkins to President Roosevelt
November 1935

Mr. President,

The situation remains critical. Current relief rolls show 20 million Americans receiving some form of assistance. The WPA has employed 3 million, but millions more need work.

I've seen conditions firsthand. In Pennsylvania coal towns, families are living on dandelions and blackberries. In Arkansas, sharecroppers are eating clay to fill their stomachs. Children go to school barefoot in winter.

We must expand the programs. Every dollar spent on work relief generates more in economic activity. Men want jobs, not handouts. They want dignity. The conservatives complain about spending, but what's the alternative? Revolution? 

Give a man a dole and you save his body but destroy his spirit. Give him a job and you save both body and spirit.

We can do this. We must do this.

Harry Hopkins

SOURCE 7: High School Student's Diary
Toledo, Ohio
March 1933

"No school again today. They say there's no money to pay teachers or heat the buildings. Pa says it's been three months since the schools closed.

I miss my friends and even miss algebra class. Ma tries to teach us at home, but she only went through 6th grade herself. My little brother and I help around the house and stand in the relief lines.

Pa hasn't worked in two years. He was a skilled machinist, but the factory closed. He's too proud to take relief, but Ma convinced him we need to eat. He comes home from the employment office looking older every day.

Sometimes I feel like my future disappeared with the stock market. I wanted to go to college, be an engineer like I dreamed. Now I'd settle for any job at all. Maybe the new president will fix things. Pa voted for him, first Democrat he ever supported. Says desperate times call for desperate measures.

I try to stay hopeful. It can't last forever, can it?"

ANALYSIS QUESTIONS:
1. What common themes appear across these sources?
2. How did the Depression affect different groups differently?
3. What do these sources reveal about American values during crisis?
4. How do these accounts support or challenge textbook narratives?
5. What coping mechanisms did people develop?

HISTORICAL CONTEXT TO CONSIDER:
- 25% unemployment at peak
- Bank failures wiped out savings
- No federal safety net before New Deal
- Drought and dust storms compounded problems
- Rise of labor unions and collective action
- Racial and ethnic discrimination intensified`,

  // Default template
  'default': `Course Document
This document contains important course material.
[Content placeholder for testing purposes]`
};

async function uploadDocumentFiles() {
  console.log('🚀 Starting document file upload process...\n');

  // First, sign in with a test user to get proper auth
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: 'a@test.com',
    password: '123456'
  });

  if (authError) {
    console.error('❌ Authentication failed:', authError.message);
    console.log('\nPlease make sure test user a@test.com exists with password 123456');
    return;
  }

  console.log('✅ Authenticated successfully\n');

  try {
    // Get all documents from database
    const { data: documents, error: fetchError } = await supabase
      .from('documents')
      .select('id, filename, file_url, group_id')
      .order('created_at', { ascending: true });

    if (fetchError) {
      console.error('Error fetching documents:', fetchError);
      return;
    }

    console.log(`📄 Found ${documents.length} documents in database\n`);

    let uploaded = 0;
    let skipped = 0;
    let errors = 0;

    for (const doc of documents) {
      try {
        // Extract storage path from URL
        const urlParts = doc.file_url.split('/storage/v1/object/public/documents/');
        if (urlParts.length < 2) {
          console.log(`⚠️  Skipping ${doc.filename} - invalid URL format`);
          skipped++;
          continue;
        }

        const storagePath = urlParts[1];
        
        // Check if file already exists
        // Commenting out to force upload our new comprehensive content
        // const { data: existingFile, error: downloadError } = await supabase.storage
        //   .from('documents')
        //   .download(storagePath);

        // if (!downloadError && existingFile) {
        //   console.log(`✅ Already exists: ${doc.filename}`);
        //   skipped++;
        //   continue;
        // }

        // Get content for this document
        const content = documentTemplates[doc.filename] || documentTemplates['default'];
        
        // Create a more detailed content based on filename
        let detailedContent = content;
        if (content === documentTemplates['default']) {
          // Generate more specific content based on filename patterns
          if (doc.filename.includes('Lecture')) {
            detailedContent = `${doc.filename.replace('.txt', '')}

This is a lecture document for your course.

Topics covered in this lecture:
- Important concepts
- Key definitions
- Examples and applications
- Practice problems

Remember to review this material before the next class!`;
          } else if (doc.filename.includes('Assignment')) {
            detailedContent = `${doc.filename.replace('.txt', '')}

Assignment Instructions:
1. Complete all required problems
2. Show your work
3. Submit by the due date

Grading criteria and rubric included below...`;
          }
        }

        console.log(`📝 Uploading: ${doc.filename}`);
        console.log(`   Path: ${storagePath}`);

        // Convert to Uint8Array (required for Supabase storage)
        const encoder = new TextEncoder();
        const data = encoder.encode(detailedContent);

        // Upload the file
        const { error: uploadError } = await supabase.storage
          .from('documents')
          .upload(storagePath, data, {
            contentType: 'text/plain',
            upsert: true
          });

        if (uploadError) {
          console.error(`   ❌ Error:`, uploadError.message);
          errors++;
        } else {
          console.log(`   ✅ Uploaded successfully`);
          uploaded++;
        }

      } catch (err) {
        console.error(`Error processing ${doc.filename}:`, err.message);
        errors++;
      }
    }

    console.log('\n' + '='.repeat(50));
    console.log('📊 Upload Summary:');
    console.log(`✅ Uploaded: ${uploaded} files`);
    console.log(`⏭️  Skipped: ${skipped} files (already exist)`);
    console.log(`❌ Errors: ${errors} files`);
    console.log('='.repeat(50));

  } catch (error) {
    console.error('Script error:', error);
  } finally {
    // Sign out
    await supabase.auth.signOut();
    console.log('\n👋 Signed out');
  }
}

// Run the upload
uploadDocumentFiles(); 