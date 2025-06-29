import OpenAI from 'openai';
import { ChatCompletionMessageParam } from 'openai/resources/chat/completions';
import { supabase } from './supabase';

/**
 * OpenAI service wrapper for Studybara
 * Handles all AI operations including embeddings, chat, and content generation
 */

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.EXPO_PUBLIC_OPENAI_API_KEY!,
  dangerouslyAllowBrowser: true, // Required for React Native
});

// Constants
const EMBEDDING_MODEL = 'text-embedding-ada-002';
const CHAT_MODEL = 'o3-mini';
const MAX_TOKENS_CHAT = 2000;
const MAX_TOKENS_STUDY_GUIDE = 3000;
const MAX_TOKENS_QUIZ = 1500;

/**
 * Error wrapper for OpenAI API calls
 */
const handleOpenAIError = (error: any): never => {
  console.error('OpenAI API Error:', error);
  
  if (error?.error?.message) {
    throw new Error(`OpenAI Error: ${error.error.message}`);
  } else if (error?.message) {
    throw new Error(`OpenAI Error: ${error.message}`);
  } else {
    throw new Error('An unknown OpenAI error occurred');
  }
};

/**
 * Generate embeddings for text content
 * @param text - The text to generate embeddings for
 * @returns Array of numbers representing the embedding vector
 */
export const generateEmbedding = async (text: string): Promise<number[]> => {
  try {
    const response = await openai.embeddings.create({
      model: EMBEDDING_MODEL,
      input: text,
    });

    return response.data[0].embedding;
  } catch (error) {
    handleOpenAIError(error);
  }
};

/**
 * Generate embeddings for multiple texts in batch
 * @param texts - Array of texts to generate embeddings for
 * @returns Array of embedding vectors
 */
export const generateEmbeddings = async (texts: string[]): Promise<number[][]> => {
  try {
    const response = await openai.embeddings.create({
      model: EMBEDDING_MODEL,
      input: texts,
    });

    return response.data.map(item => item.embedding);
  } catch (error) {
    handleOpenAIError(error);
  }
};

/**
 * Generate a chat completion with optional context
 * @param messages - Array of chat messages
 * @param context - Optional context from documents
 * @returns The assistant's response
 */
export const generateChatCompletion = async (
  messages: ChatCompletionMessageParam[],
  context?: string
): Promise<string> => {
  try {
    // Prepend context if provided
    const messagesWithContext: ChatCompletionMessageParam[] = context
      ? [
          {
            role: 'system',
            content: `You are a helpful study assistant. Use the following context from the group's documents to answer questions:\n\n${context}`
          },
          ...messages
        ]
      : messages;

    const completionParams: any = {
      model: CHAT_MODEL,
      messages: messagesWithContext,
      max_tokens: MAX_TOKENS_CHAT,
    };
    
    // o3-mini doesn't support temperature parameter
    if (CHAT_MODEL !== 'o3-mini') {
      completionParams.temperature = 0.7;
    }
    
    const response = await openai.chat.completions.create(completionParams);

    return response.choices[0]?.message?.content || 'No response generated';
  } catch (error) {
    handleOpenAIError(error);
  }
};

/**
 * Generate a study guide from document content
 * @param documentContents - Array of document contents
 * @param documentNames - Array of document names for reference
 * @returns Formatted study guide
 */
export const generateStudyGuide = async (
  documentContents: string[],
  documentNames: string[]
): Promise<string> => {
  try {
    const combinedContent = documentContents
      .map((content, index) => `--- Document: ${documentNames[index]} ---\n${content}`)
      .join('\n\n');

    const prompt = `Based on the following documents, create a comprehensive study guide with two sections:

1. A bullet-point outline of all key topics and concepts
2. Summary paragraphs that explain the main ideas in detail

Documents:
${combinedContent}

Format the response as a well-structured study guide that students can use to review the material.`;

    const completionParams: any = {
      model: CHAT_MODEL,
      messages: [
        {
          role: 'system',
          content: 'You are an expert educator creating study guides for college students.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: MAX_TOKENS_STUDY_GUIDE,
    };
    
    // o3-mini doesn't support temperature parameter
    if (CHAT_MODEL !== 'o3-mini') {
      completionParams.temperature = 0.5;
    }
    
    const response = await openai.chat.completions.create(completionParams);

    return response.choices[0]?.message?.content || 'Failed to generate study guide';
  } catch (error) {
    handleOpenAIError(error);
  }
};

/**
 * Quiz question types
 */
export interface QuizQuestion {
  type: 'multiple-choice' | 'fill-in-the-blank' | 'open-ended';
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

/**
 * Generate practice questions from document content
 * @param documentContent - Content to generate questions from
 * @param count - Number of questions to generate
 * @param topic - Optional specific topic to focus on
 * @returns Array of quiz questions
 */
export const generateQuizQuestions = async (
  documentContent: string,
  count: number = 5,
  topic?: string
): Promise<QuizQuestion[]> => {
  try {
    const topicInstruction = topic 
      ? `Focus the questions on the topic: "${topic}".` 
      : 'Cover various topics from the content.';

    const prompt = `Based on the following content, generate ${count} practice questions. ${topicInstruction}

Content:
${documentContent}

Generate a mix of question types:
- Multiple choice questions (provide 4 options)
- Fill-in-the-blank questions
- Open-ended questions

Return the questions in this exact JSON format:
[
  {
    "type": "multiple-choice",
    "question": "Question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": "Option B",
    "explanation": "Explanation of why this is correct"
  },
  {
    "type": "fill-in-the-blank",
    "question": "The _____ is responsible for...",
    "correctAnswer": "answer",
    "explanation": "Explanation here"
  },
  {
    "type": "open-ended",
    "question": "Explain the concept of...",
    "correctAnswer": "Key points that should be mentioned",
    "explanation": "Full explanation"
  }
]`;

    const completionParams: any = {
      model: CHAT_MODEL,
      messages: [
        {
          role: 'system',
          content: 'You are an expert educator creating practice questions for college students. Always return valid JSON.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: MAX_TOKENS_QUIZ,
      response_format: { type: 'json_object' }
    };
    
    // o3-mini doesn't support temperature parameter
    if (CHAT_MODEL !== 'o3-mini') {
      completionParams.temperature = 0.7;
    }
    
    const response = await openai.chat.completions.create(completionParams);

    const content = response.choices[0]?.message?.content || '[]';
    
    // Parse the JSON response
    try {
      const parsed = JSON.parse(content);
      // Handle if the response is wrapped in an object
      const questions = Array.isArray(parsed) ? parsed : parsed.questions || [];
      return questions;
    } catch (parseError) {
      console.error('Failed to parse quiz questions:', parseError);
      return [];
    }
  } catch (error) {
    handleOpenAIError(error);
  }
};

/**
 * Chunk text into smaller segments for embedding
 * @param text - Text to chunk
 * @param maxTokens - Maximum tokens per chunk (roughly 1 token = 0.75 words)
 * @returns Array of text chunks
 */
export const chunkText = (text: string, maxTokens: number = 1000): string[] => {
  // Simple chunking by paragraphs first
  const paragraphs = text.split('\n\n').filter(p => p.trim());
  const chunks: string[] = [];
  let currentChunk = '';
  
  for (const paragraph of paragraphs) {
    // Rough estimate: 1 token ≈ 4 characters
    const estimatedTokens = (currentChunk.length + paragraph.length) / 4;
    
    if (estimatedTokens > maxTokens && currentChunk) {
      chunks.push(currentChunk.trim());
      currentChunk = paragraph;
    } else {
      currentChunk += (currentChunk ? '\n\n' : '') + paragraph;
    }
  }
  
  if (currentChunk) {
    chunks.push(currentChunk.trim());
  }
  
  // If we have very large chunks, split them further
  const finalChunks: string[] = [];
  for (const chunk of chunks) {
    if (chunk.length / 4 > maxTokens) {
      // Split by sentences
      const sentences = chunk.match(/[^.!?]+[.!?]+/g) || [chunk];
      let subChunk = '';
      
      for (const sentence of sentences) {
        if ((subChunk.length + sentence.length) / 4 > maxTokens && subChunk) {
          finalChunks.push(subChunk.trim());
          subChunk = sentence;
        } else {
          subChunk += ' ' + sentence;
        }
      }
      
      if (subChunk) {
        finalChunks.push(subChunk.trim());
      }
    } else {
      finalChunks.push(chunk);
    }
  }
  
  return finalChunks;
};

/**
 * Retrieve relevant documents using vector similarity search
 * @param query - User's query to search for
 * @param groupId - Group ID to scope the search
 * @param limit - Maximum number of documents to retrieve
 * @returns Array of relevant document chunks with metadata
 */
export const retrieveRelevantDocuments = async (
  query: string,
  groupId: string,
  limit: number = 5
): Promise<Array<{ content: string; filename: string; similarity: number }>> => {
  try {
    // 1. Generate embedding for the query
    const queryEmbedding = await generateEmbedding(query);
    
    // 2. Perform vector similarity search using Supabase RPC
    const { data, error } = await supabase.rpc('match_documents', {
      query_embedding: queryEmbedding,
      match_threshold: 0.7, // Cosine similarity threshold
      match_count: limit,
      p_group_id: groupId
    });
    
    if (error) {
      console.error('Error in vector search:', error);
      // Fallback to basic search if vector search fails
      return await fallbackTextSearch(query, groupId, limit);
    }
    
    return data || [];
  } catch (error) {
    console.error('Error retrieving documents:', error);
    // Fallback to basic search
    return await fallbackTextSearch(query, groupId, limit);
  }
};

/**
 * Fallback text search when vector search is unavailable
 * @param query - Search query
 * @param groupId - Group ID
 * @param limit - Result limit
 * @returns Array of documents
 */
const fallbackTextSearch = async (
  query: string,
  groupId: string,
  limit: number
): Promise<Array<{ content: string; filename: string; similarity: number }>> => {
  try {
    // Fetch all documents for the group
    const { data: documents, error } = await supabase
      .from('documents')
      .select('filename, file_url')
      .eq('group_id', groupId)
      .order('created_at', { ascending: false })
      .limit(limit);
    
    if (error || !documents) return [];
    
    // For now, return all documents with a default similarity
    // In production, you'd want to implement proper text search
    const results = await Promise.all(
      documents.map(async (doc) => {
        try {
          // Fetch document content
          const response = await fetch(doc.file_url);
          const content = await response.text();
          
          return {
            content: content.substring(0, 1000), // Limit content size
            filename: doc.filename,
            similarity: 0.5 // Default similarity for fallback
          };
        } catch {
          return null;
        }
      })
    );
    
    return results.filter(Boolean) as any[];
  } catch (error) {
    console.error('Fallback search error:', error);
    return [];
  }
};

/**
 * Build context from retrieved documents for LLM
 * @param documents - Retrieved documents
 * @returns Formatted context string
 */
export const buildRAGContext = (
  documents: Array<{ content: string; filename: string; similarity: number }>
): string => {
  if (documents.length === 0) {
    return 'No relevant documents found in the group.';
  }
  
  return documents
    .map((doc, index) => 
      `Document ${index + 1} (${doc.filename}):\n${doc.content}\n`
    )
    .join('\n---\n');
};

/**
 * Generate a RAG-enhanced response
 * @param query - User's question
 * @param groupId - Group ID for document scope
 * @returns AI response with context
 */
export const generateRAGResponse = async (
  query: string,
  groupId: string
): Promise<string> => {
  try {
    // 1. Retrieve relevant documents
    const relevantDocs = await retrieveRelevantDocuments(query, groupId);
    
    // 2. Build context from documents
    const context = buildRAGContext(relevantDocs);
    
    // 3. Generate response with context
    const messages: ChatCompletionMessageParam[] = [
      {
        role: 'user',
        content: query
      }
    ];
    
    return await generateChatCompletion(messages, context);
  } catch (error) {
    console.error('Error generating RAG response:', error);
    throw error;
  }
};

/**
 * Estimate token count for text (rough approximation)
 * @param text - Text to estimate tokens for
 * @returns Estimated token count
 */
export const estimateTokens = (text: string): number => {
  // Rough estimate: 1 token ≈ 4 characters or 0.75 words
  return Math.ceil(text.length / 4);
}; 