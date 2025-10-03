import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Users, Sparkles, Heart, ArrowRight, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { mockCourses, mockMentors } from '../data/mockData';

interface Course {
  id: string;
  name: string;
  category: string;
  level: string;
  description: string;
  free_trial: boolean;
  image_url: string;
}

interface Mentor {
  id: string;
  name: string;
  field: string;
  level: string;
  bio: string;
  availability: string;
  free_session: boolean;
  avatar_url: string;
}

export default function Recommendations() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [userProfile, setUserProfile] = useState<any>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [savedCourses, setSavedCourses] = useState<Set<string>>(new Set());
  const [bookingStates, setBookingStates] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    try {
      const { data: profile } = await supabase
        .from('users')
        .select('*')
        .eq('id', user?.id)
        .maybeSingle();

      setUserProfile(profile);

      const { data: coursesData } = await supabase
        .from('courses')
        .select('*')
        .eq('category', profile?.sip)
        .limit(5);

      const { data: mentorsData } = await supabase
        .from('mentors')
        .select('*')
        .eq('field', profile?.sip)
        .limit(4);

      const { data: savedData } = await supabase
        .from('saved_courses')
        .select('course_id')
        .eq('user_id', user?.id);

      setCourses(coursesData && coursesData.length > 0 ? coursesData : mockCourses.filter(c => c.category === profile?.sip || c.category === 'Technology'));
      setMentors(mentorsData && mentorsData.length > 0 ? mentorsData : mockMentors.filter(m => m.field === profile?.sip || m.field === 'Technology'));
      setSavedCourses(new Set(savedData?.map(s => s.course_id) || []));
    } catch (error) {
      console.error('Error loading data:', error);
      setCourses(mockCourses);
      setMentors(mockMentors);
    }
  };

  const handleSaveCourse = async (courseId: string) => {
    if (!user) return;

    try {
      if (savedCourses.has(courseId)) {
        await supabase
          .from('saved_courses')
          .delete()
          .eq('user_id', user.id)
          .eq('course_id', courseId);
        setSavedCourses(prev => {
          const newSet = new Set(prev);
          newSet.delete(courseId);
          return newSet;
        });
      } else {
        await supabase
          .from('saved_courses')
          .insert({ user_id: user.id, course_id: courseId });
        setSavedCourses(prev => new Set([...prev, courseId]));
      }
    } catch (error) {
      console.error('Error saving course:', error);
    }
  };

  const handleBookMentor = async (mentorId: string) => {
    if (!user) return;

    try {
      await supabase
        .from('bookings')
        .insert({
          user_id: user.id,
          mentor_id: mentorId,
          status: 'pending'
        });

      setBookingStates(prev => ({ ...prev, [mentorId]: true }));
    } catch (error) {
      console.error('Error booking mentor:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-teal-50 to-emerald-50">
      <nav className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2 text-teal-600 font-bold text-xl">
            <Sparkles className="w-6 h-6" />
            PathFinder
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 text-teal-700 hover:text-teal-800 font-medium transition-colors"
          >
            Dashboard
          </button>
        </div>
      </nav>

      <div className="container mx-auto px-6 py-12">
        {userProfile && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12 text-center"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Your Personalized Journey
            </h1>
            <p className="text-xl text-gray-600">
              Curated for <span className="font-semibold text-teal-600">{userProfile.sip}</span> at <span className="font-semibold text-teal-600">{userProfile.stage}</span> level
            </p>
          </motion.div>
        )}

        <motion.section
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-16"
        >
          <div className="flex items-center gap-3 mb-8">
            <BookOpen className="w-8 h-8 text-teal-600" />
            <h2 className="text-3xl font-bold text-gray-900">Recommended Courses</h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course, index) => (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index }}
                whileHover={{ y: -8 }}
                className="bg-white rounded-2xl shadow-lg overflow-hidden group"
              >
                <div className="h-48 overflow-hidden">
                  <img
                    src={course.image_url}
                    alt={course.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
                <div className="p-6">
                  {course.free_trial && (
                    <span className="inline-block px-3 py-1 bg-teal-100 text-teal-700 text-xs font-semibold rounded-full mb-3">
                      🎁 Free Trial
                    </span>
                  )}
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{course.name}</h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{course.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-500">{course.level}</span>
                    <motion.button
                      onClick={() => handleSaveCourse(course.id)}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      className={`p-2 rounded-full ${
                        savedCourses.has(course.id)
                          ? 'bg-red-100 text-red-600'
                          : 'bg-gray-100 text-gray-600'
                      } transition-colors`}
                    >
                      <Heart className={`w-5 h-5 ${savedCourses.has(course.id) ? 'fill-current' : ''}`} />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-center gap-3 mb-8">
            <Users className="w-8 h-8 text-teal-600" />
            <h2 className="text-3xl font-bold text-gray-900">Meet Your Mentors</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {mentors.map((mentor, index) => (
              <motion.div
                key={mentor.id}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * index }}
                whileHover={{ scale: 1.02 }}
                className="bg-white rounded-2xl shadow-lg p-6 flex gap-6"
              >
                <img
                  src={mentor.avatar_url}
                  alt={mentor.name}
                  className="w-24 h-24 rounded-full object-cover"
                />
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-900 mb-1">{mentor.name}</h3>
                  <p className="text-sm text-teal-600 font-medium mb-2">{mentor.field} • {mentor.level}</p>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{mentor.bio}</p>
                  {bookingStates[mentor.id] ? (
                    <div className="flex items-center gap-2 text-green-600 font-medium">
                      <CheckCircle className="w-5 h-5" />
                      <span>Booking Requested!</span>
                    </div>
                  ) : (
                    <motion.button
                      onClick={() => handleBookMentor(mentor.id)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="px-4 py-2 bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all flex items-center gap-2"
                    >
                      {mentor.free_session && '🎁 '}Book Free Session
                      <ArrowRight className="w-4 h-4" />
                    </motion.button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>
      </div>
    </div>
  );
}
