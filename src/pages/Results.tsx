import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { Sparkles, ArrowRight, Trophy, Target } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import Confetti from '../components/Confetti';

const fieldEmojis: Record<string, string> = {
  Technology: '💻',
  Arts: '🎨',
  Business: '💼',
  Science: '🔬',
  Sports: '⚽',
  Healthcare: '🏥',
  Education: '📚',
  Environment: '🌳'
};

const stageColors: Record<string, { bg: string; text: string; gradient: string }> = {
  Beginner: {
    bg: 'from-green-50 to-emerald-50',
    text: 'text-green-700',
    gradient: 'from-green-500 to-emerald-500'
  },
  Intermediate: {
    bg: 'from-blue-50 to-cyan-50',
    text: 'text-blue-700',
    gradient: 'from-blue-500 to-cyan-500'
  },
  Advanced: {
    bg: 'from-purple-50 to-fuchsia-50',
    text: 'text-purple-700',
    gradient: 'from-purple-500 to-fuchsia-500'
  }
};

export default function Results() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { sip, stage, stageOneAnswers, stageTwoAnswers } = location.state || {};
  const [showConfetti, setShowConfetti] = useState(true);
  const [saving, setSaving] = useState(false);

  const colors = stageColors[stage] || stageColors.Beginner;

  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(false), 4000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (user && sip && stage) {
      const saveResults = async () => {
        setSaving(true);
        try {
          await supabase.from('users').update({ sip, stage }).eq('id', user.id);
          await supabase.from('test_results').insert({
            user_id: user.id,
            sip,
            stage,
            stage_one_answers: stageOneAnswers,
            stage_two_answers: stageTwoAnswers
          });
        } catch (error) {
          console.error('Error saving results:', error);
        } finally {
          setSaving(false);
        }
      };
      saveResults();
    }
  }, [user, sip, stage, stageOneAnswers, stageTwoAnswers]);

  if (!sip || !stage) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>No results found. Please take the test first.</p>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br ${colors.bg} p-6 flex items-center justify-center`}>
      {showConfetti && <Confetti />}

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-2xl w-full"
      >
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center mb-8"
        >
          <motion.div
            animate={{ rotate: [0, 10, -10, 10, 0] }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="inline-block text-8xl mb-6"
          >
            🎉
          </motion.div>
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Congratulations!
          </h1>
          <p className="text-xl text-gray-600">
            We've discovered your unique path
          </p>
        </motion.div>

        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="bg-white rounded-3xl shadow-2xl p-10 mb-8"
        >
          <div className="flex items-center justify-center gap-6 mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.8, type: 'spring', stiffness: 200 }}
              className="text-7xl"
            >
              {fieldEmojis[sip] || '🎯'}
            </motion.div>
            <div>
              <div className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
                Your Interest Path
              </div>
              <h2 className="text-4xl font-bold text-gray-900">{sip}</h2>
            </div>
          </div>

          <div className={`p-6 rounded-2xl bg-gradient-to-r ${colors.gradient} mb-8`}>
            <div className="flex items-center justify-center gap-4 text-white">
              <Trophy className="w-8 h-8" />
              <div>
                <div className="text-sm font-medium opacity-90">Readiness Level</div>
                <div className="text-3xl font-bold">{stage}</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <Target className="w-6 h-6 mx-auto mb-2 text-gray-600" />
              <div className="text-2xl font-bold text-gray-900">6/6</div>
              <div className="text-sm text-gray-600">Questions Completed</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <Sparkles className="w-6 h-6 mx-auto mb-2 text-gray-600" />
              <div className="text-2xl font-bold text-gray-900">100%</div>
              <div className="text-sm text-gray-600">Profile Complete</div>
            </div>
          </div>

          <p className="text-center text-gray-600 mb-8">
            Based on your answers, we've curated personalized courses and matched you with expert mentors in {sip}.
          </p>

          <motion.button
            onClick={() => navigate('/recommendations')}
            disabled={saving}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`w-full py-4 bg-gradient-to-r ${colors.gradient} text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2`}
          >
            {saving ? 'Saving Results...' : 'View Recommendations'}
            <ArrowRight className="w-5 h-5" />
          </motion.button>
        </motion.div>
      </motion.div>
    </div>
  );
}
