# Secure Pinecone Setup with Supabase Edge Functions

## What Changed

We've moved from client-side Pinecone calls to a secure backend architecture:

```
Before: React Native App → Pinecone (API key exposed!)
After:  React Native App → Supabase Edge Function → Pinecone (API key secure!)
```

## Edge Function Deployed

The `pinecone-api` edge function is now deployed to your Supabase project at:
```
https://hordiavathuwzaggjuwy.supabase.co/functions/v1/pinecone-api
```

## Required Setup

### 1. Set Environment Variables in Supabase Dashboard

Go to your [Supabase Dashboard](https://app.supabase.com/project/hordiavathuwzaggjuwy/settings/vault) and add:

- `PINECONE_API_KEY`: Your Pinecone API key (same as your current EXPO_PUBLIC_PINECONE_API_KEY)
- `PINECONE_HOST`: Your Pinecone index host (same as your current EXPO_PUBLIC_PINECONE_HOST)

### 2. Remove Client-Side API Keys

Once the edge function is working, you should remove these from your `.env.local`:
- ❌ `EXPO_PUBLIC_PINECONE_API_KEY` (no longer needed in app)
- ❌ `EXPO_PUBLIC_PINECONE_HOST` (no longer needed in app)

Keep these:
- ✅ `EXPO_PUBLIC_OPENAI_API_KEY` (still used client-side for embeddings)
- ✅ Other Supabase and LangChain variables

## Benefits

1. **Security**: Your Pinecone API key is never exposed to users
2. **Access Control**: Edge function verifies user is member of the group
3. **Future-Proof**: Can add rate limiting, usage tracking, etc.

## How It Works

1. User performs action (e.g., asks a question)
2. App generates embeddings using OpenAI (client-side)
3. App sends embeddings to Supabase edge function
4. Edge function verifies user authentication
5. Edge function verifies user has access to the group
6. Edge function calls Pinecone with secure API key
7. Results returned to app

## Testing

The app will automatically use the secure client. Just make sure:
1. You're logged in (edge function requires authentication)
2. You're a member of the group you're querying

## Monitoring

View edge function logs in Supabase Dashboard:
- [Edge Function Logs](https://app.supabase.com/project/hordiavathuwzaggjuwy/functions/pinecone-api/logs) 