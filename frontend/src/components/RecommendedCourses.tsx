import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

/**
 * RecommendedCourses Component
 *
 * Hiển thị danh sách khóa học được đề xuất:
 * - userId = null  → Gọi /recommendations/popular → Khóa học phổ biến
 * - userId = <id>  → Gọi /recommendations/:id   → SVD cá nhân hoặc Popular fallback
 */
interface RecommendedCoursesProps {
  userId?: number | null;
  title?: string;
  limit?: number;
  layout?: 'grid' | 'sidebar';
}

interface Course {
  course_id: number;
  title: string;
  major_name?: string;
  difficulty?: string;
  image_url?: string;
  rating_avg?: number;
  students_count?: number;
  price?: number;
  score?: number;
  type?: string;
}

const TYPE_LABELS: Record<string, { label: string; color: string; emoji: string }> = {
  'cộng tác': { label: 'Gợi ý cho bạn', color: '#6366f1', emoji: '✨' },
  'svd':      { label: 'Gợi ý cho bạn', color: '#6366f1', emoji: '✨' },
  'phổ biến': { label: 'Phổ biến',      color: '#f59e0b', emoji: '🔥' },
  'nội dung': { label: 'Liên quan',     color: '#10b981', emoji: '🎯' },
};

const RecommendedCourses: React.FC<RecommendedCoursesProps> = ({
  userId = null,
  title = 'Khóa học dành cho bạn',
  limit = 10,
  layout = 'grid',
}) => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sectionType, setSectionType] = useState<string>('phổ biến');
  const [message, setMessage] = useState('');
  const [imageErrors, setImageErrors] = useState<Record<number, boolean>>({});

  const handleImageError = (courseId: number) => {
    setImageErrors((prev) => ({ ...prev, [courseId]: true }));
  };

  const fetchRecommendations = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      let url: string;

      if (userId) {
        url = `/recommendations/${userId}?limit=${limit}`;
      } else {
        url = `/recommendations/popular?limit=${limit}`;
      }

      const response = await api.get(url);

      if (response.data && response.data.recommendations) {
        setCourses(response.data.recommendations);
        setSectionType(response.data.type || 'phổ biến');
        setMessage(response.data.message || '');
      } else {
        setCourses([]);
      }
    } catch (err: any) {
      console.error('Failed to fetch recommendations:', err);
      if (err?.response?.status === 401) {
        try {
          const fallback = await api.get(`/recommendations/popular?limit=${limit}`);
          if (fallback.data && fallback.data.recommendations) {
            setCourses(fallback.data.recommendations);
            setSectionType('phổ biến');
            return;
          }
        } catch (_) { /* bỏ qua */ }
        setError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
      } else {
        setError('Không thể tải khóa học gợi ý');
      }
      setCourses([]);
    } finally {
      setLoading(false);
    }
  }, [userId, limit]);

  useEffect(() => {
    fetchRecommendations();
  }, [fetchRecommendations]);

  // Loading skeleton
  if (loading) {
    return (
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-slate-800">{title}</h3>
          <span className="px-3 py-1 text-xs bg-slate-200 text-slate-500 animate-pulse rounded-none">
            ⏳ Đang tải...
          </span>
        </div>
        <div className={layout === 'sidebar' ? 'flex flex-col gap-4' : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6'}>
          {Array.from({ length: Math.min(limit, 4) }).map((_, i) => (
            layout === 'sidebar' ? (
              <div className="bg-white border border-slate-200 overflow-hidden h-[120px] flex flex-row rounded-none" key={i}>
                <div className="bg-slate-200 animate-pulse w-28 h-full flex-shrink-0" />
                <div className="p-3 flex-grow flex flex-col justify-between">
                  <div>
                    <div className="bg-slate-200 animate-pulse h-3.5 w-3/4 mb-1.5 rounded-none" />
                    <div className="bg-slate-200 animate-pulse h-3 w-1/2 mb-1 rounded-none" />
                  </div>
                  <div className="bg-slate-200 animate-pulse h-3 w-1/3 rounded-none" />
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-none border border-slate-200 shadow-sm overflow-hidden h-full flex flex-col" key={i}>
                <div className="bg-slate-200 animate-pulse h-40 w-full" />
                <div className="p-4 flex-grow flex flex-col">
                  <div className="bg-slate-200 animate-pulse h-4 w-3/4 mb-2 rounded-none" />
                  <div className="bg-slate-200 animate-pulse h-3 w-1/2 mb-2 rounded-none" />
                  <div className="bg-slate-200 animate-pulse h-3 w-1/3 mb-4 rounded-none" />
                  <div className="bg-slate-200 animate-pulse h-8 mt-auto rounded-none" />
                </div>
              </div>
            )
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="mb-6">
        <h3 className="text-xl font-bold text-slate-800 mb-3">{title}</h3>
        <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 flex items-center gap-2 text-sm">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      </div>
    );
  }

  // Empty state
  if (!courses || courses.length === 0) {
    return (
      <div className="mb-6">
        <h3 className="text-xl font-bold text-slate-800 mb-3">{title}</h3>
        <div className="p-4 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-sm">
          📚 Chưa có khóa học gợi ý cho bạn. Hãy đăng ký một số khóa học để nhận gợi ý cá nhân hóa!
        </div>
      </div>
    );
  }

  const typeInfo = TYPE_LABELS[sectionType] || TYPE_LABELS['phổ biến'];

  return (
    <div className="mb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
        <h3 className="text-xl font-bold text-slate-800">{title}</h3>
        <span
          className="self-start px-3 py-1.5 text-xs font-semibold rounded-full text-white flex items-center gap-1"
          style={{ backgroundColor: typeInfo.color }}
        >
          <span>{typeInfo.emoji}</span>
          <span>{typeInfo.label}</span>
        </span>
      </div>

      {/* Hint text */}
      {message ? (
        <p className="text-slate-500 text-xs mb-4">{message}</p>
      ) : sectionType === 'cộng tác' ? (
        <p className="text-slate-500 text-xs mb-4">
          Gợi ý được tính toán dựa trên lịch sử học tập và đánh giá của bạn (SVD Collaborative Filtering)
        </p>
      ) : (
        <p className="text-slate-500 text-xs mb-4">
          Những khóa học được nhiều học viên yêu thích nhất
        </p>
      )}

      {/* Course Grid / Sidebar List */}
      <div className={layout === 'sidebar' ? 'flex flex-col gap-4' : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6'}>
        {courses.map((course, index) => {
          const courseType = course.type || sectionType;
          const cardTypeInfo = TYPE_LABELS[courseType] || TYPE_LABELS['phổ biến'];
          const isImageFailed = !course.image_url || imageErrors[course.course_id];

          // Sinh lý do đề xuất thông minh theo thuật toán
          const reasons: string[] = [];
          if (courseType === 'cộng tác' || courseType === 'svd') {
            reasons.push('Sở thích học tập của bạn');
            if (course.major_name) {
              reasons.push(`Bạn quan tâm ${course.major_name}`);
            }
            reasons.push('Học viên tương tự yêu thích');
          } else if (courseType === 'nội dung') {
            reasons.push('Liên quan khóa đã xem');
            if (course.difficulty) {
              reasons.push(`Cùng cấp độ ${course.difficulty}`);
            }
          } else {
            reasons.push('Nhiều học viên đăng ký');
            if (course.rating_avg && Number(course.rating_avg) >= 4.5) {
              reasons.push(`Đánh giá rất cao (${Number(course.rating_avg).toFixed(1)}/5)`);
            }
          }

          if (layout === 'sidebar') {
            return (
              <Link
                to={`/courses/${course.course_id}`}
                key={course.course_id || index}
                className="group flex flex-row bg-white border border-slate-200 rounded-none overflow-hidden h-[120px] hover:shadow-md transition-all duration-300"
              >
                {/* Left: Image */}
                <div className="relative w-28 h-full bg-slate-100 flex-shrink-0">
                  {isImageFailed ? (
                    <div className="w-full h-full flex items-center justify-center text-slate-400 text-[10px] text-center px-1 font-semibold">
                      Không có ảnh
                    </div>
                  ) : (
                    <img
                      src={course.image_url}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      alt={course.title}
                      onError={() => handleImageError(course.course_id)}
                    />
                  )}
                  {/* Type badge overlay */}
                  <span
                    className="absolute top-1 left-1 px-1.5 py-0.5 text-[8px] font-semibold rounded-none text-white"
                    style={{ backgroundColor: cardTypeInfo.color }}
                  >
                    {cardTypeInfo.emoji} {cardTypeInfo.label}
                  </span>
                </div>

                {/* Right: Details */}
                <div className="p-3 flex flex-col justify-between flex-grow min-w-0">
                  <div>
                    <h4
                      className="text-xs font-bold text-slate-800 line-clamp-2 leading-tight group-hover:text-accent transition-colors"
                      title={course.title}
                    >
                      {course.title}
                    </h4>
                    
                    <p className="text-[10px] text-slate-500 mt-1 truncate">
                      {course.major_name || 'Chưa phân loại'} • <span className="capitalize">{course.difficulty || 'N/A'}</span>
                    </p>
                  </div>

                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-[10px] text-slate-700">
                        <span className="text-amber-500">★</span>
                        <span className="font-bold">{Number(course.rating_avg ?? 0).toFixed(1)}</span>
                      </div>
                      {course.price !== undefined && (
                        <span className="text-xs font-bold text-accent">
                          {Number(course.price) === 0
                            ? 'Miễn phí'
                            : `${Number(course.price).toLocaleString('vi-VN')} VND`}
                        </span>
                      )}
                    </div>
                    {reasons.length > 0 && (
                      <p className="text-[9px] text-slate-400 truncate mt-0.5">
                        💡 {reasons[0]}
                      </p>
                    )}
                  </div>
                </div>
              </Link>
            );
          }

          return (
            <div className="bg-white rounded-none border border-slate-200 shadow-sm hover:shadow-lg hover:-translate-y-1.5 transition-all duration-300 flex flex-col h-full overflow-hidden" key={course.course_id || index}>
              {/* Course image wrapper */}
              <div className="relative h-40 w-full bg-slate-100">
                {isImageFailed ? (
                  <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs font-semibold">
                    Không có ảnh minh họa
                  </div>
                ) : (
                  <img
                    src={course.image_url}
                    className="w-full h-full object-cover"
                    alt={course.title}
                    onError={() => handleImageError(course.course_id)}
                  />
                )}
                {/* Type badge overlay */}
                <span
                  className="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-semibold rounded-none text-white"
                  style={{ backgroundColor: cardTypeInfo.color }}
                >
                  {cardTypeInfo.emoji} {cardTypeInfo.label}
                </span>
              </div>

              <div className="p-4 flex flex-col flex-grow">
                <h4
                  className="text-sm font-bold text-slate-800 line-clamp-2 mb-1 min-h-[40px]"
                  title={course.title}
                >
                  {course.title}
                </h4>
                
                <p className="text-xs text-slate-500 mb-1.5">
                  {course.major_name || 'Chưa phân loại'} • Cấp độ: <span className="capitalize">{course.difficulty || 'N/A'}</span>
                </p>

                <div className="flex items-center gap-1.5 text-xs text-slate-700 mb-1.5">
                  <span className="text-amber-500">★</span>
                  <span className="font-bold text-slate-800">{Number(course.rating_avg ?? 0).toFixed(1)}/5</span>
                  <span className="text-slate-400">({(course.students_count ?? 0).toLocaleString()} học viên)</span>
                </div>

                {course.price !== undefined && (
                  <p className="text-sm font-bold text-accent mb-2">
                    {Number(course.price) === 0
                      ? 'Miễn phí'
                      : `${Number(course.price).toLocaleString('vi-VN')} VND`}
                  </p>
                )}

                {/* Recommendation Reasons Box */}
                <div className="mt-2 mb-4 p-2 bg-slate-50 border-l-2 border-accent rounded-none text-[11px] leading-relaxed">
                  <div className="font-bold text-accent mb-0.5">Gợi ý vì:</div>
                  {reasons.map((reason, rIdx) => (
                    <div key={rIdx} className="flex items-center gap-1 text-slate-600">
                      <span className="text-emerald-500 font-bold">✓</span>
                      <span className="truncate" title={reason}>{reason}</span>
                    </div>
                  ))}
                </div>

                <Link
                  to={`/courses/${course.course_id}`}
                  className="mt-auto block w-full text-center bg-slate-900 hover:bg-accent text-white text-xs font-bold py-2 rounded-none transition-colors duration-200"
                >
                  Xem chi tiết →
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RecommendedCourses;
