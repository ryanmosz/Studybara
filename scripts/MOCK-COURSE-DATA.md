# Mock Course Data for Studybara

## Overview

Comprehensive academic content for testing AI study features including:
- RAG-powered Q&A
- Study guide generation
- Socratic learning questions

## Course Content

### CS 101 - Introduction to Programming
**Professor Smith** | 4 documents
- Lecture 1: Variables and Data Types
- Lecture 2: Control Flow and Loops
- Assignment 1: Calculator Program
- Python Best Practices Guide

### MATH 201 - Calculus II  
**Professor Chen** | 4 documents
- Chapter 5: Integration Techniques
- Practice Problems: Integration by Parts
- Study Group Notes: Taylor Series
- Exam Preparation Tips

### BIO 150 - Cell Biology
**Dr. Garcia** | 4 documents
- Lecture 8: Cell Division and Mitosis
- Lab Report Guidelines
- Study Guide: Cell Organelles
- Practice Quiz: Cellular Respiration

### HIST 201 - American History (1865-Present)
**Professor Johnson** | 4 documents
- Lecture Notes: Reconstruction Era
- Primary Sources: Great Depression
- Timeline: 20th Century Events
- Essay Prompt: Civil Rights Movement

## Document Features

Each document contains:
- **Realistic academic content** (500-1000 words)
- **Professor-specific teaching styles**
- **Exam tips and important concepts**
- **Practice problems and examples**
- **Properly formatted for educational use**

## Test Users

Uses existing easy test accounts:
- a@test.com / 123456 (Alice)
- b@test.com / 123456 (Bob)  
- c@test.com / 123456 (Charlie)

## Running the Script

```bash
# Make sure easy test users exist first
python3 scripts/create-easy-test-users.py

# Then create mock course data
python3 scripts/create-mock-course-data.py
```

## What Gets Created

1. **Groups**: 4 course-specific groups
2. **Documents**: 16 academic documents total
3. **Messages**: Sample conversations in each group
4. **Members**: All test users added to all groups

## Testing AI Features

After running the script:

1. **Test Q&A**:
   - "What are the stages of mitosis?"
   - "Explain integration by parts"
   - "What caused the Great Depression?"

2. **Generate Study Guides**:
   - Select multiple lectures from same course
   - AI will synthesize comprehensive guide

3. **Socratic Learning**:
   - Ask for practice questions
   - Get thoughtful, open-ended prompts

## Realistic Content Examples

### CS 101 Variable Lesson
- Clear learning objectives
- Code examples with syntax
- Common mistakes section
- Professor's personal tips

### MATH 201 Integration
- Step-by-step solutions
- LIATE rule explanation
- Practice problems with answers
- Exam strategy notes

### BIO 150 Cell Division
- Detailed phase descriptions
- Memory tricks (PMAT)
- Key proteins to know
- Visual descriptions for diagrams

### HIST 201 Primary Sources
- Authentic document excerpts
- Multiple perspectives
- Analysis questions
- Citation requirements

## Benefits

1. **Realistic Testing**: Content mirrors actual course materials
2. **Professor Styles**: Each course has distinct voice
3. **Comprehensive Coverage**: Multiple document types
4. **RAG Optimization**: Structured for good retrieval

## Notes

- Documents stored in `ocr_text` field for searchability
- Content designed to test various AI capabilities
- Includes both factual and analytical material
- Perfect for demo videos! 