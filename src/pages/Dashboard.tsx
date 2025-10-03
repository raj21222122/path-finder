import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { User, BookOpen, Calendar, TrendingUp, Sparkles, LogOut, Heart, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { mockCourses, mockMentors } from '../data/mockData';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [savedCourses, setSavedCourses] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    try {
      const { data: profileData } = await supabase
        .from('users')
        .select('*')
        .eq('id', user?.id)
        .maybeSingle();

      setProfile(profileData);

      const { data: savedData } = await supabase
        .from('saved_courses')
        .select('course_id')
        .eq('user_id', user?.id);

      const courseIds = savedData?.map(s => s.course_id) || [];
      const { data: coursesData } = await supabase
        .from('courses')
        .select('*')
        .in('id', courseIds);

      const savedCoursesWithData = courseIds.map(id => {
        const courseFromDb = coursesData?.find(c => c.id === id);
        return courseFromDb || mockCourses.find(c => c.id === id);
      }).filter(Boolean);

      setSavedCourses(savedCoursesWithData);

      const { data: bookingsData } = await supabase
        .from('bookings')
        .select('*, mentors(*)')
        .eq('user_id', user?.id);

      const bookingsWithMentors = bookingsData?.map(booking => {
        if (!booking.mentors) {
          const mockMentor = mockMentors.find(m => m.id === booking.mentor_id);
          return { ...booking, mentors: mockMentor };
        }
        return booking;
      });

      setBookings(bookingsWithMentors || []);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  const progressPercentage = profile?.sip && profile?.stage ? 100 : 50;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50">
      <nav className="bg-white/80 backdrop-blur-sm border-b border-gray-200">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2 text-blue-600 font-bold text-xl">
            <Sparkles className="w-6 h-6" />
            PathFinder
          </div>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-red-600 font-medium transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </nav>

      <div className="container mx-auto px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">
            Welcome back, {profile?.name || 'Explorer'}! 👋
          </h1>
          <p className="text-xl text-gray-600">
            Continue your journey to mastering {profile?.sip || 'your interests'}
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-3xl shadow-lg p-8"
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                <User className="w-8 h-8 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Your Profile</h3>
                <p className="text-sm text-gray-600">{progressPercentage}% Complete</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Interest Path</span>
                <span className="font-semibold text-gray-900">{profile?.sip || 'Not set'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Level</span>
                <span className="font-semibold text-gray-900">{profile?.stage || 'Not set'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Class</span>
                <span className="font-semibold text-gray-900">{profile?.class || 'Not set'}</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-br from-emerald-500 to-teal-500 rounded-3xl shadow-lg p-8 text-white"
          >
            <BookOpen className="w-12 h-12 mb-4 opacity-90" />
            <div className="text-4xl font-bold mb-2">{savedCourses.length}</div>
            <p className="text-emerald-100">Saved Courses</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-br from-purple-500 to-fuchsia-500 rounded-3xl shadow-lg p-8 text-white"
          >
            <Calendar className="w-12 h-12 mb-4 opacity-90" />
            <div className="text-4xl font-bold mb-2">{bookings.length}</div>
            <p className="text-purple-100">Mentor Sessions</p>
          </motion.div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <motion.section
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <Heart className="w-6 h-6 text-red-500 fill-current" />
                Saved Courses
              </h2>
            </div>

            {savedCourses.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">No saved courses yet</p>
                <button
                  onClick={() => navigate('/recommendations')}
                  className="px-6 py-2 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors"
                >
                  Browse Courses
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {savedCourses.map((course, index) => (
                  <motion.div
                    key={course.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * index }}
                    className="bg-white rounded-2xl shadow-lg p-6 flex gap-4"
                  >
                    <img
                      src={course.image_url}
                      alt={course.name}
                      className="w-24 h-24 rounded-xl object-cover"
                    />
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900 mb-1">{course.name}</h3>
                      <p className="text-sm text-gray-600 mb-2 line-clamp-2">{course.description}</p>
                      <span className="text-xs font-medium text-blue-600">{course.level}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.section>

          <motion.section
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <Calendar className="w-6 h-6 text-purple-500" />
                Mentor Bookings
              </h2>
            </div>

            {bookings.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">No bookings yet</p>
                <button
                  onClick={() => navigate('/recommendations')}
                  className="px-6 py-2 bg-purple-500 text-white rounded-lg font-medium hover:bg-purple-600 transition-colors"
                >
                  Find Mentors
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.map((booking, index) => (
                  <motion.div
                    key={booking.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * index }}
                    className="bg-white rounded-2xl shadow-lg p-6 flex gap-4"
                  >
                    <img
                      src={booking.mentors?.avatar_url}
                      alt={booking.mentors?.name}
                      className="w-16 h-16 rounded-full object-cover"
                    />
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900 mb-1">{booking.mentors?.name}</h3>
                      <p className="text-sm text-gray-600 mb-2">{booking.mentors?.field}</p>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                          booking.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                          booking.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {booking.status === 'pending' && '⏳ Pending'}
                          {booking.status === 'confirmed' && '✅ Confirmed'}
                          {booking.status === 'completed' && '✨ Completed'}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.section>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-3xl shadow-2xl p-8 text-white text-center"
        >
          <TrendingUp className="w-12 h-12 mx-auto mb-4" />
          <h3 className="text-2xl font-bold mb-2">Keep Growing!</h3>
          <p className="mb-6 opacity-90">
            You're making great progress on your {profile?.sip} journey
          </p>
          <button
            onClick={() => navigate('/recommendations')}
            className="px-8 py-3 bg-white text-blue-600 font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all"
          >
            Explore More Resources
          </button>
        </motion.div>
      </div>
    </div>
  );
}
