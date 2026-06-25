import React, { useEffect, useState } from 'react';
import api from '../services/api';
import CourseCard from './CourseCard';

/**
 * Component hiển thị khóa học tương tự
 * Dùng content-based recommendation: category và difficulty tương tự
 */
interface SimilarCoursesProps {
  courseId: number;
  title?: string;
  limit?: number;
}

const SimilarCourses: React.FC<SimilarCoursesProps> = ({ 
  courseId, 
  title = 'Khóa học liên quan', 
  limit = 5 
}) => {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!courseId) {
      setError('Course ID is required');
      setLoading(false);
      return;
    }
    fetchSimilarCourses();
  }, [courseId, limit]);

  const fetchSimilarCourses = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get(`/recommendations/similar/${courseId}?limit=${limit}`);
      
      if (response.data && response.data.similar_courses) {
        setCourses(response.data.similar_courses);
      } else if (response.data && response.data.similar) {
        setCourses(response.data.similar);
      } else {
        setCourses([]);
      }
    } catch (err) {
      console.error('Failed to fetch similar courses:', err);
      setError('Không thể tải khóa học liên quan');
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="mb-4">
        <h4 className="text-base font-bold text-slate-800 mb-2">{title}</h4>
        <div className="flex justify-center items-center py-4">
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-slate-900" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mb-4">
        <h4 className="text-base font-bold text-slate-800 mb-2">{title}</h4>
        <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-lg">
          {error}
        </div>
      </div>
    );
  }

  if (!courses || courses.length === 0) {
    return null;
  }

  return (
    <div className="mt-6 pt-6 border-t border-slate-200">
      <h4 className="text-lg font-bold text-slate-800 mb-4">{title}</h4>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {courses.map((course, index) => (
          <div key={course.course_id || index}>
            <CourseCard course={course} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default SimilarCourses;
