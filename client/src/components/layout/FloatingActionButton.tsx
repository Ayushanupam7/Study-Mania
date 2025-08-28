import { useState, useRef } from "react";
import {
  Plus,
  Clock,
  Timer,
  Hourglass,
  FileText,
  BookOpen,
  Calendar,
  MessageSquare,
} from "lucide-react";
import { useClickAway } from "@/hooks/use-click-away";
import { useStudyContext } from "@/context/StudyContext";
import { motion, AnimatePresence } from "framer-motion";
import AIChatModal from "./AIChatModal"; // Renamed to be more specific

const FloatingActionButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const {
    createTimer,
    createStopwatch,
    createCountdown,
    createFlashcardFromFAB,
    createSubjectFromFAB,
    createPlannerItemFromFAB,
  } = useStudyContext();

  useClickAway(ref, () => {
    setIsOpen(false);
  });

  const actionGroups = [
    {
      title: "Study Timers",
      items: [
        {
          id: "timer",
          label: "Set Timer",
          icon: <Clock className="h-5 w-5 mr-3 text-blue-500" />,
          action: () => {
            createTimer();
            setIsOpen(false);
          },
        },
        {
          id: "stopwatch",
          label: "Stopwatch",
          icon: <Timer className="h-5 w-5 mr-3 text-indigo-500" />,
          action: () => {
            createStopwatch();
            setIsOpen(false);
          },
        },
        {
          id: "countdown",
          label: "Countdown",
          icon: <Hourglass className="h-5 w-5 mr-3 text-purple-500" />,
          action: () => {
            createCountdown();
            setIsOpen(false);
          },
        },
      ],
    },
    {
      title: "Study Materials",
      items: [
        {
          id: "flashcard",
          label: "New Flashcard",
          icon: <FileText className="h-5 w-5 mr-3 text-green-500" />,
          action: () => {
            createFlashcardFromFAB();
            setIsOpen(false);
          },
        },
        {
          id: "subject",
          label: "New Subject",
          icon: <BookOpen className="h-5 w-5 mr-3 text-amber-500" />,
          action: () => {
            createSubjectFromFAB();
            setIsOpen(false);
          },
        },
        {
          id: "planner-item",
          label: "New Task",
          icon: <Calendar className="h-5 w-5 mr-3 text-rose-500" />,
          action: () => {
            createPlannerItemFromFAB();
            setIsOpen(false);
          },
        },
        {
          id: "ai-chat",
          label: "Study Assistant",
          icon: <MessageSquare className="h-5 w-5 mr-3 text-cyan-500" />,
          action: () => {
            setChatOpen(true);
            setIsOpen(false);
          },
        },
      ],
    },
  ];

  return (
    <>
      <div className="fab-container fixed bottom-6 right-6 z-50" ref={ref}>
        <div className="relative">
          <motion.button
            className="fab-button bg-blue-500 text-white p-4 rounded-full shadow-lg dark:bg-blue-600 dark:shadow-black/40"
            onClick={() => setIsOpen(!isOpen)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            animate={{
              rotate: isOpen ? 45 : 0,
              boxShadow: isOpen
                ? "0 10px 25px -5px rgba(59, 130, 246, 0.5)"
                : "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
            }}
            transition={{ duration: 0.2 }}
            aria-label="Open menu"
          >
            <Plus className="h-6 w-6" />
          </motion.button>

          <AnimatePresence>
            {isOpen && (
              <motion.div
                className="absolute bottom-16 right-0"
                initial={{ opacity: 0, scale: 0.85, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.85, y: 10 }}
                transition={{ duration: 0.2 }}
              >
                <div className="fab-menu bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 shadow-lg dark:shadow-black/40 rounded-xl p-3 w-60">
                  {actionGroups.map((group, index) => (
                    <div
                      key={group.title}
                      className={
                        index > 0
                          ? "mt-4 pt-4 border-t border-gray-200 dark:border-gray-700"
                          : ""
                      }
                    >
                      <div className="text-xs font-semibold uppercase text-gray-500 dark:text-gray-400 mb-2 ml-1">
                        {group.title}
                      </div>
                      <div className="space-y-1">
                        {group.items.map((action, i) => (
                          <motion.button
                            key={action.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.2, delay: i * 0.05 + 0.1 }}
                            className="flex items-center w-full px-3 py-2 rounded-md text-left hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                            onClick={action.action}
                            whileHover={{ x: 3 }}
                            whileTap={{ scale: 0.98 }}
                          >
                            <span className="fab-icon">{action.icon}</span>
                            <span>{action.label}</span>
                          </motion.button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* AI Chat Modal */}
      <AIChatModal 
        isOpen={chatOpen} 
        onClose={() => setChatOpen(false)}
        initialMessage="Hello! I'm your study assistant. How can I help you with your studies today?"
      />
    </>
  );
};

export default FloatingActionButton;