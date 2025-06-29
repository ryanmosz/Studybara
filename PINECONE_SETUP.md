# Pinecone Setup for React Native

## Required Environment Variable

You need to add your Pinecone index host to your `.env.local` file:

```
EXPO_PUBLIC_PINECONE_HOST=your-index-host.pinecone.io
```

## How to Find Your Index Host

1. Go to [Pinecone Console](https://app.pinecone.io/)
2. Select your project
3. Click on your index name
4. Look for the "Host" field in the index details
5. Copy the full host (without https://)

Example format:
```
pinecone-index-1536-abc123.svc.us-west1-gcp-free.pinecone.io
```

## Already Set Variables

You already have these in your `.env.local`:
- `EXPO_PUBLIC_PINECONE_API_KEY`
- `EXPO_PUBLIC_PINECONE_INDEX_TWO`

## Note

The app will try to guess the host URL if not provided, but it's better to set it explicitly for reliability. 