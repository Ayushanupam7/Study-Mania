import { useState } from "react";
import { X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { openAIChat } from "@/lib/openAIChat";

const ChatModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const [messages, setMessages] = useState([
    { role: "ai", content: "Hi! How can I help you study today?" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const aiReply = await openAIChat(input);
      const aiMessage = { role: "ai", content: aiReply };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: "ai", content: "Oops! Something went wrong. Try again later." }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-white dark:bg-slate-900 w-full max-w-md h-[80vh] rounded-xl shadow-xl p-4 flex flex-col"
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0.9 }}
          >
            <div className="flex justify-between items-center mb-2">
              <h2 className="text-lg font-semibold">StudyMania AI</h2>
              <button onClick={onClose}>
                <X className="w-5 h-5 text-slate-500 hover:text-slate-700" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 p-1 text-sm">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`p-2 rounded-lg max-w-[90%] break-words ${
                    msg.role === "user"
                      ? "ml-auto bg-blue-100 dark:bg-blue-900 text-right"
                      : "mr-auto bg-gray-100 dark:bg-slate-700 text-left"
                  }`}
                >
                  {msg.content}
                </div>
              ))}
              {loading && (
                <div className="text-xs text-slate-400 italic">Thinking...</div>
              )}
            </div>

            <div className="flex gap-2 mt-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 rounded-md border px-3 py-2 text-sm dark:bg-slate-800 dark:text-white"
                placeholder="Ask me anything..."
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                disabled={loading}
              />
              <button
                onClick={sendMessage}
                className="bg-blue-500 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-600 disabled:opacity-50"
                disabled={loading}
              >
                Send
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ChatModal;
