import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, User, Calendar, GraduationCap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [classYear, setClassYear] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  const questions = [
    {
      icon: User,
      title: "What's your name?",
      placeholder: 'Enter your full name',
      value: name,
      onChange: setName,
      type: 'text'
    },
    {
      icon: Calendar,
      title: 'How old are you?',
      placeholder: 'Enter your age',
      value: age,
      onChange: setAge,
      type: 'number'
    },
    {
      icon: GraduationCap,
      title: 'What grade/year are you in?',
      placeholder: 'e.g., 10th Grade, College Sophomore',
      value: classYear,
      onChange: setClassYear,
      type: 'text'
    }
  ];

  const currentQuestion = questions[step];
  const canProceed = currentQuestion.value.trim() !== '';

  const handleNext = async () => {
    if (step < questions.length - 1) {
      setStep(step + 1);
    } else {
      setLoading(true);
      try {
        await supabase.from('users').upsert({
          id: user?.id,
          email: user?.email,
          name,
          age: parseInt(age),
          class: classYear,
        });
        navigate('/test/stage-1');
      } catch (error) {
        console.error('Error saving profile:', error);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-fuchsia-50 to-pink-50 flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl shadow-2xl p-10 w-full max-w-md"
      >
        <div className="mb-8">
          <div className="flex gap-2 mb-6">
            {questions.map((_, index) => (
              <motion.div
                key={index}
                className={`h-2 flex-1 rounded-full ${
                  index <= step ? 'bg-gradient-to-r from-violet-500 to-fuchsia-500' : 'bg-gray-200'
                }`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: index * 0.1 }}
              />
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
          >
            <motion.div
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 0.5 }}
              className="inline-block mb-6"
            >
              <currentQuestion.icon className="w-16 h-16 text-violet-500" />
            </motion.div>

            <h2 className="text-3xl font-bold text-gray-900 mb-4">{currentQuestion.title}</h2>

            <input
              type={currentQuestion.type}
              value={currentQuestion.value}
              onChange={(e) => currentQuestion.onChange(e.target.value)}
              placeholder={currentQuestion.placeholder}
              className="w-full px-4 py-4 text-lg rounded-xl border-2 border-gray-200 focus:border-violet-500 focus:ring-0 transition-colors mb-8"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter' && canProceed) {
                  handleNext();
                }
              }}
            />

            <motion.button
              onClick={handleNext}
              disabled={!canProceed || loading}
              whileHover={{ scale: canProceed ? 1.02 : 1 }}
              whileTap={{ scale: canProceed ? 0.98 : 1 }}
              className="w-full py-4 bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                />
              ) : (
                <>
                  {step === questions.length - 1 ? "Let's Go!" : 'Continue'}
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </motion.button>
          </motion.div>
        </AnimatePresence>

        <p className="text-center text-sm text-gray-500 mt-6">
          Step {step + 1} of {questions.length}
        </p>
      </motion.div>
    </div>
  );
}
