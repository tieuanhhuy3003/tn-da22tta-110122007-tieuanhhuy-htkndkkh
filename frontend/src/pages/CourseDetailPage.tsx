import React, { useEffect, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import SimilarCourses from '../components/SimilarCourses';
import RecommendedCourses from '../components/RecommendedCourses';

const CourseDetailPage: React.FC = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [course, setCourse] = useState<any>(null);
  const [error, setError] = useState('');
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState('');
  const [enrolled, setEnrolled] = useState(false);
  const [enrollmentStatus, setEnrollmentStatus] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [ratingSuccess, setRatingSuccess] = useState('');
  const [existingRating, setExistingRating] = useState<any>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  // Key để force re-render RecommendedCourses sau khi có rating mới
  const [recommendKey, setRecommendKey] = useState(0);
  const [isFavorited, setIsFavorited] = useState(false);
  const [showEnrollSuccessModal, setShowEnrollSuccessModal] = useState(false);

  // Kiểm tra trạng thái yêu thích từ database khi load trang
  useEffect(() => {
    const checkFavorite = async () => {
      if (!user) {
        setIsFavorited(false);
        return;
      }
      try {
        const response = await api.get('/favorites');
        if (Array.isArray(response.data)) {
          const favorited = response.data.some((item: any) => item && item.course_id === parseInt(id!));
          setIsFavorited(favorited);
        }
      } catch (e) {
        console.error('Lỗi kiểm tra yêu thích:', e);
        setIsFavorited(false);
      }
    };
    checkFavorite();
  }, [id, user]);

  const toggleFavorite = async () => {
    if (!course) return;
    if (!user) {
      alert('Vui lòng đăng nhập để lưu khóa học yêu thích!');
      return;
    }

    try {
      if (isFavorited) {
        await api.delete(`/favorites/${course.course_id}`);
        setIsFavorited(false);
      } else {
        await api.post('/favorites', { courseId: course.course_id });
        setIsFavorited(true);
      }
    } catch (e) {
      console.error('Lỗi lưu yêu thích:', e);
      alert('Không thể thực hiện lưu yêu thích');
    }
  };

  const fetchCourse = useCallback(async () => {
    try {
      const response = await api.get(`/courses/${id}`);
      setCourse(response.data);
    } catch (err: any) {
      setError('Không thể tải khóa học');
    }
  }, [id]);

  useEffect(() => {
    fetchCourse();

    // Kiểm tra đăng ký
    const checkEnrollment = async () => {
      if (user) {
        try {
          const response = await api.get('/enrollments');
          const found = response.data.find((e: any) => e.course_id === parseInt(id!));
          if (found) {
            setEnrolled(true);
            setEnrollmentStatus(found.status ? found.status.replace(/_/g, ' ') : '');
          } else {
            setEnrolled(false);
            setEnrollmentStatus(null);
          }
        } catch (err) { /* bỏ qua */ }
      }
    };

    // Lấy rating cũ của user (nếu đã đăng nhập) để pre-fill form
    const fetchMyRating = async () => {
      if (user) {
        try {
          const response = await api.get(`/ratings/my/${id}`);
          if (response.data) {
            setExistingRating(response.data);
            setRating(response.data.rating);
            setReview(response.data.review || '');
          }
        } catch (err) { /* bỏ qua */ }
      }
    };

    checkEnrollment();
    fetchMyRating();
  }, [id, user, fetchCourse]);

  // Lưu lịch sử xem khóa học (chỉ lưu khi người dùng đã đăng nhập)
  useEffect(() => {
    if (course && user && user.user_id) {
      const key = `recentlyViewedCourses_${user.user_id}`;
      const stored = localStorage.getItem(key);
      let list: any[] = [];
      if (stored) {
        try {
          list = JSON.parse(stored);
        } catch (e) {
          list = [];
        }
      }
      if (!Array.isArray(list)) {
        list = [];
      }
      // Loại bỏ trùng lặp nếu khóa học đã tồn tại trong lịch sử
      list = list.filter((item: any) => item && item.course_id !== course.course_id);

      // Thêm khóa học vừa xem vào đầu danh sách
      list.unshift({
        course_id: course.course_id,
        title: course.title,
        image_url: course.image_url,
        price: course.price,
        rating_avg: course.rating_avg,
        duration: course.duration,
        difficulty: course.difficulty,
        major_name: course.major_name,
        students_count: course.students_count
      });

      // Giới hạn tối đa 4 khóa học đã xem gần nhất
      list = list.slice(0, 4);

      localStorage.setItem(key, JSON.stringify(list));
    }
  }, [course, user]);

  // Tự động cuộn đến phần đánh giá nếu URL có hash #reviews
  useEffect(() => {
    if (window.location.hash === '#reviews' && course) {
      const timer = setTimeout(() => {
        const element = document.getElementById('reviews');
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [course]);

  const enroll = async () => {
    try {
      setSubmitting(true);
      await api.post('/enrollments', { course_id: id });
      setEnrolled(true);
      setEnrollmentStatus(Number(course.price || 0) === 0 ? 'đã đăng ký' : 'chờ xác nhận');
      setShowPaymentModal(false);
      setShowEnrollSuccessModal(true);
    } catch (err: any) {
      alert('Đăng ký thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  const submitRating = async () => {
    try {
      setSubmitting(true);
      setRatingSuccess('');
      await api.post('/ratings', { course_id: id, rating, review });

      setRatingSuccess('✅ Đánh giá đã được lưu thành công!');
      setExistingRating({ rating, review });

      // Refresh course để cập nhật rating_avg mới
      await fetchCourse();

      // Force re-render RecommendedCourses vì profile thay đổi sau rating
      setRecommendKey(prev => prev + 1);

      setTimeout(() => setRatingSuccess(''), 4000);
    } catch (err: any) {
      alert('Gửi đánh giá thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  const deleteRating = async () => {
    if (!window.confirm('Bạn có chắc muốn xóa đánh giá của mình cho khóa học này không?')) {
      return;
    }

    try {
      setSubmitting(true);
      setRatingSuccess('');
      await api.delete(`/ratings/my/${id}`);

      setRatingSuccess('✅ Đã xóa đánh giá thành công!');
      setExistingRating(null);
      setRating(5);
      setReview('');

      // Refresh course và các recommendations
      await fetchCourse();
      setRecommendKey(prev => prev + 1);

      setTimeout(() => setRatingSuccess(''), 4000);
    } catch (err: any) {
      alert('Xóa đánh giá thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  if (error) {
    return (
      <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">
        {error}
      </div>
    );
  }

  if (!course) {
    return (
      <div className="text-center py-12 text-slate-500">
        ⏳ Đang tải...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column: course details */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-800 mb-1">{course.title}</h2>
            <p className="text-slate-500 text-xs mb-4">
              {course.major_name} • Cấp độ: <span className="capitalize">{course.difficulty}</span>
            </p>
            {course.image_url && (
              <img
                src={course.image_url}
                alt={course.title}
                className="w-full rounded-xl object-cover mb-4 max-h-[350px]"
              />
            )}
            <p className="text-slate-655 text-sm leading-relaxed mb-6">{course.description}</p>
          </div>

          {/* Rating & Price Info Bar */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800">
            <div>
              Đánh giá: <strong className="text-slate-900">{Number(course.rating_avg ?? 0).toFixed(1)}/5</strong>
              <span className="text-slate-400"> ({course.students_count} học viên)</span>
            </div>
            <div className="hidden sm:block text-slate-300">|</div>
            <div>
              Giá: <strong className="text-accent">{Number(course.price || 0) === 0 ? 'Miễn phí' : `${Number(course.price || 0).toLocaleString('vi-VN')} VND`}</strong>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {user ? (
              !enrolled ? (
                <button
                  className="bg-accent hover:bg-accent-hover text-white font-bold px-6 py-2.5 rounded-lg text-sm transition"
                  onClick={() => setShowPaymentModal(true)}
                >
                  Đăng ký khóa học
                </button>
              ) : enrollmentStatus === 'chờ xác nhận' ? (
                <span className="bg-amber-50 text-amber-800 border border-amber-200 px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-1.5">
                  <span>⏳</span> Đang chờ duyệt
                </span>
              ) : enrollmentStatus === 'từ chối' ? (
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                  <span className="bg-rose-50 text-rose-800 border border-rose-200 px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-1.5">
                    <span>✕</span> Đăng ký bị từ chối
                  </span>
                  <button
                    className="bg-accent hover:bg-accent-hover text-white font-bold px-5 py-2 rounded-lg text-xs transition"
                    onClick={() => setShowPaymentModal(true)}
                  >
                    Đăng ký lại
                  </button>
                </div>
              ) : (
                <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-1.5">
                  <span>✓</span> Đã đăng ký
                </span>
              )
            ) : (
              <Link to="/login" className="inline-block border border-accent hover:bg-accent/5 text-accent font-bold px-6 py-2.5 rounded-lg text-sm transition">
                Đăng nhập để đăng ký
              </Link>
            )}

            <button
              onClick={toggleFavorite}
              className={`flex items-center gap-2 px-5 py-2.5 text-sm font-bold border transition duration-200 ${isFavorited
                  ? 'border-rose-500 bg-rose-50/10 text-rose-500 hover:bg-rose-50/20'
                  : 'border-slate-300 hover:border-slate-400 text-slate-700 hover:bg-slate-50'
                }`}
            >
              {isFavorited ? (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-rose-500">
                    <path d="m11.645 20.91l-.007-.003l-.022-.012a15.247 15.247 0 0 1-.383-.218a25.18 25.18 0 0 1-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25C2.25 5.322 4.714 3 7.688 3c1.767 0 3.3 1.018 4.062 2.492c.762-1.474 2.295-2.492 4.062-2.492c2.974 0 5.438 2.322 5.438 5.25c0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 0 1-4.244 3.17a15.247 15.247 0 0 1-.383.219l-.022.012l-.007.004l-.003.001a.752.752 0 0 1-.704 0l-.003-.001Z" />
                  </svg>
                  <span>Đã yêu thích</span>
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
                  </svg>
                  <span>Lưu yêu thích</span>
                </>
              )}
            </button>
          </div>

          <hr className="border-slate-200 my-6" />

          {/* Ratings Section */}
          <div id="reviews" className="space-y-4">
            <h3 className="text-base font-bold text-slate-800">Đánh giá từ học viên</h3>
            {course.ratings && course.ratings.length === 0 && (
              <p className="text-slate-400 text-xs italic">Chưa có đánh giá nào cho khóa học này.</p>
            )}
            {course.ratings &&
              course.ratings.map((r: any) => (
                <div
                  key={r.rating_id}
                  className="p-4 bg-slate-50 border border-slate-200 border-l-4 border-l-accent rounded-none"
                >
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mb-1.5 text-xs text-slate-700">
                    <strong className="text-slate-800 text-sm">{r.full_name || 'Ẩn danh'}</strong>
                    <span className="text-slate-400">• Đánh giá:</span>
                    <strong className="text-accent">{r.rating}/5 ⭐</strong>
                  </div>
                  <p className="text-slate-655 text-xs leading-relaxed">{r.review}</p>
                </div>
              ))}
          </div>

          {/* Rating Form — chỉ hiển thị khi đã đăng ký */}
          {user && enrolled && (
            <div className="p-4 bg-slate-50 border border-slate-200 border-t-4 border-t-accent rounded-none space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="text-sm font-bold text-slate-800">
                  {existingRating ? '✏️ Cập nhật đánh giá của bạn' : '⭐ Để lại đánh giá của bạn'}
                </h4>
                {existingRating && (
                  <span className="text-[10px] bg-emerald-500 text-white px-2 py-0.5 rounded-none font-bold">
                    Đã đánh giá {existingRating.rating}/5
                  </span>
                )}
              </div>

              {ratingSuccess && (
                <div className="p-2.5 text-xs bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-none">
                  {ratingSuccess}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Mức độ đánh giá</label>
                  <select
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-none text-xs text-slate-850 focus:outline-none focus:ring-2 focus:ring-accent bg-white"
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                  >
                    {[1, 2, 3, 4, 5].map((v) => (
                      <option key={v} value={v}>
                        {v}/5
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Bình luận</label>
                  <textarea
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-none text-xs text-slate-850 focus:outline-none focus:ring-2 focus:ring-accent bg-white"
                    value={review}
                    onChange={(e) => setReview(e.target.value)}
                    placeholder="Chia sẻ trải nghiệm của bạn..."
                    rows={3}
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  className="bg-slate-900 hover:bg-accent text-white font-bold px-4 py-2 rounded-none text-xs transition cursor-pointer"
                  onClick={submitRating}
                  disabled={submitting}
                >
                  {submitting
                    ? 'Đang lưu...'
                    : existingRating
                      ? 'Cập nhật đánh giá'
                      : 'Gửi đánh giá'}
                </button>
                {existingRating && (
                  <button
                    className="bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 font-bold px-4 py-2 rounded-none text-xs transition cursor-pointer"
                    onClick={deleteRating}
                    disabled={submitting}
                  >
                    {submitting ? 'Đang xóa...' : 'Xóa đánh giá'}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Similar Courses */}
          {id && <SimilarCourses courseId={parseInt(id)} limit={5} />}
        </div>

        {/* Right column: recommendations list */}
        <div className="space-y-6">
          <RecommendedCourses
            key={recommendKey}
            userId={user?.user_id || null}
            title="Bạn có thể thích"
            limit={5}
            layout="sidebar"
          />
        </div>
      </div>

      {/* Payment Confirmation Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-slate-950/70 flex items-center justify-center z-50 backdrop-blur-[2px] p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl border border-slate-100 flex flex-col gap-4 animate-[fadeIn_0.2s_ease-out]">
            <style>{`
              @keyframes fadeIn {
                from { opacity: 0; transform: scale(0.95); }
                to { opacity: 1; transform: scale(1); }
              }
            `}</style>

            <div className="flex justify-between items-center pb-2 border-b border-slate-200">
              <h4 className="text-base font-bold text-slate-800">
                {Number(course.price || 0) === 0 ? 'Xác Nhận Đăng Ký' : 'Thông Tin Thanh Toán'}
              </h4>
              <button
                className="text-slate-400 hover:text-slate-655 text-xl font-bold cursor-pointer"
                onClick={() => setShowPaymentModal(false)}
              >
                ×
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <h5 className="text-sm font-bold text-slate-800">{course.title}</h5>
                <p className="text-slate-400 text-xs">Ngành học: {course.major_name || 'Chưa phân loại'}</p>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 text-xs">Giá khóa học:</span>
                  <span className="font-bold text-accent text-sm">
                    {Number(course.price || 0) === 0
                      ? 'Miễn phí'
                      : `${Number(course.price || 0).toLocaleString('vi-VN')} VND`}
                  </span>
                </div>
                <div className="text-xs text-slate-500 flex items-center gap-1.5">
                  <span>Trạng thái:</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500 text-white">
                    {Number(course.price || 0) === 0 ? 'Sẵn sàng học' : 'Chờ chuyển khoản'}
                  </span>
                </div>
              </div>

              {Number(course.price || 0) > 0 ? (
                <div className="space-y-2">
                  <h6 className="text-xs font-bold text-slate-800">Thông tin tài khoản nhận thanh toán:</h6>
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 text-xs text-slate-700">
                    <div><strong>Ngân hàng:</strong> Sacombank</div>
                    <div><strong>Số tài khoản:</strong> <code className="text-accent font-bold text-sm bg-indigo-50/50 px-1.5 py-0.5 rounded">070136420834</code></div>
                    <div><strong>Chủ tài khoản:</strong> TIÊU ANH HUY</div>
                    <div><strong>Nội dung chuyển khoản:</strong> <code className="text-accent font-bold text-xs bg-indigo-50/50 px-1.5 py-0.5 rounded">DK {course.course_id} {user?.user_id}</code></div>
                  </div>

                  <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-[11px] leading-relaxed">
                    <strong>Hướng dẫn:</strong> Vui lòng chuyển khoản đúng số tiền và nội dung ở trên. Sau khi chuyển xong, click vào <strong>"Xác nhận đăng ký"</strong> bên dưới để hoàn tất đăng ký khóa học. Hệ thống sẽ gửi mail cho bạn sớm nhất, Cảm ơn bạn đã đồng hành cùng chúng tôi.
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] leading-relaxed">
                  Khóa học này hoàn toàn miễn phí. Bấm vào <strong>"Đăng ký học ngay"</strong> để tham gia lớp học ngay lập tức.
                </div>
              )}
            </div>

            <div className="flex gap-3 mt-2">
              <button
                className="w-1/2 py-2 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-355 rounded-lg transition"
                onClick={() => setShowPaymentModal(false)}
                disabled={submitting}
              >
                Hủy bỏ
              </button>
              <button
                className="w-1/2 py-2 text-xs font-bold bg-accent hover:bg-accent-hover text-white rounded-lg transition"
                onClick={enroll}
                disabled={submitting}
              >
                {submitting
                  ? 'Đang lưu...'
                  : Number(course.price || 0) === 0
                    ? 'Đăng ký học ngay'
                    : 'Xác nhận đăng ký'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showEnrollSuccessModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-white border border-slate-200 shadow-2xl p-8 max-w-sm w-full mx-4 text-center relative rounded-none animate-[fadeIn_0.2s_ease-out]">
            <button
              onClick={() => setShowEnrollSuccessModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 font-extrabold text-lg cursor-pointer focus:outline-none"
              aria-label="Đóng"
            >
              ✕
            </button>
            <div className="mx-auto flex items-center justify-center h-12 w-12 bg-emerald-50 border border-emerald-200 text-emerald-600 mb-4">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight mb-2">Đăng ký thành công</h3>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              {Number(course.price || 0) === 0
                ? <>Bạn đã đăng ký thành công khóa học <strong>{course?.title}</strong>! Bạn có thể bắt đầu học tập ngay bây giờ.</>
                : <>Yêu cầu đăng ký khóa học <strong>{course?.title}</strong> của bạn đã được gửi thành công và đang chờ ban quản trị phê duyệt.</>}
            </p>
            <button
              onClick={() => setShowEnrollSuccessModal(false)}
              className="w-full py-2.5 bg-black hover:bg-neutral-900 text-white text-xs font-bold uppercase tracking-widest transition duration-200 cursor-pointer shadow-md border border-black"
            >
              Đồng ý
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseDetailPage;
