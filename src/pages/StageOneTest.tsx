import { useState } from 'react';
import { motion, useMotionValue, useTransform, PanInfo } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Sparkles, X, Heart } from 'lucide-react';

interface Question {
  id: number;
  question: string;
  options: { emoji: string; label: string; field: string }[];
}

const questions: Question[] = [
  {
    id: 1,
    question: "If you had 3 free hours, what would you do?",
    options: [
      { emoji: '🎨', label: 'Create Art', field: 'Arts' },
      { emoji: '💻', label: 'Code Something', field: 'Technology' },
      { emoji: '📈', label: 'Learn Trading', field: 'Business' },
      { emoji: '⚽', label: 'Play Sports', field: 'Sports' }
    ]
  },
  {
    id: 2,
    question: "What kind of problems excite you?",
    options: [
      { emoji: '🧩', label: 'Logic Puzzles', field: 'Technology' },
      { emoji: '🎭', label: 'Creative Challenges', field: 'Arts' },
      { emoji: '💰', label: 'Financial Strategy', field: 'Business' },
      { emoji: '🧪', label: 'Scientific Experiments', field: 'Science' }
    ]
  },
  {
    id: 3,
    question: "Your dream workspace looks like:",
    options: [
      { emoji: '🏢', label: 'Modern Office', field: 'Business' },
      { emoji: '🎨', label: 'Creative Studio', field: 'Arts' },
      { emoji: '💻', label: 'Tech Lab', field: 'Technology' },
      { emoji: '🌳', label: 'Outdoor Field', field: 'Environment' }
    ]
  },
  {
    id: 4,
    question: "Which superpower would you choose?",
    options: [
      { emoji: '🧠', label: 'Super Intelligence', field: 'Technology' },
      { emoji: '🎨', label: 'Infinite Creativity', field: 'Arts' },
      { emoji: '💬', label: 'Persuasion Master', field: 'Business' },
      { emoji: '⚡', label: 'Super Strength', field: 'Sports' }
    ]
  },
  {
    id: 5,
    question: "Your favorite type of content:",
    options: [
      { emoji: '📚', label: 'Documentaries', field: 'Science' },
      { emoji: '🎬', label: 'Creative Films', field: 'Arts' },
      { emoji: '📊', label: 'Business Podcasts', field: 'Business' },
      { emoji: '🎮', label: 'Tech Reviews', field: 'Technology' }
    ]
  },
  {
    id: 6,
    question: "How do you like to help others?",
    options: [
      { emoji: '🏥', label: 'Medical Care', field: 'Healthcare' },
      { emoji: '📖', label: 'Teaching', field: 'Education' },
      { emoji: '🔧', label: 'Fixing Things', field: 'Technology' },
      { emoji: '🎯', label: 'Strategic Advice', field: 'Business' }
    ]
  }
];

export default function StageOneTest() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const navigate = useNavigate();

  const progress = ((Object.keys(answers).length) / questions.length) * 100;

  const handleAnswer = (field: string) => {
    const newAnswers = { ...answers, [questions[currentIndex].id]: field };
    setAnswers(newAnswers);

    if (currentIndex < questions.length - 1) {
      setTimeout(() => setCurrentIndex(currentIndex + 1), 300);
    } else {
      const fieldCounts: Record<string, number> = {};
      Object.values(newAnswers).forEach(f => {
        fieldCounts[f] = (fieldCounts[f] || 0) + 1;
      });
      const topField = Object.entries(fieldCounts).sort((a, b) => b[1] - a[1])[0][0];

      setTimeout(() => {
        navigate('/test/stage-2', { state: { field: topField, stageOneAnswers: newAnswers } });
      }, 500);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 p-6">
      <div className="container mx-auto max-w-2xl">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2 text-orange-600 font-bold text-xl">
            <Sparkles className="w-6 h-6" />
            PathFinder
          </div>
          <div className="text-sm font-medium text-gray-600">
            {Object.keys(answers).length} / {questions.length}
          </div>
        </div>

        <motion.div
          className="h-3 bg-gray-200 rounded-full mb-12 overflow-hidden"
          initial={{ width: 0 }}
          animate={{ width: '100%' }}
        >
          <motion.div
            className="h-full bg-gradient-to-r from-orange-500 to-amber-500 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </motion.div>

        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, scale: 0.8, rotateY: -20 }}
          animate={{ opacity: 1, scale: 1, rotateY: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 text-center mb-12">
            {questions[currentIndex].question}
          </h2>

          <div className="grid grid-cols-2 gap-4">
            {questions[currentIndex].options.map((option, index) => (
              <motion.button
                key={option.label}
                onClick={() => handleAnswer(option.field)}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.05, rotate: Math.random() > 0.5 ? 2 : -2 }}
                whileTap={{ scale: 0.95 }}
                className="bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all group"
              >
                <motion.div
                  className="text-6xl mb-4"
                  whileHover={{ scale: 1.2, rotate: 10 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                >
                  {option.emoji}
                </motion.div>
                <p className="text-lg font-semibold text-gray-800 group-hover:text-orange-600 transition-colors">
                  {option.label}
                </p>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {Object.keys(answers).length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center text-sm text-gray-500"
          >
            💡 Tap any card to choose
          </motion.div>
        )}
      </div>
    </div>
  );
}
