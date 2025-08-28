// components/AIChatModal.tsx
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, X, Bot, User, Sparkles, BookOpen, Globe, Mic, Image, FileText } from 'lucide-react';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  isError?: boolean;
}

interface AIChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMessage?: string;
}

const AIChatModal = ({ isOpen, onClose, initialMessage = '' }: AIChatModalProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chatMode, setChatMode] = useState<'study' | 'general'>('study');
  const [isRecording, setIsRecording] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Study mode suggestions
  const studySuggestions = [
    "Create flashcards about React hooks",
    "Explain quantum physics basics",
    "Help me with calculus problems",
    "Generate a study plan for my exam"
  ];

  // General mode suggestions
  const generalSuggestions = [
    "Tell me a fun fact",
    "What's the weather like today?",
    "Recommend a good book to read",
    "Explain blockchain technology"
  ];

  // Initialize with welcome message and suggestions
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([{
        id: '1',
        text: initialMessage || getWelcomeMessage(),
        sender: 'ai',
        timestamp: new Date(),
      }]);
      setSuggestions(chatMode === 'study' ? studySuggestions : generalSuggestions);
    }
  }, [isOpen, initialMessage, chatMode]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  const getWelcomeMessage = () => {
    return chatMode === 'study' 
      ? "Hello! I'm your study assistant. I can help you create study materials, explain concepts, and organize your learning. How can I help you today?"
      : "Hello! I'm your AI assistant. I can answer questions, provide information, and help with various topics. What would you like to know?";
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      text: input,
      sender: 'user',
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setSuggestions([]); // Clear suggestions when user sends a message

    try {
      // Call the appropriate API based on chat mode
      let responseText = '';
      
      if (chatMode === 'study') {
        responseText = getStudyAIResponse(input);
      } else {
        responseText = await callChatGPTAPI(input);
      }
      
      // Add AI response
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: responseText,
        sender: 'ai',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, aiResponse]);
      
      // Show new suggestions after response
      setTimeout(() => {
        setSuggestions(chatMode === 'study' ? studySuggestions : generalSuggestions);
      }, 500);
    } catch (error) {
      console.error('Error getting AI response:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: "Sorry, I'm having trouble responding right now. Please try again later.",
        sender: 'ai',
        timestamp: new Date(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Enhanced response logic for study mode
  const getStudyAIResponse = (userInput: string): string => {
    const input = userInput.toLowerCase();
    
    if (input.includes('flashcard') || input.includes('flash card')) {
      return "I can help you create flashcards! For optimal learning, try to keep each flashcard focused on one concept. Would you like me to generate flashcards based on a specific topic?";
    }
    
    if (input.includes('timer') || input.includes('stopwatch') || input.includes('pomodoro')) {
      return "Research shows that the Pomodoro technique (25 minutes study, 5 minutes break) is very effective. I can help you set up a study timer. Would you like a 25-minute focused session?";
    }
    
    if (input.includes('subject') || input.includes('topic') || input.includes('course')) {
      return "Organizing your study by subjects helps with retention. For the subject you're studying, I recommend creating a mind map first to visualize connections between concepts.";
    }
    
    if (input.includes('help') || input.includes('assistance') || input.includes('advice')) {
      return "Here are some effective study techniques:\n1. Spaced repetition\n2. Active recall\n3. Interleaved practice\n4. Elaboration\nWhich of these would you like me to explain in more detail?";
    }
    
    if (input.includes('math') || input.includes('calculus') || input.includes('algebra')) {
      return "For math problems, it's often helpful to:\n1. Understand the problem\n2. Identify relevant formulas\n3. Break it into smaller steps\n4. Verify your solution\nWould you like help with a specific math problem?";
    }
    
    if (input.includes('science') || input.includes('physics') || input.includes('chemistry')) {
      return "Science concepts are best learned through real-world applications. Would you like examples or analogies to help understand any particular scientific concept?";
    }
    
    return "As your study assistant, I can:\n- Explain difficult concepts\n- Create study materials\n- Suggest learning strategies\n- Help with time management\nWhat specific area would you like help with today?";
  };

  // Mock ChatGPT API call with more varied responses
  const callChatGPTAPI = async (prompt: string): Promise<string> => {
    // Simulate API call delay with random timing
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));
    
    // Categorize the prompt to generate more relevant mock responses
    if (prompt.toLowerCase().includes('joke') || prompt.toLowerCase().includes('funny')) {
      return "Why don't scientists trust atoms?\nBecause they make up everything!";
    }
    
    if (prompt.toLowerCase().includes('weather')) {
      return "I'm currently a mock AI, so I can't fetch real-time weather data. In a real implementation, I would connect to a weather API to provide accurate forecasts for your location.";
    }
    
    if (prompt.toLowerCase().includes('book') || prompt.toLowerCase().includes('recommend')) {
      const books = [
        "I recommend 'Sapiens' by Yuval Noah Harari for a fascinating look at human history.",
        "'Atomic Habits' by James Clear is excellent for building good habits and breaking bad ones.",
        "For fiction lovers, 'Project Hail Mary' by Andy Weir is a great sci-fi adventure."
      ];
      return books[Math.floor(Math.random() * books.length)];
    }
    
    if (prompt.toLowerCase().includes('fact') || prompt.toLowerCase().includes('interesting')) {
      const facts = [
        "The human brain generates about 12-25 watts of electricity - enough to power a low-wattage LED light.",
        "Honey never spoils. Archaeologists have found pots of honey in ancient Egyptian tombs that are over 3,000 years old and still perfectly good to eat.",
        "Bananas are berries, but strawberries aren't."
      ];
      return facts[Math.floor(Math.random() * facts.length)];
    }
    
    // Default responses
    const mockResponses = [
      "That's an interesting question. In a production environment, this response would be generated by a sophisticated AI model after analyzing your query.",
      "I've processed your request and would normally provide a detailed, context-aware response based on the latest information available.",
      "Thanks for your question! A real AI implementation would now generate a helpful, accurate response tailored to your needs.",
      "This is where a comprehensive answer would appear, drawing from vast knowledge databases and understanding the nuances of your query."
    ];
    
    return mockResponses[Math.floor(Math.random() * mockResponses.length)];
  };

  const toggleChatMode = () => {
    const newMode = chatMode === 'study' ? 'general' : 'study';
    setChatMode(newMode);
    setMessages([{
      id: Date.now().toString(),
      text: getWelcomeMessage(),
      sender: 'ai',
      timestamp: new Date(),
    }]);
    setSuggestions(newMode === 'study' ? studySuggestions : generalSuggestions);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInput(suggestion);
    inputRef.current?.focus();
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
    // In a real implementation, this would start/stop voice recording
    // and convert speech to text for the input
    if (!isRecording) {
      // Mock voice input
      setTimeout(() => {
        const voiceCommands = chatMode === 'study' 
          ? ["Explain the photosynthesis process", "Create a study schedule", "Help me with math homework"]
          : ["Tell me about the Eiffel Tower", "What's the latest tech news", "Recommend a good movie"];
        
        const randomCommand = voiceCommands[Math.floor(Math.random() * voiceCommands.length)];
        setInput(randomCommand);
        setIsRecording(false);
      }, 1500);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
    if (e.key === 'Enter' && e.shiftKey) {
      // Allow shift+enter for new lines
      return;
    }
    if (e.key === 'Enter' && input.trim()) {
      handleSendMessage(e);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm">
          <motion.div
            className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] flex flex-col border border-gray-200 dark:border-gray-700"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          >
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-t-xl">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg ${chatMode === 'study' ? 'bg-blue-100 dark:bg-blue-900/50' : 'bg-purple-100 dark:bg-purple-900/50'}`}>
                  {chatMode === 'study' ? (
                    <BookOpen className="h-5 w-5 text-blue-600 dark:text-blue-300" />
                  ) : (
                    <Globe className="h-5 w-5 text-purple-600 dark:text-purple-300" />
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {chatMode === 'study' ? 'Study Assistant' : 'AI Assistant'}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {chatMode === 'study' ? 'Focused learning help' : 'General knowledge'}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={toggleChatMode}
                  className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                  title={chatMode === 'study' ? 'Switch to General AI' : 'Switch to Study Assistant'}
                >
                  <Sparkles className="h-5 w-5 text-gray-600 dark:text-gray-300" />
                </button>
                <button
                  onClick={onClose}
                  className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                  aria-label="Close chat"
                >
                  <X className="h-5 w-5 text-gray-600 dark:text-gray-300" />
                </button>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <div
                    className={`flex max-w-xs md:max-w-md rounded-xl px-4 py-3 ${
                      message.sender === 'user'
                        ? 'bg-blue-500 text-white rounded-br-none'
                        : message.isError
                          ? 'bg-red-100 dark:bg-red-900/50 text-red-800 dark:text-red-200 rounded-bl-none'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-bl-none'
                    }`}
                  >
                    {message.sender === 'ai' && !message.isError && (
                      <div className="mr-3 mt-0.5 shrink-0">
                        <Bot className="h-5 w-5 text-cyan-500" />
                      </div>
                    )}
                    <div>
                      <p className="whitespace-pre-wrap">{message.text}</p>
                      <p className="text-xs mt-1 opacity-70">
                        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    {message.sender === 'user' && (
                      <div className="ml-3 mt-0.5 shrink-0">
                        <User className="h-5 w-5 text-blue-200" />
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 dark:bg-gray-700 rounded-xl px-4 py-3 text-gray-800 dark:text-gray-200 rounded-bl-none">
                    <div className="flex space-x-2 items-center">
                      <Bot className="h-5 w-5 text-cyan-500" />
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce"></div>
                        <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {suggestions.length > 0 && messages.length <= 2 && (
                <div className="grid grid-cols-2 gap-2 pt-2">
                  {suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="text-xs p-2 text-left bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors border border-gray-200 dark:border-gray-600"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
            
            <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-b-xl">
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={toggleRecording}
                  className={`p-2 rounded-full ${isRecording 
                    ? 'bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-300 animate-pulse' 
                    : 'hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300'
                  } transition-colors`}
                  title="Voice input"
                >
                  <Mic className="h-5 w-5" />
                </button>
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={chatMode === 'study' ? "Ask your study assistant..." : "Ask me anything..."}
                  className="flex-1 px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                  disabled={isLoading}
                />
                <button
                  type="submit"
                  className={`p-2 rounded-full ${input.trim() 
                    ? 'bg-blue-500 hover:bg-blue-600 text-white' 
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                  } transition-colors`}
                  disabled={!input.trim() || isLoading}
                  title="Send message"
                >
                  <Send className="h-5 w-5" />
                </button>
              </div>
              <div className="flex items-center justify-between mt-2">
                <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center space-x-2">
                  <span>{chatMode === 'study' ? "Study mode" : "General mode"}</span>
                  <span>•</span>
                  <span>Press Enter to send</span>
                </div>
                <div className="flex space-x-1">
                  <button type="button" className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200" title="Attach image">
                    <Image className="h-4 w-4" />
                  </button>
                  <button type="button" className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200" title="Attach document">
                    <FileText className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default AIChatModal;