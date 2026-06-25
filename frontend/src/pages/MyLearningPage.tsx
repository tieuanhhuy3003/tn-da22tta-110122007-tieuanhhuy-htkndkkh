import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import RecommendedCourses from '../components/RecommendedCourses';
import Footer from '../components/Footer';
import CourseCard from '../components/CourseCard';

const MyLearningPage: React.FC = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [favorites, setFavorites] = useState<any[]>([]);

  useEffect(() => {
    const fetchEnrollments = async () => {
      try {
        const response = await api.get('/enrollments');
        setItems(response.data);
      } catch (err: any) {
        setError('Không thể tải danh sách khóa học');
      }
    };
    fetchEnrollments();
  }, []);

  useEffect(() => {
    const fetchFavorites = async () => {
      if (!user) {
        setFavorites([]);
        return;
      }
      try {
        const response = await api.get('/favorites');
        setFavorites(response.data || []);
      } catch (err: any) {
        console.error('Không thể tải danh sách yêu thích:', err);
        setFavorites([]);
      }
    };
    fetchFavorites();
  }, [user]);

  return (
    <div className="space-y-10">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-800 mb-6">Khóa học của tôi</h2>
        
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-800 text-sm leading-relaxed mb-6">
            {error}
          </div>
        )}

        {items.length === 0 ? (
          <div className="p-5 bg-blue-50 border border-blue-100 text-blue-800 text-sm leading-relaxed mb-10">
            Bạn chưa đăng ký khóa học nào.{' '}
            <a href="/courses" className="font-bold underline hover:text-blue-900 transition duration-150">
              Bắt đầu học ngay
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
            {items.map((e) => (
              <div 
                key={e.enrollment_id} 
                className="bg-white border border-slate-200 shadow-sm hover:shadow-md transition duration-200 p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <Link
                    to={`/courses/${e.course_id}`}
                    className="block text-lg font-bold text-slate-800 leading-snug hover:text-accent transition duration-150"
                  >
                    {e.title}
                  </Link>
                  <p className="text-slate-500 text-xs">
                    {e.major_name} • Độ khó: <span className="capitalize">{e.difficulty}</span>
                  </p>
                </div>
                
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <span 
                    className={`inline-flex items-center px-2.5 py-0.5 text-xs font-semibold ${
                      e.status === 'hoàn thành' 
                        ? 'bg-emerald-100 text-emerald-800' 
                        : 'bg-indigo-100 text-indigo-800'
                    }`}
                  >
                    {e.status === 'hoàn thành' ? 'Hoàn thành' : 'Đang học'}
                  </span>
                  
                  {e.completion_date && (
                    <span className="text-xs text-emerald-600 font-medium">
                      ✓ Hoàn thành: {new Date(e.completion_date).toLocaleDateString('vi-VN')}
                    </span>
                  )}
                </div>

                <Link
                  to={`/courses/${e.course_id}`}
                  className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-accent text-white text-xs font-bold px-4 py-2 transition duration-150 w-fit"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-3.5 h-3.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.641 0-8.574-3.007-9.964-7.178Z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                  </svg>
                  Xem chi tiết & Đánh giá
                </Link>
              </div>
            ))}
          </div>
        )}

        <hr className="border-slate-200 my-10" />

        {/* Favorite Courses Section */}
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 mb-6">Khóa học yêu thích</h2>
          {favorites.length === 0 ? (
            <div className="p-5 bg-slate-50 border border-slate-200 text-slate-600 text-sm leading-relaxed mb-10">
              Bạn chưa lưu khóa học yêu thích nào.{' '}
              <a href="/courses" className="font-bold underline text-accent hover:text-accent-hover transition duration-150">
                Khám phá khóa học ngay
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
              {favorites.map((c) => (
                <CourseCard key={c.course_id} course={c} />
              ))}
            </div>
          )}
        </div>

        {/* Recommendations */}
        {user && (
          <>
            <hr className="border-slate-200 my-10" />
            <div className="mb-10">
              <RecommendedCourses 
                userId={user.user_id} 
                title="Khóa học dành cho bạn" 
                limit={6}
              />
            </div>
          </>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default MyLearningPage;
