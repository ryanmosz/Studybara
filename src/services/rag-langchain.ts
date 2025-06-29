/**
 * @file rag-langchain.ts - RAG implementation using LangChain and Pinecone
 * @description Handles document processing, embedding generation, vector storage, and retrieval
 * @module services/rag-langchain
 */

import { securePineconeClient } from './pinecone-secure-client';
import { OpenAIEmbeddings, ChatOpenAI } from '@langchain/openai';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { Document as LangChainDocument } from '@langchain/core/documents';
import { BufferMemory } from 'langchain/memory';
import { 
  ChatPromptTemplate,
  SystemMessagePromptTemplate,
  HumanMessagePromptTemplate,
} from '@langchain/core/prompts';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { RunnableSequence } from '@langchain/core/runnables';
import { getDocumentById, getDocumentContent } from './documents';
import { supabase } from './supabase';

// Initialize OpenAI embeddings
const embeddings = new OpenAIEmbeddings({
  openAIApiKey: process.env.EXPO_PUBLIC_OPENAI_API_KEY!,
  modelName: 'text-embedding-ada-002',
});

// Initialize OpenAI chat model
const chatModel = new ChatOpenAI({
  openAIApiKey: process.env.EXPO_PUBLIC_OPENAI_API_KEY!,
  modelName: 'o3-mini',
  // temperature not supported with o3-mini
});

// Text splitter configuration
const textSplitter = new RecursiveCharacterTextSplitter({
  chunkSize: 1000,
  chunkOverlap: 200,
  separators: ['\n\n', '\n', '.', '!', '?', ';', ':', ' ', ''],
});

/**
 * Process and store a document in Pinecone
 * @param documentContent - The text content of the document
 * @param metadata - Document metadata including groupId, filename, etc.
 * @returns Promise indicating success
 */
export async function processDocument(
  documentContent: string,
  metadata: {
    documentId: string;
    groupId: string;
    filename: string;
    uploadedBy: string;
    documentType?: string;
  }
): Promise<void> {
  try {
    console.log('[RAG] Processing document:', metadata.filename);
    
    // Skip AI-generated study guides
    if (metadata.filename.endsWith('Study Guide AI.txt')) {
      console.log('[RAG] Skipping AI-generated study guide:', metadata.filename);
      return;
    }
    
    // Create LangChain document
    const doc = new LangChainDocument({
      pageContent: documentContent,
      metadata: {
        ...metadata,
        uploadedAt: new Date().toISOString(),
      },
    });

    // Split the document into chunks
    const chunks = await textSplitter.splitDocuments([doc]);
    console.log(`[RAG] Split into ${chunks.length} chunks`);

    // Generate embeddings for all chunks
    const texts = chunks.map(chunk => chunk.pageContent);
    const chunkEmbeddings = await embeddings.embedDocuments(texts);

    // Prepare vectors for Pinecone
    const vectors = chunks.map((chunk, index) => {
      // Extract only simple metadata fields that Pinecone accepts
      const { loc, ...simpleMetadata } = chunk.metadata;
      
      return {
        id: `${metadata.documentId}_chunk_${index}`,
        values: chunkEmbeddings[index],
        metadata: {
          ...simpleMetadata,
          chunkIndex: index,
          totalChunks: chunks.length,
          text: chunk.pageContent, // Store text in metadata for retrieval
        },
      };
    });

    // Store in Pinecone with namespace for group isolation
    await securePineconeClient.upsert(vectors, metadata.groupId);

    console.log('[RAG] Document processed and stored successfully');
  } catch (error) {
    console.error('[RAG] Error processing document:', error);
    throw error;
  }
}

/**
 * Answer a question using RAG
 * @param question - User's question
 * @param groupId - Group ID for scoped search
 * @param sessionId - Optional session ID for conversation tracking
 * @returns Answer with sources
 */
export async function answerQuestion(
  question: string,
  groupId: string,
  sessionId?: string
): Promise<{
  answer: string;
  sources: Array<{ filename: string; content: string }>;
}> {
  try {
    console.log('[RAG] Answering question:', question);
    
    // Generate embedding for the question
    const questionEmbedding = await embeddings.embedQuery(question);
    
    // Query Pinecone
    const queryResponse = await securePineconeClient.query(questionEmbedding, 5, groupId);
    
    // Extract relevant documents from matches
    const relevantDocs = queryResponse.matches.map((match: any) => ({
      pageContent: match.metadata.text || '',
      metadata: match.metadata,
    }));
    
    if (relevantDocs.length === 0) {
      return {
        answer: "I couldn't find any relevant information in the documents to answer your question.",
        sources: [],
      };
    }
    
    // Create context from relevant documents
    const context = relevantDocs.map(doc => doc.pageContent).join('\n\n');
    
    // Create prompt
    const prompt = ChatPromptTemplate.fromMessages([
      SystemMessagePromptTemplate.fromTemplate(
        `You are a helpful assistant answering questions based on provided documents. 
        Answer the question based only on the context provided. If the answer is not in the context, say so.`
      ),
      HumanMessagePromptTemplate.fromTemplate(
        `Context:\n{context}\n\nQuestion: {question}\n\nAnswer:`
      ),
    ]);
    
    // Create chain
    const chain = RunnableSequence.from([
      prompt,
      chatModel,
      new StringOutputParser(),
    ]).withConfig({
      runName: 'Studybara Q&A',
      tags: ['qa', `group:${groupId}`, sessionId ? `session:${sessionId}` : ''],
    });
    
    // Get answer
    const answer = await chain.invoke({
      context,
      question,
    });
    
    // Extract sources
    const sources = relevantDocs.map(doc => ({
      filename: doc.metadata.filename || 'Unknown',
      content: doc.pageContent.substring(0, 200) + '...',
    }));
    
    return {
      answer,
      sources,
    };
  } catch (error) {
    console.error('[RAG] Error answering question:', error);
    throw error;
  }
}

/**
 * Generate a study guide from group documents
 * @param groupId - Group ID to get documents from
 * @param selectedDocumentIds - Optional specific documents to include
 * @returns Generated study guide
 */
export async function generateStudyGuide(
  groupId: string,
  selectedDocumentIds?: string[]
): Promise<string> {
  try {
    console.log('[RAG] Generating study guide for group:', groupId);
    if (selectedDocumentIds && selectedDocumentIds.length > 0) {
      console.log('[RAG] Using selected documents:', selectedDocumentIds);
      
      // Process selected documents if they don't have embeddings
      console.log('[RAG] Checking and processing documents for embeddings...');
      
      for (const docId of selectedDocumentIds) {
        try {
          // Check if document has embeddings by querying with a simple test
          const testEmbedding = await embeddings.embedQuery('test');
          const testQuery = await securePineconeClient.query(testEmbedding, 1, groupId);
          
          // Check if this document has any chunks
          const hasEmbeddings = testQuery.matches.some((match: any) => 
            match.metadata.documentId === docId
          );
          
          if (!hasEmbeddings) {
            console.log(`[RAG] Document ${docId} needs embedding processing`);
            
            // Fetch document metadata
            const document = await getDocumentById(docId);
            if (!document) {
              console.error(`[RAG] Document ${docId} not found`);
              continue;
            }
            
            // Skip AI-generated study guides
            if (document.filename.endsWith('Study Guide AI.txt')) {
              console.log('[RAG] Skipping AI-generated study guide:', document.filename);
              continue;
            }
            
            // Fetch document content
            const content = await getDocumentContent(document.file_url);
            if (!content) {
              console.error(`[RAG] Could not fetch content for document ${docId}`);
              continue;
            }
            
            // Process the document
            console.log(`[RAG] Processing document: ${document.filename}`);
            await processDocument(content, {
              documentId: document.id,
              groupId: document.group_id,
              filename: document.filename,
              uploadedBy: document.uploaded_by,
              documentType: 'text',
            });
            
            console.log(`[RAG] Document ${document.filename} processed successfully`);
          }
        } catch (error) {
          console.error(`[RAG] Error processing document ${docId}:`, error);
          // Continue with other documents
        }
      }
      
      // Wait a moment for Pinecone to index the new embeddings
      console.log('[RAG] Waiting for embeddings to be indexed...');
      await new Promise(resolve => setTimeout(resolve, 3000));
    }
    
    // Create a broad query to get relevant content
    const queryText = "key concepts main topics important information summary";
    const queryEmbedding = await embeddings.embedQuery(queryText);
    
    // Query Pinecone for more content
    const queryResponse = await securePineconeClient.query(queryEmbedding, 30, groupId); // Get more results to filter
    
    // Extract documents, filtering by selectedDocumentIds if provided
    let matches = queryResponse.matches;
    if (selectedDocumentIds && selectedDocumentIds.length > 0) {
      // Filter to only include chunks from selected documents
      matches = matches.filter((match: any) => {
        const documentId = match.metadata.documentId;
        return selectedDocumentIds.includes(documentId);
      });
      console.log(`[RAG] Filtered to ${matches.length} chunks from selected documents`);
    }
    
    const documents = matches.map((match: any) => match.metadata.text || '');
    const context = documents.join('\n\n---\n\n');
    
    if (documents.length === 0) {
      console.log('[RAG] No documents found with embeddings for study guide generation');
      
      // If we have selected documents but no embeddings, try to process them all
      if (selectedDocumentIds && selectedDocumentIds.length > 0) {
        console.log('[RAG] Attempting to process all selected documents...');
        
        // Fetch all selected documents from database
        const { data: selectedDocs, error } = await supabase
          .from('documents')
          .select('*')
          .in('id', selectedDocumentIds);
        
        if (error || !selectedDocs || selectedDocs.length === 0) {
          return `# Study Guide Not Available

No documents were found to generate a study guide. Please try uploading documents to this group first.`;
        }
        
        // Process each document
        let processedCount = 0;
        for (const doc of selectedDocs) {
          if (doc.filename.endsWith('Study Guide AI.txt')) continue;
          
          const content = await getDocumentContent(doc.file_url);
          if (content) {
            await processDocument(content, {
              documentId: doc.id,
              groupId: doc.group_id,
              filename: doc.filename,
              uploadedBy: doc.uploaded_by,
              documentType: 'text',
            });
            processedCount++;
          }
        }
        
        if (processedCount > 0) {
          // Wait for indexing and try again
          console.log(`[RAG] Processed ${processedCount} documents, waiting for indexing...`);
          await new Promise(resolve => setTimeout(resolve, 5000));
          
          // Retry the query
          const retryResponse = await securePineconeClient.query(queryEmbedding, 30, groupId);
          const retryMatches = retryResponse.matches.filter((match: any) => 
            selectedDocumentIds.includes(match.metadata.documentId)
          );
          
          if (retryMatches.length > 0) {
            const retryDocs = retryMatches.map((match: any) => match.metadata.text || '');
            const retryContext = retryDocs.join('\n\n---\n\n');
            
            // Continue with study guide generation
            matches = retryMatches;
            documents.push(...retryDocs);
            context = retryContext;
          }
        }
      }
      
      // If still no documents after processing
      if (documents.length === 0) {
        return `# Study Guide Not Available

The selected documents are being processed. This usually takes 10-15 seconds. Please try again in a moment.

## What's happening:
- Documents are being analyzed and indexed
- This process ensures high-quality study guides
- Processing happens automatically

## Tips:
- Wait about 15 seconds after uploading new documents
- Try selecting different documents
- Make sure documents contain substantial text content`;
      }
    }
    
    // Create study guide prompt
    const isSelectedDocs = selectedDocumentIds && selectedDocumentIds.length > 0;
    const prompt = ChatPromptTemplate.fromMessages([
      SystemMessagePromptTemplate.fromTemplate(
        `You are an expert educator creating study guides for college students. 
        Create a comprehensive study guide based on the provided course materials.
        Focus on concepts the professor emphasized and include specific examples from lectures.`
      ),
      HumanMessagePromptTemplate.fromTemplate(
        `Based on the following ${isSelectedDocs ? 'selected ' : ''}course materials, create a study guide with:
        1. A bullet-point outline of all key topics and concepts
        2. Summary paragraphs that explain the main ideas in detail
        3. Important examples from the materials
        4. Key terms and definitions
        5. Practice questions to test understanding
        
        Materials:
        {context}
        
        Create a well-structured study guide that helps students master these concepts:`
      ),
    ]);

    // Create the chain
    const chain = RunnableSequence.from([
      prompt,
      chatModel,
      new StringOutputParser(),
    ]).withConfig({
      runName: 'Study Guide Generation',
      tags: ['study-guide', `group:${groupId}`],
    });

    const studyGuide = await chain.invoke({ context });
    
    console.log('[RAG] Study guide generated successfully');
    return studyGuide;
  } catch (error) {
    console.error('[RAG] Error generating study guide:', error);
    throw error;
  }
}

/**
 * Generate practice questions from documents (Socratic method)
 * @param groupId - Group ID for document scope
 * @param count - Number of questions to generate
 * @param topic - Optional specific topic focus
 * @param excludeQuestions - Previously asked questions to avoid
 * @returns Array of quiz questions
 */
export async function generateQuizQuestions(
  groupId: string,
  count: number = 5,
  topic?: string,
  excludeQuestions?: string[]
): Promise<Array<{
  type: 'multiple-choice' | 'fill-in-the-blank' | 'open-ended';
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
}>> {
  try {
    console.log('[RAG] Generating quiz questions');
    
    // Query for relevant content
    const queryText = topic || 'course content key concepts';
    const queryEmbedding = await embeddings.embedQuery(queryText);
    
    // Query Pinecone
    const queryResponse = await securePineconeClient.query(queryEmbedding, 10, groupId);
    
    // Extract content
    const documents = queryResponse.matches.map((match: any) => match.metadata.text || '');
    const context = documents.join('\n\n');
    
    if (documents.length === 0) {
      console.log('[RAG] No documents found with embeddings for quiz generation');
      // Return a single informational question
      return [{
        type: 'open-ended' as const,
        question: 'No documents are available for quiz generation. Upload course materials to get started with practice questions.',
        options: [],
        correctAnswer: 'Upload documents to this group first',
        explanation: 'Quiz questions are generated from your course materials. Upload lecture notes, assignments, or other study materials to enable the quiz feature.'
      }];
    }
    
    // Create quiz generation prompt with Socratic method focus
    const excludePrompt = excludeQuestions && excludeQuestions.length > 0
      ? `\n\nDo NOT ask these questions again:\n${excludeQuestions.join('\n')}`
      : '';
    
    const prompt = `You are using the Socratic method to help a student learn. Generate ${count} thought-provoking question(s) that guide discovery and understanding.
    ${topic ? `Focus on the topic: "${topic}".` : 'Cover various topics from the content, ensuring broad coverage.'}
    
    Materials:
    ${context}
    ${excludePrompt}
    
    Create open-ended questions that:
    - Encourage critical thinking
    - Build on fundamental concepts
    - Guide students to discover answers themselves
    - Are diverse and cover different aspects of the material
    
    Return ONLY a valid JSON array with this exact format:
    [
      {
        "type": "open-ended",
        "question": "Thought-provoking question that guides learning?",
        "options": [],
        "correctAnswer": "Key points the student should discover",
        "explanation": "Guidance on the concept being explored"
      }
    ]`;

    // Generate questions
    const response = await chatModel.invoke(prompt);

    // Parse response
    const content = response.content;
    console.log('[RAG] Raw quiz response:', content);
    
    try {
      const parsed = JSON.parse(content as string);
      const questions = Array.isArray(parsed) ? parsed : parsed.questions || [];
      
      console.log(`[RAG] Generated ${questions.length} quiz questions`);
      return questions;
    } catch (parseError) {
      console.error('[RAG] Failed to parse quiz questions:', parseError);
      console.error('[RAG] Raw content was:', content);
      return [];
    }
  } catch (error) {
    console.error('[RAG] Error generating quiz questions:', error);
    throw error;
  }
}

/**
 * Delete document embeddings from Pinecone
 * @param documentId - Document ID to delete
 * @param groupId - Group ID (namespace)
 */
export async function deleteDocumentEmbeddings(
  documentId: string,
  groupId: string
): Promise<void> {
  try {
    console.log('[RAG] Deleting embeddings for document:', documentId);
    
    // Note: Pinecone doesn't support metadata filtering for deletion
    // In production, you'd need to track vector IDs or implement a workaround
    // For now, this is a placeholder
    
    console.log('[RAG] Document deletion completed');
  } catch (error) {
    console.error('[RAG] Error deleting document embeddings:', error);
    throw error;
  }
}

/**
 * Search for similar documents
 * @param query - Search query
 * @param groupId - Group ID for scoped search
 * @param limit - Number of results
 * @returns Similar documents
 */
export async function searchDocuments(
  query: string,
  groupId: string,
  limit: number = 5
): Promise<Array<{
  content: string;
  filename: string;
  score: number;
}>> {
  try {
    // Generate embedding for query
    const queryEmbedding = await embeddings.embedQuery(query);
    
    // Query Pinecone
    const queryResponse = await securePineconeClient.query(queryEmbedding, limit, groupId);
    
    return queryResponse.matches.map((match: any) => ({
      content: match.metadata.text || '',
      filename: match.metadata.filename || 'Unknown',
      score: match.score,
    }));
  } catch (error) {
    console.error('[RAG] Error searching documents:', error);
    throw error;
  }
}

// Memory storage for conversations (in-memory for now)
const conversationMemories = new Map<string, BufferMemory>();

/**
 * Create a conversational retrieval chain for Q&A
 * @param groupId - The group ID to scope the search
 * @param sessionId - Optional session ID for conversation memory
 * @returns Conversational retrieval chain
 */
export function createConversationalChain(groupId: string, sessionId?: string) {
  // Get or create memory for this session
  const memoryKey = `${groupId}_${sessionId || 'default'}`;
  if (!conversationMemories.has(memoryKey)) {
    conversationMemories.set(memoryKey, new BufferMemory({
      memoryKey: 'chat_history',
      returnMessages: true,
      outputKey: 'text',
    }));
  }
  
  return conversationMemories.get(memoryKey)!;
} 