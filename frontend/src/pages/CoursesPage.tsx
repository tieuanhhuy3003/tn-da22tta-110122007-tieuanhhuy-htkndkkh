import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import CourseCard from '../components/CourseCard';
import RecommendedCourses from '../components/RecommendedCourses';
import { useAuth } from '../context/AuthContext';
import Footer from '../components/Footer';

const CoursesPage: React.FC = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [courses, setCourses] = useState<any[]>([]);
  const [majors, setMajors] = useState<any[]>([]);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [major_id, setMajorId] = useState(searchParams.get('major_id') || '');
  const [difficulty, setDifficulty] = useState(searchParams.get('difficulty') || '');
  const [price_type, setPriceType] = useState(searchParams.get('price_type') || '');
  const [error, setError] = useState('');

  const fetchMajors = async () => {
    try {
      const response = await api.get('/majors');
      setMajors(response.data);
    } catch (err: any) {
      console.error('Failed to load majors');
    }
  };

  const fetchCourses = async () => {
    try {
      setError('');
      const response = await api.get('/courses', {
        params: { search, major_id, difficulty, price_type }
      });
      setCourses(response.data);
    } catch (err: any) {
      setError('Không thể tải khóa học');
    }
  };

  useEffect(() => {
    fetchMajors();
  }, []);

  // Sync searchInput to search with debounce
  useEffect(() => {
    const handler = setTimeout(() => {
      setSearch(searchInput);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchInput]);

  // Sync searchInput & search with URL searchParams (e.g. back/forward navigation)
  useEffect(() => {
    const paramSearch = searchParams.get('search') || '';
    if (paramSearch !== searchInput) {
      setSearchInput(paramSearch);
      setSearch(paramSearch);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchCourses();
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (major_id) params.set('major_id', major_id);
    if (difficulty) params.set('difficulty', difficulty);
    if (price_type) params.set('price_type', price_type);
    setSearchParams(params);
  }, [search, major_id, difficulty, price_type, setSearchParams]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
  };

  const handleSuggestionClick = (keyword: string) => {
    setSearchInput(keyword);
    setSearch(keyword);
  };

  const handleMajorChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setMajorId(e.target.value);
  };

  const handleDifficultyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setDifficulty(e.target.value);
  };

  const handlePriceTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setPriceType(e.target.value);
  };

  const hasFiltersActive = search.trim() !== '' || major_id !== '' || difficulty !== '' || price_type !== '';

  return (
    <div className="space-y-8">
      {/* Search & Filter Bar (Sticky at Top) */}
      <div className="sticky top-16 z-30 bg-white py-4 -mx-4 px-4 border-b border-slate-200/60 shadow-sm">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white border border-slate-200 p-4 rounded-none space-y-3 shadow-sm">
            {/* Row 1: Search Form + Dropdowns */}
            <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-3">
              <div className="flex-grow flex gap-2">
                <input
                  type="text"
                  className="w-full px-4 py-2 border border-slate-300 rounded-none text-slate-800 focus:outline-none focus:ring-1 focus:ring-accent bg-white text-sm"
                  placeholder="Nhập từ khóa tìm kiếm khóa học..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                />
                <button
                  type="submit"
                  className="bg-slate-900 hover:bg-slate-850 text-white font-bold px-6 py-2.5 rounded-none transition text-sm flex-shrink-0"
                >
                  Tìm kiếm
                </button>
              </div>
              
              <div className="grid grid-cols-3 gap-3 md:w-[550px] flex-shrink-0">
                <select
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-none text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-accent bg-white"
                  value={major_id}
                  onChange={handleMajorChange}
                >
                  <option value="">Tất cả ngành học</option>
                  {majors.map((major) => (
                    <option key={major.major_id} value={major.major_id}>
                      {major.name}
                    </option>
                  ))}
                </select>
                
                <select
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-none text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-accent bg-white"
                  value={difficulty}
                  onChange={handleDifficultyChange}
                >
                  <option value="">Tất cả cấp độ</option>
                  <option value="cơ bản">Cơ bản</option>
                  <option value="trung cấp">Trung cấp</option>
                  <option value="nâng cao">Nâng cao</option>
                </select>
                
                <select
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-none text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-accent bg-white"
                  value={price_type}
                  onChange={handlePriceTypeChange}
                >
                  <option value="">Tất cả học phí</option>
                  <option value="free">Miễn phí</option>
                  <option value="paid">Có phí</option>
                </select>
              </div>
            </form>

            {/* Row 2: Suggestions */}
            <div className="flex items-center gap-2 text-xs flex-wrap">
              <span className="text-slate-500">Gợi ý tìm nhanh:</span>
              {['Python', 'Marketing', 'ReactJS', 'MySQL'].map((keyword) => (
                <button
                  key={keyword}
                  type="button"
                  className="bg-white border border-slate-300 text-slate-600 px-3 py-1 rounded-none hover:bg-slate-50 hover:text-slate-800 transition"
                  onClick={() => handleSuggestionClick(keyword)}
                >
                  {keyword}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recommended Courses Section (Only show when no active search filters) */}
      {!hasFiltersActive && (
        <>
          <RecommendedCourses
            userId={user?.user_id}
            title={user ? 'Khóa học dành cho bạn' : 'Khóa học phổ biến'}
            limit={10}
          />
          <hr className="border-slate-200" />
        </>
      )}

      {/* Browse All Courses Section */}
      <div className="pb-3 border-b border-slate-200 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
        <div>
          <h2 className="text-xl font-bold text-slate-800 mb-1">
            {searchInput.trim() ? `🔍 Kết quả tìm kiếm cho "${searchInput}"` : 'Tất cả khóa học'}
          </h2>
          <p className="text-xs text-slate-500">
            {searchInput.trim() ? 'Danh sách kết quả phù hợp với từ khóa của bạn' : 'Khám phá toàn bộ khóa học đang có trên hệ thống'}
          </p>
        </div>
        {searchInput.trim() && (
          <span className="self-start sm:self-center bg-accent text-white px-3 py-1.5 text-xs font-semibold rounded-none">
            Tìm thấy {courses.length} khóa học
          </span>
        )}
      </div>
      
      {error && (
        <div className="p-4 rounded-none bg-red-50 border-l-4 border-red-600 text-red-800 text-sm">
          {error}
        </div>
      )}

      {courses.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div key={course.course_id}>
              <CourseCard course={course} />
            </div>
          ))}
        </div>
      ) : (
        <div className="p-4 rounded-none bg-blue-50 border border-blue-200 text-blue-800 text-sm">
          Không tìm thấy khóa học phù hợp
        </div>
      )}

      <Footer />
    </div>
  );
};

export default CoursesPage;

