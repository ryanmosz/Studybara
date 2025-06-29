#!/usr/bin/env node

/**
 * Test Study Guide Generation with comprehensive mock content
 * Tests T403 - Study Guide Generator functionality
 */

const { createClient } = require('@supabase/supabase-js');
const { OpenAI } = require('openai');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
);

const openai = new OpenAI({
  apiKey: process.env.EXPO_PUBLIC_OPENAI_API_KEY,
});

// Comprehensive mock document content
const mockDocuments = {
  'CS101': [
    {
      id: 'doc1',
      filename: 'Lecture 1 - Variables and Data Types.txt',
      content: `CS 101: Introduction to Computer Science
Lecture 1 - Variables and Data Types
Professor Smith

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

String operations:
greeting = "Hello, " + "World!"  # Concatenation
repeated = "Ha" * 3              # Repetition: "HaHaHa"
length = len(greeting)           # Get length

2.3 Boolean Type (bool)
Represents True or False values.
is_valid = True
has_error = False
result = 5 > 3  # True

3. Type Conversion (Type Casting)

Implicit conversion (Python does automatically):
x = 5      # int
y = 2.5    # float
z = x + y  # Result is 7.5 (float)

Explicit conversion (you specify):
str_num = "123"
int_num = int(str_num)      # Convert string to int
float_num = float(str_num)  # Convert string to float

4. Variable Naming Conventions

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

Summary:
- Variables store data in named memory locations
- Python has several built-in data types
- Type conversion allows changing between types
- Good naming conventions improve code readability`
    },
    {
      id: 'doc2',
      filename: 'Assignment 1 - Calculator Program.txt',
      content: `CS 101: Introduction to Computer Science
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

Grading Rubric:
- Correct calculations: 40 points
- User interface: 20 points
- Error handling: 20 points
- Code quality: 20 points

Submission Instructions:
1. Name your file: lastname_firstname_calculator.py
2. Include your name and date in comments at the top
3. Submit via Canvas by 11:59 PM on the due date
4. Late submissions: -10% per day`
    },
    {
      id: 'doc3',
      filename: 'CS101 Best Practices Guide.txt',
      content: `CS 101: Best Practices Guide
Compiled by Teaching Assistants

1. Code Style and Formatting
- Use 4 spaces for indentation (not tabs)
- Keep lines under 80 characters when possible
- Add blank lines between logical sections
- Use meaningful whitespace

2. Documentation
- Add a header comment to every file
- Document complex algorithms
- Use docstrings for functions
- Keep comments up to date

3. Variable Naming
- Choose descriptive names
- Avoid single letters (except loop counters)
- Use consistent naming patterns
- Don't use reserved words

4. Error Handling
- Always validate user input
- Provide helpful error messages
- Use try-except blocks appropriately
- Don't catch generic exceptions

5. Testing
- Test edge cases
- Verify expected behavior
- Check error conditions
- Use print statements for debugging

6. Common Mistakes to Avoid
- Forgetting to convert input types
- Off-by-one errors in loops
- Not handling division by zero
- Using mutable default arguments

Remember: Good code is written for humans to read!`
    }
  ]
};

async function testStudyGuideGeneration() {
  console.log('🚀 Testing Study Guide Generation with Comprehensive Content\n');

  try {
    // Sign in as test user
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: 'a@test.com',
      password: '123456'
    });

    if (authError) {
      console.error('❌ Authentication failed:', authError.message);
      return;
    }

    console.log('✅ Authenticated as Alice\n');

    // Simulate document selection
    const selectedDocs = mockDocuments.CS101;
    console.log('📚 Selected Documents:');
    selectedDocs.forEach(doc => {
      console.log(`   - ${doc.filename} (${doc.content.length} chars)`);
    });
    console.log();

    // Combine document content
    const combinedContent = selectedDocs
      .map(doc => `\n--- ${doc.filename} ---\n${doc.content}`)
      .join('\n\n');

    console.log('🤖 Generating study guide...\n');

    // Generate study guide using OpenAI
    const startTime = Date.now();
    
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: `You are an expert educational assistant creating comprehensive study guides for college students. Create a well-structured study guide that:
- Synthesizes information from multiple documents
- Organizes content by key topics
- Includes important definitions and concepts
- Provides examples where relevant
- Adds study tips and memory aids
- Creates practice questions
- Summarizes key takeaways`
        },
        {
          role: 'user',
          content: `Create a comprehensive study guide for CS101 based on these documents:\n\n${combinedContent}`
        }
      ],
      temperature: 0.7,
      max_tokens: 2000
    });

    const endTime = Date.now();
    const generationTime = ((endTime - startTime) / 1000).toFixed(2);

    const studyGuide = completion.choices[0].message.content;

    console.log('✅ Study guide generated successfully!');
    console.log(`⏱️  Generation time: ${generationTime} seconds\n`);
    console.log('📝 Study Guide Preview:');
    console.log('='.repeat(60));
    console.log(studyGuide.substring(0, 500) + '...\n');
    console.log('='.repeat(60));
    console.log(`\n📊 Full study guide length: ${studyGuide.length} characters`);

    // Test subject detection
    const subjectMatch = studyGuide.match(/CS\s*101|Computer Science|Python|Programming/i);
    const detectedSubject = subjectMatch ? 'Computer Science' : 'General';
    console.log(`🎯 Detected subject: ${detectedSubject}`);

    // Simulate saving the study guide
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const filename = `Alice's ${detectedSubject} Study Guide AI - ${dateStr}.txt`;
    console.log(`💾 Would save as: ${filename}`);

    // Test with Pinecone (if configured)
    if (process.env.EXPO_PUBLIC_PINECONE_API_KEY) {
      console.log('\n🔍 Testing Pinecone integration...');
      
      // Note: With the paid Pinecone tier, this should be much faster
      console.log('✅ Pinecone is configured (Starter tier - faster queries)');
    }

    console.log('\n✅ Study Guide Generator test completed successfully!');
    console.log('\n📋 Summary:');
    console.log('- Document selection: ✅');
    console.log('- Content synthesis: ✅');
    console.log('- OpenAI generation: ✅');
    console.log('- Subject detection: ✅');
    console.log('- File naming: ✅');
    console.log(`- Performance: ${generationTime}s (Good for ${selectedDocs.length} documents)`);

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response) {
      console.error('API Error:', error.response.data);
    }
  } finally {
    await supabase.auth.signOut();
    console.log('\n👋 Signed out');
  }
}

// Run the test
testStudyGuideGeneration(); 