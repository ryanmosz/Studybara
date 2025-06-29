/**
 * Minimal Pinecone client for React Native
 * Uses direct HTTP requests to avoid Node.js dependencies
 */

interface PineconeConfig {
  apiKey: string;
  host?: string;
}

export class PineconeClient {
  private apiKey: string;
  private indexUrl: string;

  constructor(config: PineconeConfig) {
    this.apiKey = config.apiKey;
    
    // Use provided host or construct from environment
    if (config.host) {
      this.indexUrl = `https://${config.host}`;
    } else if (process.env.EXPO_PUBLIC_PINECONE_HOST) {
      this.indexUrl = `https://${process.env.EXPO_PUBLIC_PINECONE_HOST}`;
    } else {
      // Fallback: try to construct from index name and environment
      // This is a guess - you should provide EXPO_PUBLIC_PINECONE_HOST
      const indexName = process.env.EXPO_PUBLIC_PINECONE_INDEX_TWO || 'pinecone-index-1536';
      const environment = process.env.EXPO_PUBLIC_PINECONE_ENVIRONMENT || 'us-west1-gcp-free';
      console.warn('[PineconeClient] No host provided. Add EXPO_PUBLIC_PINECONE_HOST to your .env.local');
      console.warn('[PineconeClient] Get this from your Pinecone console index details');
      this.indexUrl = `https://${indexName}.svc.${environment}.pinecone.io`;
    }
    
    console.log('[PineconeClient] Using index URL:', this.indexUrl);
  }

  async upsert(vectors: Array<{ id: string; values: number[]; metadata?: any }>, namespace?: string) {
    const response = await fetch(`${this.indexUrl}/vectors/upsert`, {
      method: 'POST',
      headers: {
        'Api-Key': this.apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        vectors,
        namespace,
      }),
    });

    if (!response.ok) {
      throw new Error(`Pinecone upsert failed: ${await response.text()}`);
    }

    return response.json();
  }

  async query(vector: number[], topK: number = 5, namespace?: string) {
    const response = await fetch(`${this.indexUrl}/query`, {
      method: 'POST',
      headers: {
        'Api-Key': this.apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        vector,
        topK,
        namespace,
        includeMetadata: true,
      }),
    });

    if (!response.ok) {
      throw new Error(`Pinecone query failed: ${await response.text()}`);
    }

    return response.json();
  }

  async deleteAll(namespace: string) {
    const response = await fetch(`${this.indexUrl}/vectors/delete`, {
      method: 'POST',
      headers: {
        'Api-Key': this.apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        deleteAll: true,
        namespace,
      }),
    });

    if (!response.ok) {
      throw new Error(`Pinecone delete failed: ${await response.text()}`);
    }

    return response.json();
  }
}

// Initialize the client
export const pineconeClient = new PineconeClient({
  apiKey: process.env.EXPO_PUBLIC_PINECONE_API_KEY!,
  host: process.env.EXPO_PUBLIC_PINECONE_HOST,
}); 