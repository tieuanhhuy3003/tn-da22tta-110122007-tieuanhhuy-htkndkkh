import React, { useEffect, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import SimilarCourses from '../components/SimilarCourses';
import RecommendedCourses from '../components/RecommendedCourses';

const getRichCourseDetails = (title: string) => {
  const t = title.toLowerCase();
  
  // Default values
  let outcomes = [
    "Nắm vững các khái niệm nền tảng và tư duy phát triển cốt lõi",
    "Áp dụng kiến thức vào xây dựng các dự án thực tế",
    "Phát triển kỹ năng tự giải quyết vấn đề và gỡ lỗi (debugging)",
    "Chuẩn bị đầy đủ hành trang kiến thức cho các cấp độ chuyên sâu tiếp theo"
  ];
  let requirements = [
    "Máy tính có kết nối Internet",
    "Có kiến thức tin học văn phòng cơ bản",
    "Tinh thần tự giác và ham học hỏi"
  ];
  let syllabus = [
    { title: "Phần 1: Giới thiệu tổng quan và Thiết lập môi trường", lessons: ["Bài 1: Giới thiệu khóa học và phương pháp học", "Bài 2: Cài đặt công cụ và môi trường phát triển", "Bài 3: Viết chương trình đầu tiên"] },
    { title: "Phần 2: Kiến thức cốt lõi và Thực hành nền tảng", lessons: ["Bài 4: Các cấu trúc cơ bản và biến số", "Bài 5: Xử lý logic và vòng lặp", "Bài 6: Cấu trúc dữ liệu thông dụng"] },
    { title: "Phần 3: Xây dựng dự án mẫu (Mini Project)", lessons: ["Bài 7: Thiết kế kiến trúc dự án thực nghiệm", "Bài 8: Triển khai viết mã nguồn chính", "Bài 9: Hoàn thiện, gỡ lỗi và tối ưu hóa dự án"] },
    { title: "Phần 4: Tổng kết và Định hướng phát triển chuyên sâu", lessons: ["Bài 10: Tổng kết toàn bộ kiến thức cốt lõi", "Bài 11: Chia sẻ tài nguyên tự học nâng cao", "Bài 12: Đánh giá cuối khóa và trao chứng nhận"] }
  ];
  let instructor = {
    name: "ThS. Nguyễn Văn Bình",
    title: "Chuyên gia với hơn 10 năm kinh nghiệm trong ngành",
    bio: "Giảng viên tâm huyết, đã đào tạo hơn 15,000 học viên trực tuyến và trực tiếp tại các viện công nghệ uy tín."
  };

  if (t.includes('python')) {
    outcomes = [
      "Lập trình thành thạo ngôn ngữ Python từ cơ bản đến nâng cao",
      "Hiểu rõ lập trình hướng đối tượng (OOP) và ứng dụng thực tiễn trong Python",
      "Tự viết các kịch bản tự động hóa, crawl dữ liệu web và phân tích dữ liệu cơ bản",
      "Làm việc tốt với cấu trúc dữ liệu phức tạp, xử lý ngoại lệ và tối ưu hóa mã nguồn"
    ];
    requirements = [
      "Không yêu cầu kiến thức lập trình trước đó (phù hợp cho người mới bắt đầu)",
      "Máy tính cài đặt hệ điều hành Windows, macOS hoặc Linux"
    ];
    syllabus = [
      { title: "Phần 1: Nhập môn Python & Thiết lập môi trường", lessons: ["Bài 1: Tại sao nên học Python trong thời đại số?", "Bài 2: Hướng dẫn cài đặt Python 3 và VS Code", "Bài 3: Viết chương trình Hello World đầu tiên"] },
      { title: "Phần 2: Cú pháp Python cơ bản & Cấu trúc điều khiển", lessons: ["Bài 4: Biến, Kiểu dữ liệu và Toán tử", "Bài 5: Cấu trúc điều kiện If - Else", "Bài 6: Vòng lặp For, While và Cách kiểm soát luồng"] },
      { title: "Phần 3: Cấu trúc dữ liệu & Hàm (Functions)", lessons: ["Bài 7: Khám phá List, Tuple, Dictionary và Set", "Bài 8: Cách định nghĩa và sử dụng Hàm", "Bài 9: Phạm vi biến (Scope) và Hàm Lambda"] },
      { title: "Phần 4: Lập trình hướng đối tượng (OOP) & Xử lý File", lessons: ["Bài 10: Lớp (Class) và Đối tượng (Object) trong Python", "Bài 11: Kế thừa, Đa hình và Đóng gói", "Bài 12: Đọc/Ghi file txt, csv, json và Xử lý ngoại lệ (Try-Except)"] }
    ];
    instructor = {
      name: "TS. Lê Mạnh Hùng",
      title: "Cựu kỹ sư phần mềm cao cấp tại tập đoàn công nghệ đa quốc gia",
      bio: "Tiến sĩ Khoa học Máy tính với 12 năm kinh nghiệm giảng dạy và phát triển các hệ thống Python quy mô lớn."
    };
  } else if (t.includes('react') || t.includes('node') || t.includes('c#') || t.includes('java')) {
    outcomes = [
      "Nắm vững tư duy thiết kế hệ thống và cấu trúc mã nguồn chuyên nghiệp",
      "Xây dựng thành thạo các ứng dụng web hiện đại (SPA với React hoặc REST API với Node.js)",
      "Quản lý tốt trạng thái ứng dụng, định tuyến và tích hợp cơ sở dữ liệu",
      "Triển khai (deploy) sản phẩm hoàn chỉnh lên các dịch vụ đám mây thực tế"
    ];
    requirements = [
      "Đã có kiến thức nền tảng về HTML, CSS và JavaScript cơ bản",
      "Máy tính cá nhân cài đặt sẵn môi trường Node.js và trình duyệt Chrome"
    ];
    syllabus = [
      { title: "Phần 1: Khởi động dự án & Kiến trúc nền tảng", lessons: ["Bài 1: Khái niệm phát triển ứng dụng Web hiện đại", "Bài 2: Khởi tạo dự án và quản lý thư viện npm", "Bài 3: Cấu hình cấu trúc thư mục chuẩn dự án"] },
      { title: "Phần 2: Lập trình thành phần cốt lõi", lessons: ["Bài 4: Xây dựng các components/controllers đầu tiên", "Bài 5: Quản lý luồng dữ liệu và trạng thái ứng dụng", "Bài 6: Tương tác bất đồng bộ và gọi API"] },
      { title: "Phần 3: Bảo mật, Xác thực & Kết nối CSDL", lessons: ["Bài 7: Thiết kế cơ sở dữ liệu kết nối", "Bài 8: Cơ chế xác thực người dùng bằng JWT", "Bài 9: Xử lý lỗi bảo mật và kiểm tra đầu vào"] },
      { title: "Phần 4: Kiểm thử và Phát hành ứng dụng", lessons: ["Bài 10: Viết kiểm thử đơn vị (Unit Test)", "Bài 11: Tối ưu hóa hiệu năng tải trang và xử lý concurrent", "Bài 12: Hướng dẫn Deploy dự án lên môi trường Cloud"] }
    ];
    instructor = {
      name: "ThS. Trần Hoàng Nam",
      title: "Fullstack Tech Lead tại công ty công nghệ phần mềm hàng đầu",
      bio: "Chuyên gia phát triển ứng dụng web với hơn 8 năm kinh nghiệm thực chiến trong các dự án quy mô lớn cho thị trường Mỹ và Nhật."
    };
  } else if (t.includes('english') || t.includes('toeic') || t.includes('ielts') || t.includes('tiếng')) {
    outcomes = [
      "Tự tin giao tiếp trôi chảy các chủ đề thông dụng trong đời sống và công việc",
      "Nâng cao toàn diện 4 kỹ năng (Nghe, Nói, Đọc, Viết) theo chuẩn quốc tế",
      "Nắm vững các phương pháp làm bài thi hiệu quả để đạt điểm số mong muốn",
      "Xây dựng vốn từ vựng phong phú và phản xạ ngôn ngữ tự nhiên không cần dịch nhẩm"
    ];
    requirements = [
      "Dành cho mọi trình độ từ mất gốc đến nâng cao",
      "Có thiết bị nghe nói tốt (tai nghe, mic) để thực hành phát âm"
    ];
    syllabus = [
      { title: "Phần 1: Phát âm chuẩn hóa & Phản xạ nghe", lessons: ["Bài 1: Chuẩn hóa bảng phiên âm quốc tế IPA", "Bài 2: Kỹ thuật nối âm, nuốt âm và trọng âm", "Bài 3: Luyện nghe chủ động qua các đoạn hội thoại ngắn"] },
      { title: "Phần 2: Từ vựng cốt lõi & Ngữ pháp ứng dụng", lessons: ["Bài 4: Các thì cơ bản và cấu trúc câu phổ biến", "Bài 5: Từ vựng theo chủ đề gia đình, công việc, du lịch", "Bài 6: Cách liên kết câu để diễn đạt ý kiến mạch lạc"] },
      { title: "Phần 3: Chiến thuật làm bài & Thực hành chuyên sâu", lessons: ["Bài 7: Phân tích cấu trúc bài thi chuẩn hóa", "Bài 8: Mẹo quản lý thời gian khi làm bài đọc và nghe", "Bài 9: Sửa lỗi phát âm và ngữ pháp thường gặp"] },
      { title: "Phần 4: Luyện đề & Đánh giá năng lực", lessons: ["Bài 10: Thi thử mô phỏng phòng thi thực tế", "Bài 11: Phân tích chi tiết bài thi thử và giải đáp thắc mắc", "Bài 12: Lộ trình duy trì và nâng cao phản xạ ngôn ngữ sau khóa học"] }
    ];
    instructor = {
      name: "Cô Nguyễn Thu Thủy (IELTS 8.5)",
      title: "Thạc sĩ Giảng dạy tiếng Anh (TESOL) tại Đại học Melbourne",
      bio: "Giảng viên ngôn ngữ kỳ cựu với hơn 7 năm kinh nghiệm luyện thi, giúp hàng ngàn học viên đạt mục tiêu ngôn ngữ."
    };
  }

  return { outcomes, requirements, syllabus, instructor };
};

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
  const [activeTab, setActiveTab] = useState<'overview' | 'syllabus' | 'instructor'>('overview');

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
            <p className="text-slate-600 text-sm leading-relaxed mb-6 bg-slate-50 p-4 border-l-4 border-accent rounded-r-lg">{course.description}</p>
            
            {/* Rich details tab system */}
            <div className="mt-8 border-b border-slate-200">
              <nav className="flex space-x-8" aria-label="Tabs">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`py-4 px-1 border-b-2 font-bold text-sm cursor-pointer transition-colors duration-150 ${
                    activeTab === 'overview'
                      ? 'border-accent text-accent'
                      : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                  }`}
                >
                  Tổng quan khóa học
                </button>
                <button
                  onClick={() => setActiveTab('syllabus')}
                  className={`py-4 px-1 border-b-2 font-bold text-sm cursor-pointer transition-colors duration-150 ${
                    activeTab === 'syllabus'
                      ? 'border-accent text-accent'
                      : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                  }`}
                >
                  Chương trình học
                </button>
                <button
                  onClick={() => setActiveTab('instructor')}
                  className={`py-4 px-1 border-b-2 font-bold text-sm cursor-pointer transition-colors duration-150 ${
                    activeTab === 'instructor'
                      ? 'border-accent text-accent'
                      : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                  }`}
                >
                  Giảng viên
                </button>
              </nav>
            </div>

            <div className="py-6">
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {/* Learning Outcomes */}
                  <div className="space-y-3">
                    <h3 className="text-base font-bold text-slate-800 uppercase tracking-wider">Bạn sẽ học được gì?</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {getRichCourseDetails(course.title).outcomes.map((outcome, idx) => (
                        <div key={idx} className="flex items-start space-x-2">
                          <span className="text-emerald-500 font-bold mt-0.5">✓</span>
                          <span className="text-slate-600 text-sm leading-relaxed">{outcome}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Requirements */}
                  <div className="space-y-3 pt-4 border-t border-slate-100">
                    <h3 className="text-base font-bold text-slate-800 uppercase tracking-wider">Yêu cầu khóa học</h3>
                    <ul className="list-disc pl-5 space-y-2">
                      {getRichCourseDetails(course.title).requirements.map((req, idx) => (
                        <li key={idx} className="text-slate-600 text-sm leading-relaxed">{req}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {activeTab === 'syllabus' && (
                <div className="space-y-4">
                  <h3 className="text-base font-bold text-slate-800 uppercase tracking-wider mb-4">Chi tiết bài học</h3>
                  <div className="space-y-3">
                    {getRichCourseDetails(course.title).syllabus.map((section, idx) => (
                      <div key={idx} className="border border-slate-200 rounded-lg overflow-hidden bg-white">
                        <div className="bg-slate-50 px-4 py-3 border-b border-slate-200">
                          <h4 className="text-sm font-bold text-slate-800">{section.title}</h4>
                        </div>
                        <ul className="divide-y divide-slate-100 list-none p-0 m-0">
                          {section.lessons.map((lesson, lIdx) => (
                            <li key={lIdx} className="px-4 py-2.5 text-xs text-slate-600 hover:bg-slate-50/50 flex items-center justify-between">
                              <span className="flex items-center space-x-2">
                                <span className="text-slate-400">▶</span>
                                <span>{lesson}</span>
                              </span>
                              <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-medium">Video</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'instructor' && (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-6">
                  <div className="w-20 h-20 bg-slate-200 border border-slate-350 rounded-full flex items-center justify-center text-2xl shrink-0 shadow-inner">
                    👨‍🏫
                  </div>
                  <div className="space-y-2 text-center sm:text-left">
                    <h4 className="text-base font-extrabold text-slate-800">{getRichCourseDetails(course.title).instructor.name}</h4>
                    <p className="text-xs font-semibold text-accent">{getRichCourseDetails(course.title).instructor.title}</p>
                    <p className="text-xs text-slate-500 leading-relaxed pt-2 border-t border-slate-200">
                      {getRichCourseDetails(course.title).instructor.bio}
                    </p>
                  </div>
                </div>
              )}
            </div>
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
