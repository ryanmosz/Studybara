/**
 * Populate missing document files in Supabase storage
 * This script should be run from within the app context where auth is available
 * 
 * Usage: Copy this script's content and run it in the browser console while logged into the app
 */

// Sample content for different document types
const documentContents = {
  'Lecture 1 - Variables and Data Types.txt': `CS 101: Introduction to Computer Science
Lecture 1 - Variables and Data Types
Professor Smith

Topics Covered:
1. Introduction to Variables
2. Primitive Data Types
3. Variable Declaration and Initialization
4. Type Conversion

1. Introduction to Variables
Variables are containers for storing data values. In Python, variables are created when you assign a value to it.

Example:
x = 5
y = "Hello"

2. Primitive Data Types
Python has several built-in data types:
- int: Integer numbers (5, -3, 0)
- float: Decimal numbers (3.14, -0.5)
- str: Text strings ("hello", 'world')
- bool: Boolean values (True, False)

3. Variable Declaration and Initialization
In Python, you don't need to declare variable types explicitly.

Examples:
age = 25                # int
price = 19.99          # float
name = "Alice"         # str
is_student = True      # bool

4. Type Conversion
You can convert between types using built-in functions:
- int(): Convert to integer
- float(): Convert to float
- str(): Convert to string
- bool(): Convert to boolean

Practice Problems:
1. Create variables of each data type
2. Convert a string "123" to an integer
3. Check the type of a variable using type()`,

  'Lecture 2 - Control Flow and Loops.txt': `CS 101: Introduction to Computer Science
Lecture 2 - Control Flow and Loops
Professor Smith

Topics Covered:
1. Conditional Statements (if/elif/else)
2. Comparison Operators
3. Logical Operators
4. Loops (for and while)
5. Break and Continue

1. Conditional Statements
Control the flow of execution based on conditions.

if condition:
    # code block
elif another_condition:
    # code block
else:
    # code block

2. Comparison Operators
- == : Equal to
- != : Not equal to
- > : Greater than
- < : Less than
- >= : Greater than or equal to
- <= : Less than or equal to

3. Logical Operators
- and : Both conditions must be True
- or : At least one condition must be True
- not : Inverts the boolean value

4. Loops
For Loop:
for i in range(5):
    print(i)

While Loop:
count = 0
while count < 5:
    print(count)
    count += 1

5. Break and Continue
- break: Exit the loop entirely
- continue: Skip to next iteration

Practice Exercises:
1. Write a program to check if a number is even or odd
2. Create a loop that prints numbers 1-10
3. Use a while loop with break statement`,

  'Assignment 1 - Calculator Program.txt': `CS 101: Introduction to Computer Science
Assignment 1 - Calculator Program
Due Date: End of Week 2

Objective:
Create a simple calculator program that performs basic arithmetic operations.

Requirements:
1. The program should display a menu of operations:
   - Addition (+)
   - Subtraction (-)
   - Multiplication (*)
   - Division (/)
   - Exit

2. Accept two numbers from the user
3. Perform the selected operation
4. Display the result
5. Loop until user chooses to exit

Grading Criteria:
- Correct implementation of all operations (40%)
- Input validation (20%)
- Code organization and comments (20%)
- User-friendly interface (20%)

Sample Output:
Welcome to Calculator!
Select operation:
1. Add
2. Subtract
3. Multiply
4. Divide
5. Exit

Enter choice (1-5): 1
Enter first number: 10
Enter second number: 5
Result: 10 + 5 = 15

Submission Instructions:
Submit your .py file via the course portal.`,

  'Lecture 8 - Cell Division and Mitosis.txt': `BIO 150: Introduction to Biology
Lecture 8 - Cell Division and Mitosis
Dr. Johnson

Learning Objectives:
• Understand the cell cycle phases
• Describe the stages of mitosis
• Explain the importance of cell division
• Identify checkpoints in cell division

1. The Cell Cycle
The cell cycle consists of:
- Interphase (G1, S, G2)
- M Phase (Mitosis and Cytokinesis)

Interphase (90% of cell cycle):
- G1: Cell growth and normal functions
- S: DNA replication
- G2: Preparation for mitosis

2. Stages of Mitosis
a) Prophase
   - Chromatin condenses into chromosomes
   - Nuclear envelope breaks down
   - Spindle apparatus forms

b) Metaphase
   - Chromosomes align at cell equator
   - Spindle fibers attach to centromeres

c) Anaphase
   - Sister chromatids separate
   - Move to opposite poles

d) Telophase
   - Nuclear envelopes reform
   - Chromosomes decondense

3. Cytokinesis
- Animal cells: Cleavage furrow
- Plant cells: Cell plate formation

4. Cell Cycle Checkpoints
- G1/S checkpoint
- G2/M checkpoint
- Spindle checkpoint

Key Terms:
• Chromatin, Chromosome, Chromatid
• Centrosome, Centromere, Kinetochore
• Spindle fibers, Cell plate, Cleavage furrow`,

  'Chapter 5 - Integration Techniques.txt': `MATH 220: Calculus II
Chapter 5 - Integration Techniques
Professor Chen

5.1 Integration by Substitution
The substitution method (u-substitution) is used when an integral contains a composite function.

Basic Steps:
1. Identify u = g(x)
2. Find du = g'(x)dx
3. Substitute and integrate
4. Back-substitute

Example:
∫ 2x cos(x²) dx
Let u = x², then du = 2x dx
∫ cos(u) du = sin(u) + C = sin(x²) + C

5.2 Integration by Parts
Formula: ∫ u dv = uv - ∫ v du

LIATE Rule for choosing u:
L - Logarithmic
I - Inverse trig
A - Algebraic
T - Trigonometric
E - Exponential

Example:
∫ x sin(x) dx
u = x, dv = sin(x) dx
du = dx, v = -cos(x)
= -x cos(x) + ∫ cos(x) dx
= -x cos(x) + sin(x) + C

5.3 Trigonometric Substitution
For integrals containing:
• √(a² - x²): Use x = a sin(θ)
• √(a² + x²): Use x = a tan(θ)
• √(x² - a²): Use x = a sec(θ)

Practice Problems:
1. ∫ e^x cos(e^x) dx
2. ∫ x² ln(x) dx
3. ∫ √(4 - x²) dx`,

  // Default content for any file not specifically defined
  'default': `Course Document

This document contains important course material.

[Content would be displayed here]

This is a placeholder document for testing purposes. In a real scenario, this would contain the actual course content uploaded by instructors or students.

Key features demonstrated:
• Document storage and retrieval
• Text file viewing
• Integration with study tools
• Group-based document sharing

You can upload your own documents to see the full functionality!`
};

// Function to populate missing documents
async function populateMissingDocuments() {
  // This function should be run in the app context where supabase is available
  console.log('🔍 Checking for documents with missing files...');
  
  try {
    // Get all documents
    const { data: documents, error: fetchError } = await supabase
      .from('documents')
      .select('id, filename, file_url, group_id');

    if (fetchError) {
      console.error('Error fetching documents:', fetchError);
      return;
    }

    console.log(`Found ${documents.length} documents to check`);
    
    let populated = 0;
    let skipped = 0;
    let errors = 0;

    for (const doc of documents) {
      try {
        // Extract storage path from URL
        const urlParts = doc.file_url.split('/storage/v1/object/public/documents/');
        if (urlParts.length < 2) {
          console.log(`⚠️ Skipping ${doc.filename} - invalid URL format`);
          skipped++;
          continue;
        }

        const storagePath = urlParts[1];
        
        // Check if file exists by trying to download it
        const { data: existingFile, error: downloadError } = await supabase.storage
          .from('documents')
          .download(storagePath);

        if (!downloadError && existingFile) {
          console.log(`✅ File already exists: ${doc.filename}`);
          skipped++;
          continue;
        }

        // File doesn't exist, create it
        console.log(`📝 Creating: ${doc.filename}`);
        
        // Get content for this document
        const content = documentContents[doc.filename] || documentContents['default'];
        
        // Convert to Blob
        const blob = new Blob([content], { type: 'text/plain' });
        
        // Upload the file
        const { error: uploadError } = await supabase.storage
          .from('documents')
          .upload(storagePath, blob, {
            contentType: 'text/plain',
            upsert: true
          });

        if (uploadError) {
          console.error(`❌ Error uploading ${doc.filename}:`, uploadError);
          errors++;
        } else {
          console.log(`✅ Created: ${doc.filename}`);
          populated++;
        }
        
      } catch (err) {
        console.error(`Error processing ${doc.filename}:`, err);
        errors++;
      }
    }

    console.log('\n📊 Summary:');
    console.log(`✅ Populated: ${populated} files`);
    console.log(`⏭️ Skipped: ${skipped} files`);
    console.log(`❌ Errors: ${errors} files`);
    
  } catch (error) {
    console.error('Script error:', error);
  }
}

// Instructions for use
console.log(`
📚 Document Population Script

To populate missing documents:
1. Make sure you're logged into the Studybara app
2. Open browser developer console (F12)
3. Copy and paste this entire script
4. Run: populateMissingDocuments()

Note: You must be authenticated in the app for this to work!
`); 