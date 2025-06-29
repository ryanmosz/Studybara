# LangSmith Setup Guide for Studybara

## Quick Setup Steps

### 1. Get Your API Key
1. Go to [smith.langchain.com](https://smith.langchain.com)
2. Click on your profile (top right) → "Settings"
3. Go to "API Keys" tab
4. Click "Create API Key"
5. Name it "studybara-dev"
6. Copy the key

### 2. Create Your Project
1. Go back to main dashboard
2. Make sure you're in "Personal" workspace (top left dropdown)
3. Click "Projects" in left sidebar
4. Click "New Project" button (blue button, top right)
5. **IMPORTANT**: Type the name "studybara-rag" and press ENTER
6. The project should now appear in your projects list

### 3. Add to .env.local
```bash
# Add these lines to your .env.local
LANGCHAIN_TRACING_V2=true
LANGCHAIN_API_KEY=ls__your_actual_api_key_here
LANGCHAIN_PROJECT=Studybara
LANGCHAIN_ENDPOINT=https://api.smith.langchain.com
```

### 4. Verify It's Working
After we implement the first chain, you'll see traces at:
```
https://smith.langchain.com/o/[your-org-id]/projects/p/studybara-rag
```

## What You'll See in LangSmith

### During Development:
```
📊 Trace View:
├─ Query: "What is recursion?"
├─ Document Retrieval (Pinecone)
│  ├─ Query Embedding: [0.123, -0.456, ...]
│  ├─ Results: 5 chunks found
│  └─ Latency: 89ms
├─ Context Building
│  ├─ Token Count: 2,341
│  └─ Documents: ["lecture-5.txt", "hw3.txt"]
└─ LLM Generation
   ├─ Model: gpt-4o-mini
   ├─ Temperature: 0.7
   ├─ Response: "Based on lecture 5..."
   ├─ Tokens: Input=2,341, Output=234
   └─ Latency: 1,234ms
```

### Common Issues You'll Catch:
1. **Empty retrievals** - Pinecone returning no results
2. **Token overflows** - Context too large
3. **Slow queries** - Which step is the bottleneck?
4. **Bad prompts** - See exactly what's sent to the LLM
5. **Metadata issues** - Wrong group filtering

## Pro Tips

1. **Use Tags**: Tag different types of queries
   ```typescript
   await chain.invoke({
     question: "What is recursion?",
     tags: ["question-type:concept", "course:cs101"]
   });
   ```

2. **Create Datasets**: Save good examples
   - Click on any trace
   - Click "Add to Dataset"
   - Use for regression testing

3. **Monitor Costs**: 
   - See token usage per query
   - Calculate costs in real-time
   - Identify expensive operations

4. **Debug Efficiently**:
   - Click any step to see inputs/outputs
   - Copy exact prompts for testing
   - Replay failed queries

## When to Check LangSmith

- ❌ User says "The answer is wrong"
- ❌ RAG returns irrelevant documents  
- ❌ Response time is slow
- ❌ Costs seem too high
- ✅ All of the above - check LangSmith!

## Development Workflow

1. **Write code** with LangChain
2. **Run query** in the app
3. **Check LangSmith** for the trace
4. **Identify issues** in the visual trace
5. **Fix and repeat**

No more console.log() debugging! 🎉 