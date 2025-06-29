# T403 Study Guide Generator Test Plan

## Test Overview
Testing the Study Guide Generator feature that allows users to select multiple documents and generate AI-powered study guides.

## Test Environment
- User: Alice (a@test.com)
- Group: CS101 Study Group
- Existing documents in group (from previous testing)

## Test Cases

### 1. Document Selection UI
**Steps:**
1. Log in as Alice (a@test.com / 123456)
2. Navigate to CS101 Study Group
3. Go to Documents tab
4. Long press on a non-AI document

**Expected Results:**
- ✅ Selection mode activates
- ✅ Checkboxes appear on non-AI documents
- ✅ AI-generated documents (ending in "Study Guide AI.txt") cannot be selected
- ✅ Selected document count shows in header
- ✅ "Select all" / "Deselect all" toggle works

### 2. Study Guide Generation Flow
**Steps:**
1. Select 2-3 documents (e.g., Lecture 1, Assignment 1)
2. Tap the floating action button (book icon)
3. Verify modal opens with:
   - Selected documents listed
   - Subject auto-detected (should show "CS 101" or "Computer Science")
   - Option to override subject
4. Tap "Generate" button

**Expected Results:**
- ✅ Modal shows progress: "Preparing documents..." → "Analyzing documents..." → "Formatting study guide..." → "Saving study guide..."
- ✅ Generation takes 10-20 seconds
- ✅ Success toast appears
- ✅ Modal closes automatically
- ✅ Selection mode exits

### 3. Generated Study Guide Verification
**Steps:**
1. Look for new document in documents list
2. Verify naming: "{User}'s {Subject} Study Guide AI - {Date}.txt"
3. Check for AI badge on the document
4. Tap to view the study guide content

**Expected Results:**
- ✅ New study guide appears at top of list (most recent)
- ✅ Filename follows pattern: "Alice's CS 101 Study Guide AI - Jan 22.txt"
- ✅ AI badge clearly visible
- ✅ Document viewer opens and shows generated content
- ✅ Content includes organized study material from selected documents

### 4. Error Handling
**Test Cases:**

a) **No Documents Selected**
- Try to generate without selecting any documents
- Expected: Generate button disabled

b) **Network Error**
- Turn off network mid-generation
- Expected: Error message appears, modal stays open

c) **Cancel During Generation**
- Tap Cancel while generating
- Expected: Process stops, modal closes, no guide created

### 5. Edge Cases
**Test Cases:**

a) **Subject Detection**
- Select documents without clear course codes
- Expected: Subject field empty or generic

b) **Long Document Names**
- Select documents with very long filenames
- Expected: Names truncated with ellipsis in modal

c) **Many Documents**
- Select 5+ documents
- Expected: All show in scrollable list in modal

### 6. Performance Tests
**Metrics to Track:**
- Time from Generate tap to completion
- UI responsiveness during generation
- Memory usage with many documents selected

### 7. Theme Testing
**Steps:**
1. Switch between Day/Night themes
2. Test study guide generation in both themes

**Expected:**
- All UI elements properly themed
- Loading indicators visible in both themes
- Success/error states properly colored

## Test Data Needed
- CS101 Study Group should have:
  - At least 3-4 regular documents
  - Mix of lectures, assignments, notes
  - Some existing AI-generated guides to test filtering

## Success Criteria
- [ ] Document selection works smoothly
- [ ] Study guide generates successfully
- [ ] Generated content is relevant to selected documents
- [ ] UI provides clear feedback throughout
- [ ] Errors handled gracefully
- [ ] Performance acceptable (<30s generation)
- [ ] Theme consistency maintained

## Notes
- If documents lack substantial content, generation may still work but produce generic guides
- Pinecone indexing may require 20-30s for new documents before they're searchable
- Focus on UI/UX flow even if content quality is limited 