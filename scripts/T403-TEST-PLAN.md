# T403 Study Guide Generator - Manual Test Plan

## Prerequisites
1. Run mock data creation: `python3 scripts/create-mock-course-data.py`
2. Log in with test user: `a@test.com / 123456`
3. Navigate to any course group (CS 101, MATH 201, BIO 150, or HIST 201)

## Test Cases

### Test 1: Enter Selection Mode
1. Go to Documents tab in any course group
2. **Long press** any document (not an AI-generated one)
3. ✅ Verify: Checkboxes appear
4. ✅ Verify: Selection header shows "1 selected"
5. ✅ Verify: AI-generated documents are grayed out

### Test 2: Multi-Select Documents
1. In selection mode, tap 2-3 more documents
2. ✅ Verify: Selected documents show blue checkboxes
3. ✅ Verify: Selected documents have blue border
4. ✅ Verify: Header shows correct count
5. ✅ Verify: Floating action button appears (book icon)

### Test 3: Select All/Deselect All
1. Tap "Select all" in header
2. ✅ Verify: All non-AI documents are selected
3. Tap "Deselect all"
4. ✅ Verify: All documents are deselected
5. ✅ Verify: Selection mode exits

### Test 4: Generate Study Guide
1. Select 2-3 documents from same course
2. Tap the floating action button (book icon)
3. ✅ Verify: Study Guide Modal appears
4. ✅ Verify: Selected documents are listed
5. ✅ Verify: Subject is auto-detected (e.g., "CS 101")
6. Tap "Generate"
7. ✅ Verify: Progress messages appear:
   - "Preparing documents..."
   - "Analyzing documents..."
   - "Formatting study guide..."
   - "Saving study guide..."
8. ✅ Verify: Success message appears
9. ✅ Verify: Modal closes automatically

### Test 5: Verify Generated Study Guide
1. After generation, check Documents tab
2. ✅ Verify: New document appears at top with name format:
   - "Alice's CS 101 Study Guide AI - Dec 18.txt"
3. ✅ Verify: Document has AI badge (sparkle icon)
4. Tap to view the study guide
5. ✅ Verify: Content includes:
   - Key topics outline
   - Detailed summaries
   - Examples from selected documents
   - Practice questions

### Test 6: Subject Override
1. Select documents again
2. In modal, change subject to "Programming"
3. Generate guide
4. ✅ Verify: Filename uses "Programming" instead of auto-detected subject

### Test 7: Error Handling
1. Turn on airplane mode
2. Try to generate study guide
3. ✅ Verify: Error message appears
4. ✅ Verify: Can close modal and try again

## Expected Results

✅ **Selection Mode**: Smooth multi-select with visual feedback
✅ **Auto-Detection**: Correctly identifies CS 101, MATH 201, etc.
✅ **Generation**: Takes 5-10 seconds with progress updates
✅ **Study Guide Quality**: Comprehensive, well-structured content
✅ **File Naming**: Correct format with user name, subject, and date
✅ **AI Badge**: Clear visual indicator for generated guides

## Notes

- Study guides are excluded from future selections (can't generate from AI content)
- Each generation creates a unique document with current date
- Content should be specific to selected documents, not all group documents
- Pinecone indexing may add 15-20 second delay for newly uploaded documents 