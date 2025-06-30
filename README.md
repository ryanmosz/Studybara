<div align="center">
  
  # Studybara
  
  <img src="assets/studybara-transparent.png" alt="Studybara Logo" width="250" height="250" />
  
  ### 🎓 Collaborative learning powered by group intelligence 🧠
  
  **A study app that combines the collective knowledge of your classmates**
  
  [![React Native](https://img.shields.io/badge/React%20Native-0.79.4-blue.svg)](https://reactnative.dev/)
  [![Expo SDK](https://img.shields.io/badge/Expo%20SDK-53-000.svg)](https://expo.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.8.3-blue.svg)](https://www.typescriptlang.org/)
  [![Supabase](https://img.shields.io/badge/Supabase-Backend-green.svg)](https://supabase.com/)
  
  ---
  
  Where students learn better together through shared notes and AI-powered study tools
  
</div>

## 🎯 Why We Built This

We built Studybara to solve a real problem in education: no single student captures everything important in class. Some excel at noting key concepts, others catch important examples, and some record the professor's exact words. By combining these different perspectives and using AI to identify what matters most, we create a more complete understanding than any individual could achieve alone.

## 💡 The Power of Group Learning

### Collective Note-Taking
- Different students naturally capture different important points
- Some focus on main concepts, others on details, examples, or connections
- Together, the group creates a more complete picture of the material

### AI-Powered Consensus
- Our RAG system analyzes all group documents to identify what most students consider important
- Common themes and repeated concepts are emphasized
- Differences are noted, especially significant ones, but the "wisdom of the group" guides learning
- The AI learns what matters based on what multiple students chose to document

### Personalized Understanding
- Each student can explore topics at their own pace through conversational Q&A
- The AI adapts explanations based on individual questions and understanding
- No rigid quiz format - just natural dialogue about the material

## ✨ Core Features

### 👥 Study Groups
- Create or join groups for each of your classes
- Invite classmates with simple group codes
- All members can contribute and access shared materials
- Real-time collaboration on building knowledge base

### 📚 Document Sharing
- Upload notes, lectures, slides, and study materials
- Support for text documents (.txt files)
- Automatic organization by upload date
- Every document enriches the group's collective knowledge

### 🤖 AI Study Partner (Q&A)
- Conversational AI that learns from all group documents
- Ask questions in natural language - no special format needed
- Get explanations that reference actual uploaded materials
- Explore topics as deeply or briefly as you want
- Practice with questions generated from your materials

### 📝 Study Guide Generation
- AI creates comprehensive study guides from all group documents
- Identifies key concepts based on what multiple students documented
- Organizes material into clear, structured formats
- Saves as shareable documents for the whole group

### 💬 Group Messaging
- Share quick updates and questions with your study group
- Send photos of whiteboards or textbook pages
- All content is persistent - no disappearing messages
- Integrated with document uploads for seamless sharing

## 🚀 Current Features

### ✅ Implemented
- **Authentication System** - Secure email/password login with Supabase
- **Group Management** - Create, join, and leave study groups
- **Document System** - Upload, view, and manage study materials
- **Messaging** - Real-time group chat with photo support
- **AI Q&A** - RAG-powered conversational study assistant
- **Study Guide Generator** - AI creates guides from group documents
- **Practice Questions** - Conversational practice with immediate feedback
- **Theme System** - Day/night themes for comfortable studying

### 🛠 Tech Stack

- **Frontend**: React Native 0.79.4 + Expo SDK 53
- **UI Components**: Gluestack UI + Custom components
- **Backend**: Supabase (Auth, Database, Storage, Realtime)
- **AI/RAG**: OpenAI + LangChain + Pinecone vector store
- **Language**: TypeScript
- **State Management**: React Context + Hooks

## 💻 Running Locally on Mac

### Prerequisites
1. **Node.js** (v18 or higher)
   ```bash
   # Install via Homebrew
   brew install node
   ```

2. **Expo CLI**
   ```bash
   npm install -g expo-cli
   ```

3. **iOS Simulator** (via Xcode)
   - Install Xcode from Mac App Store
   - Open Xcode > Settings > Platforms > Install iOS Simulator

4. **Git**
   ```bash
   # Usually pre-installed, but if not:
   brew install git
   ```

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/Studybara.git
   cd Studybara
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create environment file**
   ```bash
   cp .env.example .env.local
   ```

4. **Add your API keys to `.env.local`**
   ```
   # Supabase (required)
   EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   
   # OpenAI (required for AI features)
   EXPO_PUBLIC_OPENAI_API_KEY=your_openai_api_key
   
   # Pinecone (required for RAG)
   EXPO_PUBLIC_PINECONE_API_KEY=your_pinecone_api_key
   EXPO_PUBLIC_PINECONE_INDEX=your_pinecone_index_name  # Must be 1536 dimensions, cosine metric
   
   # LangSmith (optional, for debugging)
   EXPO_PUBLIC_LANGCHAIN_API_KEY=your_langsmith_api_key
   EXPO_PUBLIC_LANGCHAIN_TRACING_V2=true
   EXPO_PUBLIC_LANGCHAIN_PROJECT=Studybara
   ```

5. **Start the development server**
   ```bash
   npx expo start
   ```

6. **Run on iOS Simulator**
   - Press `i` in the terminal after expo starts
   - Or scan the QR code with Expo Go app on your iPhone

### Running on Physical iPhone

1. **Install Expo Go** from the App Store
2. **Connect to same WiFi** as your Mac
3. **Scan QR code** shown in terminal with Camera app
4. **Open in Expo Go** when prompted

### Troubleshooting

- **Metro bundler issues**: Kill the process on port 8081
  ```bash
  lsof -ti:8081 | xargs kill -9
  ```

- **Clear cache**: If you see stale content
  ```bash
  npx expo start -c
  ```

- **iOS Simulator not found**: Make sure Xcode is installed and opened at least once

## 🔑 Getting API Keys

1. **Supabase**: Create a project at [supabase.com](https://supabase.com)
2. **OpenAI**: Get API key from [platform.openai.com](https://platform.openai.com)
3. **Pinecone**: Sign up at [pinecone.io](https://pinecone.io) for vector storage
   - Create an index with these exact settings:
     - **Dimensions**: 1536 (required for OpenAI embeddings)
     - **Metric**: cosine
     - **Cloud**: Any available (AWS preferred)
   - Use the index name in your `.env.local` file
4. **LangSmith** (optional): For debugging at [smith.langchain.com](https://smith.langchain.com)

## 📱 How It Works

1. **Create or join a study group** for your class
2. **Upload your notes** and study materials
3. **Your classmates upload theirs** too
4. **The AI learns** from everyone's materials
5. **Ask questions** about anything you don't understand
6. **Generate study guides** that reflect the group's collective knowledge
7. **Practice with questions** in a conversational, supportive way

## 🤝 Contributing

We welcome contributions! Whether it's bug fixes, new features, or documentation improvements, please feel free to make a pull request.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

<div align="center">
  
  Built with ❤️ for students who believe in learning together
  
</div> 