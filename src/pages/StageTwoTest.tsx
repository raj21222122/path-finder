import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

interface Question {
  id: number;
  question: string;
  options: { emoji: string; label: string; level: number }[];
}

const fieldQuestions: Record<string, Question[]> = {
  Technology: [
    {
      id: 1,
      question: "Building a robot - what excites you more?",
      options: [
        { emoji: '⚙️', label: 'Hardware Design', level: 3 },
        { emoji: '🧠', label: 'AI Algorithms', level: 5 },
        { emoji: '📱', label: 'User Interface', level: 2 }
      ]
    },
    {
      id: 2,
      question: "Your coding style preference:",
      options: [
        { emoji: '📚', label: 'Follow Tutorials', level: 1 },
        { emoji: '🔧', label: 'Experiment & Break Things', level: 3 },
        { emoji: '🏗️', label: 'Architect Complex Systems', level: 5 }
      ]
    },
    {
      id: 3,
      question: "Debugging a tough issue:",
      options: [
        { emoji: '😅', label: 'Ask for Help Quickly', level: 1 },
        { emoji: '🔍', label: 'Search & Try Solutions', level: 3 },
        { emoji: '🧪', label: 'Systematically Test Hypotheses', level: 5 }
      ]
    }
  ],
  Arts: [
    {
      id: 1,
      question: "Your creative process:",
      options: [
        { emoji: '✏️', label: 'Sketch Basic Ideas', level: 1 },
        { emoji: '🎨', label: 'Refine with Techniques', level: 3 },
        { emoji: '🖼️', label: 'Master Mixed Media', level: 5 }
      ]
    },
    {
      id: 2,
      question: "Presenting your art:",
      options: [
        { emoji: '😊', label: 'Share with Friends', level: 1 },
        { emoji: '📸', label: 'Post on Social Media', level: 3 },
        { emoji: '🏛️', label: 'Gallery Exhibitions', level: 5 }
      ]
    },
    {
      id: 3,
      question: "Learning new techniques:",
      options: [
        { emoji: '📺', label: 'Watch Video Tutorials', level: 1 },
        { emoji: '👨‍🎨', label: 'Take Structured Classes', level: 3 },
        { emoji: '🎓', label: 'Study Art Theory & History', level: 5 }
      ]
    }
  ],
  Business: [
    {
      id: 1,
      question: "Starting a venture:",
      options: [
        { emoji: '💡', label: 'Just Have an Idea', level: 1 },
        { emoji: '📊', label: 'Built a Business Plan', level: 3 },
        { emoji: '🚀', label: 'Launched & Iterating', level: 5 }
      ]
    },
    {
      id: 2,
      question: "Your negotiation skills:",
      options: [
        { emoji: '😬', label: 'Still Learning to Negotiate', level: 1 },
        { emoji: '🤝', label: 'Can Close Small Deals', level: 3 },
        { emoji: '💼', label: 'Strategic Deal Maker', level: 5 }
      ]
    },
    {
      id: 3,
      question: "Understanding markets:",
      options: [
        { emoji: '📰', label: 'Read News Occasionally', level: 1 },
        { emoji: '📈', label: 'Track Trends Regularly', level: 3 },
        { emoji: '🎯', label: 'Predict Market Movements', level: 5 }
      ]
    }
  ]
};

const defaultQuestions: Question[] = [
  {
    id: 1,
    question: "How do you approach new challenges?",
    options: [
      { emoji: '📚', label: 'Learn the Basics First', level: 1 },
      { emoji: '🎯', label: 'Jump In & Figure It Out', level: 3 },
      { emoji: '🧠', label: 'Strategic Planning First', level: 5 }
    ]
  },
  {
    id: 2,
    question: "Your commitment level:",
    options: [
      { emoji: '🌱', label: 'Just Exploring', level: 1 },
      { emoji: '🔥', label: 'Actively Practicing', level: 3 },
      { emoji: '⚡', label: 'Fully Dedicated', level: 5 }
    ]
  },
  {
    id: 3,
    question: "Experience in this field:",
    options: [
      { emoji: '🐣', label: 'Complete Beginner', level: 1 },
      { emoji: '📈', label: 'Some Experience', level: 3 },
      { emoji: '🏆', label: 'Advanced Knowledge', level: 5 }
    ]
  }
];

export default function StageTwoTest() {
  const location = useLocation();
  const navigate = useNavigate();
  const { field, stageOneAnswers } = location.state || { field: 'Technology', stageOneAnswers: {} };

  const questions = fieldQuestions[field] || defaultQuestions;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});

  const progress = ((Object.keys(answers).length) / questions.length) * 100;

  const handleAnswer = (level: number) => {
    const newAnswers = { ...answers, [questions[currentIndex].id]: level };
    setAnswers(newAnswers);

    if (currentIndex < questions.length - 1) {
      setTimeout(() => setCurrentIndex(currentIndex + 1), 300);
    } else {
      const avgLevel = Object.values(newAnswers).reduce((a, b) => a + b, 0) / Object.values(newAnswers).length;
      let stage = 'Beginner';
      if (avgLevel >= 4) stage = 'Advanced';
      else if (avgLevel >= 2.5) stage = 'Intermediate';

      setTimeout(() => {
        navigate('/results', {
          state: {
            sip: field,
            stage,
            stageOneAnswers,
            stageTwoAnswers: newAnswers
          }
        });
      }, 500);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-6">
      <div className="container mx-auto max-w-2xl">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2 text-blue-600 font-bold text-xl">
            <Sparkles className="w-6 h-6" />
            PathFinder
          </div>
          <div className="text-sm font-medium text-gray-600">
            {Object.keys(answers).length} / {questions.length}
          </div>
        </div>

        <motion.div
          className="h-3 bg-gray-200 rounded-full mb-8 overflow-hidden"
          initial={{ width: 0 }}
          animate={{ width: '100%' }}
        >
          <motion.div
            className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center mb-8"
        >
          <div className="inline-block px-4 py-2 bg-blue-100 rounded-full text-blue-700 font-semibold mb-4">
            🎯 {field} Deep Dive
          </div>
        </motion.div>

        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 100 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 text-center mb-12">
            {questions[currentIndex].question}
          </h2>

          <div className="space-y-4">
            {questions[currentIndex].options.map((option, index) => (
              <motion.button
                key={option.label}
                onClick={() => handleAnswer(option.level)}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02, x: 10 }}
                whileTap={{ scale: 0.98 }}
                className="w-full bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all text-left flex items-center gap-4 group"
              >
                <motion.div
                  className="text-5xl"
                  whileHover={{ scale: 1.3, rotate: 5 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                >
                  {option.emoji}
                </motion.div>
                <p className="text-xl font-semibold text-gray-800 group-hover:text-blue-600 transition-colors flex-1">
                  {option.label}
                </p>
              </motion.button>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
