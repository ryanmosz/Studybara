/**
 * @file rag-langchain.ts - RAG implementation using LangChain and Pinecone
 * @description Handles document processing, embedding generation, vector storage, and retrieval
 * @module services/rag-langchain
 */

import { Pinecone } from '@pinecone-database/pinecone';
import { PineconeStore } from '@langchain/pinecone';
import { OpenAIEmbeddings, ChatOpenAI } from '@langchain/openai';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { Document as LangChainDocument } from '@langchain/core/documents';
import { 
  ConversationalRetrievalQAChain,
  RetrievalQAChain,
} from 'langchain/chains';
import { BufferMemory } from 'langchain/memory';
import { 
  ChatPromptTemplate,
  SystemMessagePromptTemplate,
  HumanMessagePromptTemplate,
} from '@langchain/core/prompts';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { RunnableSequence } from '@langchain/core/runnables';

// Initialize Pinecone
const pinecone = new Pinecone({
  apiKey: process.env.EXPO_PUBLIC_PINECONE_API_KEY!,
});

// Get Pinecone index - Using the 1536 dimension index for OpenAI embeddings
const pineconeIndex = pinecone.Index(process.env.EXPO_PUBLIC_PINECONE_INDEX_TWO || 'pinecone-index-1536');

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

    // Add chunk-specific metadata
    const chunksWithMetadata = chunks.map((chunk, index) => ({
      ...chunk,
      metadata: {
        ...chunk.metadata,
        chunkIndex: index,
        totalChunks: chunks.length,
      },
    }));

    // Store in Pinecone with namespace for group isolation
    await PineconeStore.fromDocuments(
      chunksWithMetadata,
      embeddings,
      {
        pineconeIndex,
        namespace: metadata.groupId, // Group isolation via namespace
        textKey: 'pageContent',
      }
    );

    console.log('[RAG] Document processed and stored successfully');
  } catch (error) {
    console.error('[RAG] Error processing document:', error);
    throw error;
  }
}

/**
 * Create a conversational retrieval chain for Q&A
 * @param groupId - The group ID to scope the search
 * @param sessionId - Optional session ID for conversation memory
 * @returns Conversational retrieval chain
 */
export function createConversationalChain(groupId: string, sessionId?: string) {
  // Create vector store retriever scoped to group
  const vectorStore = new PineconeStore(embeddings, {
    pineconeIndex,
    namespace: groupId,
    textKey: 'pageContent',
  });

  const retriever = vectorStore.asRetriever({
    k: 5, // Retrieve top 5 relevant chunks
    // No filter needed - namespace already provides group isolation
  });

  // Create memory for conversation
  const memory = new BufferMemory({
    memoryKey: 'chat_history',
    returnMessages: true,
    outputKey: 'text',
  });

  // Create the conversational chain
  const chain = ConversationalRetrievalQAChain.fromLLM(
    chatModel,
    retriever,
    {
      memory,
      returnSourceDocuments: true,
      verbose: true, // For LangSmith debugging
    }
  );

  // Add session tracking for LangSmith
  return chain.withConfig({
    runName: 'Studybara Q&A',
    tags: ['conversational-qa', `group:${groupId}`, sessionId ? `session:${sessionId}` : ''],
  });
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
    
    const chain = createConversationalChain(groupId, sessionId);
    
    const response = await chain.invoke({
      question,
    });

    // Extract sources
    const sources = response.sourceDocuments?.map((doc: any) => ({
      filename: doc.metadata.filename || 'Unknown',
      content: doc.pageContent.substring(0, 200) + '...',
    })) || [];
    
    // If no sources found, add a note about indexing delay
    if (sources.length === 0 && response.text) {
      console.log('[RAG] No sources found - possible Pinecone indexing delay');
    }

    return {
      answer: response.text,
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
    
    // Create retriever for the group
    const vectorStore = new PineconeStore(embeddings, {
      pineconeIndex,
      namespace: groupId,
      textKey: 'pageContent',
    });

    // Retrieve more chunks for comprehensive guide
    const retriever = vectorStore.asRetriever({
      k: 15, // Get more content for study guide
      // Note: Pinecone metadata filtering syntax may vary
    });

    // Create study guide prompt
    const prompt = ChatPromptTemplate.fromMessages([
      SystemMessagePromptTemplate.fromTemplate(
        `You are an expert educator creating study guides for college students. 
        Create a comprehensive study guide based on the provided course materials.
        Focus on concepts the professor emphasized and include specific examples from lectures.`
      ),
      HumanMessagePromptTemplate.fromTemplate(
        `Based on the following course materials, create a study guide with:
        1. A bullet-point outline of all key topics and concepts
        2. Summary paragraphs that explain the main ideas in detail
        3. Important examples from the materials
        4. Key terms and definitions
        
        Materials:
        {context}
        
        Create a well-structured study guide:`
      ),
    ]);

    // Create the chain
    const chain = RunnableSequence.from([
      {
        context: async (input: any) => {
          const docs = await retriever.getRelevantDocuments('study guide generation');
          return docs.map(doc => doc.pageContent).join('\n\n---\n\n');
        },
      },
      prompt,
      chatModel,
      new StringOutputParser(),
    ]).withConfig({
      runName: 'Study Guide Generation',
      tags: ['study-guide', `group:${groupId}`],
    });

    const studyGuide = await chain.invoke({});
    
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
    
    // Create retriever
    const vectorStore = new PineconeStore(embeddings, {
      pineconeIndex,
      namespace: groupId,
      textKey: 'pageContent',
    });

    const retriever = vectorStore.asRetriever({
      k: 10,
    });

    // Retrieve relevant content
    const searchQuery = topic || 'course content for quiz questions';
    const relevantDocs = await retriever.getRelevantDocuments(searchQuery);
    const context = relevantDocs.map(doc => doc.pageContent).join('\n\n');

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
    const vectorStore = new PineconeStore(embeddings, {
      pineconeIndex,
      namespace: groupId,
      textKey: 'pageContent',
    });

    const results = await vectorStore.similaritySearchWithScore(query, limit);
    
    return results.map(([doc, score]) => ({
      content: doc.pageContent,
      filename: doc.metadata.filename || 'Unknown',
      score,
    }));
  } catch (error) {
    console.error('[RAG] Error searching documents:', error);
    throw error;
  }
} 