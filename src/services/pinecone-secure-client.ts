/**
 * Secure Pinecone client for React Native
 * Uses Supabase Edge Functions to protect API keys
 */

import { supabase } from './supabase';

export class SecurePineconeClient {
  private edgeFunctionUrl: string;

  constructor() {
    // Get the Supabase project URL from the existing client
    const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
    // Edge function URL format: https://[project-ref].supabase.co/functions/v1/[function-name]
    this.edgeFunctionUrl = `${supabaseUrl}/functions/v1/pinecone-api`;
  }

  private async callEdgeFunction(data: any) {
    // Get the current session to authenticate
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    
    if (sessionError || !session) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(this.edgeFunctionUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`,
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();
    
    if (!result.success) {
      throw new Error(result.error || 'Edge function error');
    }

    return result.data;
  }

  async upsert(vectors: Array<{ id: string; values: number[]; metadata?: any }>, namespace?: string) {
    return this.callEdgeFunction({
      operation: 'upsert',
      vectors,
      namespace,
    });
  }

  async query(vector: number[], topK: number = 5, namespace?: string) {
    return this.callEdgeFunction({
      operation: 'query',
      vector,
      topK,
      namespace,
    });
  }

  async deleteAll(namespace: string) {
    return this.callEdgeFunction({
      operation: 'delete',
      namespace,
    });
  }
}

// Export a singleton instance
export const securePineconeClient = new SecurePineconeClient(); 