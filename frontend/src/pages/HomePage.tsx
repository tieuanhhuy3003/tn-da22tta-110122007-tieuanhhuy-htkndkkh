import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import RecommendedCourses from '../components/RecommendedCourses';
import CourseCard from '../components/CourseCard';
import api from '../services/api';

const PATHWAYS = [
  {
    id: 'web',
    majorName: 'Phát triển Web',
    icon: '💻',
    title: 'Lộ trình Web Developer',
    description: 'Trở thành lập trình viên Fullstack Web chuyên nghiệp từ con số 0',
    color: '#4f46e5', // Indigo
    steps: [
      { name: 'HTML/CSS', desc: 'Xây dựng giao diện tĩnh cho website', search: 'HTML' },
      { name: 'JavaScript', desc: 'Tương tác động và xử lý logic client-side', search: 'JavaScript' },
      { name: 'ReactJS', desc: 'Thư viện SPA frontend phổ biến nhất hiện nay', courseId: 5 },
      { name: 'NodeJS', desc: 'Lập trình backend xử lý server, API và nghiệp vụ', courseId: 6 },
      { name: 'MySQL', desc: 'Thiết kế cơ sở dữ liệu quan hệ lưu trữ thông tin', courseId: 7 },
    ]
  },
  {
    id: 'data',
    majorName: 'Khoa Học Dữ Liệu',
    icon: '📊',
    title: 'Lộ trình Data Scientist',
    description: 'Chinh phục phân tích dữ liệu chuyên sâu và phát triển mô hình trí tuệ nhân tạo',
    color: '#0ea5e9', // Sky blue
    steps: [
      { name: 'Python cơ bản', desc: 'Ngôn ngữ lập trình cốt lõi của khoa học dữ liệu', courseId: 1 },
      { name: 'Pandas cho người mới', desc: 'Thao tác, làm sạch và xử lý các tập dữ liệu lớn', courseId: 11 },
      { name: 'Phân tích dữ liệu', desc: 'Thống kê, trích xuất thông tin hữu ích từ dữ liệu', courseId: 12 },
      { name: 'Machine Learning', desc: 'Xây dựng các mô hình học máy dự đoán thông minh', courseId: 9 },
      { name: 'Deep Learning', desc: 'Mạng nơ-ron nâng cao và ứng dụng AI thực tế', courseId: 15 },
    ]
  },
  {
    id: 'design',
    majorName: 'Thiết Kế Đồ Họa',
    icon: '🎨',
    title: 'Lộ trình UI/UX Designer',
    description: 'Thấu hiểu trải nghiệm khách hàng và thiết kế giao diện ứng dụng bắt mắt',
    color: '#ec4899', // Pink
    steps: [
      { name: 'UI/UX Design', desc: 'Nguyên lý thiết kế, tư duy UX research & wireframe', courseId: 16 },
      { name: 'Figma', desc: 'Công cụ thiết kế UI và prototype tương tác tốt nhất', courseId: 17 },
      { name: 'Photoshop', desc: 'Xử lý, cắt ghép và tối ưu hóa hình ảnh đồ họa', courseId: 18 },
      { name: 'Illustrator', desc: 'Thiết kế vector, vẽ minh họa, icon và bộ nhận diện thương hiệu', courseId: 19 },
    ]
  },
  {
    id: 'business',
    majorName: 'Kinh Doanh',
    icon: '💼',
    title: 'Lộ trình Digital Marketer',
    description: 'Làm chủ các kênh tiếp thị số và xây dựng kế hoạch tăng trưởng doanh số',
    color: '#f59e0b', // Amber
    steps: [
      { name: 'Marketing căn bản', desc: 'Nền tảng về tiếp thị, định vị thương hiệu và thị trường', courseId: 20 },
      { name: 'Marketing số', desc: 'Tận dụng các kênh SEO, SEM, Facebook & Google Ads', courseId: 21 },
      { name: 'Kỹ năng bán hàng', desc: 'Kỹ thuật bán hàng chuyên nghiệp, thương lượng thuyết phục', courseId: 23 },
      { name: 'Quản trị dự án', desc: 'Phương pháp lập kế hoạch và điều phối dự án hiệu quả', courseId: 22 },
    ]
  },
  {
    id: 'mobile',
    majorName: 'Phát Triển Di Động',
    icon: '📱',
    title: 'Lộ trình Mobile App Developer',
    description: 'Xây dựng ứng dụng chạy đa nền tảng mượt mà trên cả iOS & Android',
    color: '#10b981', // Emerald
    steps: [
      { name: 'Java cơ bản', desc: 'Ngôn ngữ nền tảng phục vụ tư duy hướng đối tượng', courseId: 3 },
      { name: 'Flutter', desc: 'Phát triển ứng dụng hybrid chạy mượt mà từ Google', courseId: 29 },
      { name: 'React Native', desc: 'Tận dụng ReactJS để phát triển app native đa nền tảng', courseId: 30 },
      { name: 'Swift iOS', desc: 'Phát triển ứng dụng iOS native hiệu năng cao của Apple', courseId: 32 },
    ]
  },
  {
    id: 'language',
    majorName: 'Ngoại Ngữ',
    icon: '🌍',
    title: 'Lộ trình English Mastery',
    description: 'Nâng tầm khả năng ngoại ngữ, tự tin giao tiếp và thi chứng chỉ quốc tế',
    color: '#8b5cf6', // Violet
    steps: [
      { name: 'Tiếng Anh giao tiếp', desc: 'Tự tin đàm thoại, rèn luyện phát âm & từ vựng thông dụng', courseId: 24 },
      { name: 'TOEIC', desc: 'Luyện thi chứng chỉ tiếng Anh giao tiếp công việc văn phòng', courseId: 25 },
      { name: 'IELTS', desc: 'Chinh phục 4 kỹ năng tiếng Anh học thuật tiêu chuẩn toàn cầu', courseId: 26 },
    ]
  }
];

const HomePage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [latestCourses, setLatestCourses] = useState<any[]>([]);
  const [topRegisteredCourses, setTopRegisteredCourses] = useState<any[]>([]);
  const [loadingLatest, setLoadingLatest] = useState(true);
  const [loadingTop, setLoadingTop] = useState(true);
  const [activePathTab, setActivePathTab] = useState('web');
  const [currentSlide, setCurrentSlide] = useState(0);
  const [coursesList, setCoursesList] = useState<any[]>([]);
  const [majorsList, setMajorsList] = useState<any[]>([]);
  const [searchResults, setSearchResults] = useState<any[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [recentlyViewed, setRecentlyViewed] = useState<any[]>([]);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (searchQuery.trim()) {
        performSearch(searchQuery.trim());
      } else {
        setSearchResults(null);
      }
    }, 300);
    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  const performSearch = async (query: string) => {
    try {
      setSearching(true);
      const response = await api.get('/courses', {
        params: { search: query }
      });
      setSearchResults(response.data || []);
    } catch (err) {
      console.error('Lỗi tìm kiếm:', err);
    } finally {
      setSearching(false);
    }
  };

  const slides = [
    {
      title: "Chinh Phục ReactJS & Frontend",
      subtitle: "Thư viện JavaScript phổ biến hàng đầu thế giới giúp xây dựng các giao diện Single Page Application (SPA) chuyên nghiệp.",
      badge: "KHÓA HỌC HOT",
      badgeColor: "#ef4444",
      link: "/courses/5",
      type: "course",
      defaultImage: "/reactjs_banner.png"
    },
    {
      title: "Lộ Trình Fullstack Web Developer",
      subtitle: "Từ con số 0 trở thành lập trình viên Web chuyên nghiệp với lộ trình tích hợp HTML, CSS, JavaScript, ReactJS và NodeJS.",
      badge: "LỘ TRÌNH ĐÀO TẠO",
      badgeColor: "#4f46e5",
      pathId: "web",
      type: "path",
      defaultImage: "/web_dev_banner.png"
    },
    {
      title: "Làm Chủ Machine Learning & AI",
      subtitle: "Trang bị các kiến thức phân tích dữ liệu chuyên sâu, thuật toán học máy thông minh và mạng nơ-ron thực tế.",
      badge: "KHÓA HỌC CHUYÊN SÂU",
      badgeColor: "#ec4899",
      link: "/courses/9",
      type: "course",
      defaultImage: "/machine_learning_banner.png"
    },
    {
      title: "Lộ Trình Trở Thành Data Scientist",
      subtitle: "Định hướng nghề nghiệp trọn gói, từ phân tích xử lý dữ liệu với Pandas đến phát triển trí tuệ nhân tạo nâng cao.",
      badge: "LỘ TRÌNH NGHỀ NGHIỆP",
      badgeColor: "#0ea5e9",
      pathId: "data",
      type: "path",
      defaultImage: "/data_science_banner.png"
    }
  ];

  const getSlideImage = (slide: any) => {
    if (slide.type === 'course') {
      const courseId = Number(slide.link.split('/').pop());
      const course = coursesList.find(c => c.course_id === courseId);
      if (course && course.image_url) {
        return course.image_url;
      }
    } else if (slide.type === 'path') {
      let majorName = '';
      if (slide.pathId === 'web') majorName = 'Công nghệ thông tin';
      else if (slide.pathId === 'data') majorName = 'Khoa học dữ liệu';
      
      const major = majorsList.find(m => m.name.toLowerCase() === majorName.toLowerCase() || m.major_id === (slide.pathId === 'web' ? 1 : 2));
      if (major && major.image_url) {
        return major.image_url;
      }
    }
    return slide.defaultImage;
  };

  // Gợi ý tìm nhanh
  const suggestions = ['Python', 'Marketing', 'ReactJS', 'MySQL'];

  useEffect(() => {
    fetchLatestCourses();
    fetchTopRegisteredCourses();
    fetchBannerData();

    const slideInterval = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(slideInterval);
  }, []);

  // Load lịch sử xem từ localStorage theo từng tài khoản học viên (chỉ hiển thị khi đã đăng nhập)
  useEffect(() => {
    if (user && user.user_id) {
      const key = `recentlyViewedCourses_${user.user_id}`;
      const stored = localStorage.getItem(key);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            setRecentlyViewed(parsed);
          } else {
            setRecentlyViewed([]);
          }
        } catch (e) {
          console.error('Lỗi tải lịch sử xem:', e);
          setRecentlyViewed([]);
        }
      } else {
        setRecentlyViewed([]);
      }
    } else {
      setRecentlyViewed([]);
    }
  }, [user]);

  const fetchBannerData = async () => {
    try {
      const [coursesRes, majorsRes] = await Promise.all([
        api.get('/courses'),
        api.get('/majors')
      ]);
      setCoursesList(coursesRes.data || []);
      setMajorsList(majorsRes.data || []);
    } catch (err) {
      console.error('Lỗi tải dữ liệu banner:', err);
    }
  };

  const fetchLatestCourses = async () => {
    try {
      setLoadingLatest(true);
      const response = await api.get('/courses', {
        params: { sort: 'latest', limit: 4 }
      });
      setLatestCourses(response.data || []);
    } catch (err) {
      console.error('Lỗi tải khóa học mới nhất:', err);
    } finally {
      setLoadingLatest(false);
    }
  };

  const fetchTopRegisteredCourses = async () => {
    try {
      setLoadingTop(true);
      const response = await api.get('/courses', {
        params: { sort: 'popular', limit: 8 }
      });
      setTopRegisteredCourses(response.data || []);
    } catch (err) {
      console.error('Lỗi tải top khóa học đăng ký:', err);
    } finally {
      setLoadingTop(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      performSearch(searchQuery.trim());
    }
  };

  const handleSuggestionClick = (keyword: string) => {
    setSearchQuery(keyword);
    performSearch(keyword);
  };

  const nextSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentSlide(prev => (prev + 1) % slides.length);
  };

  const prevSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentSlide(prev => (prev - 1 + slides.length) % slides.length);
  };

  const handlePathwayClick = (pathId: string) => {
    setActivePathTab(pathId);
    const element = document.getElementById('learning-pathways');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSlideClick = (slide: typeof slides[0]) => {
    if (slide.type === 'course' && slide.link) {
      navigate(slide.link);
    } else if (slide.type === 'path' && slide.pathId) {
      handlePathwayClick(slide.pathId);
    }
  };

  return (
    <div className="space-y-12">
      {/* Hero Slideshow Section */}
      <section className="relative overflow-hidden rounded-2xl h-[420px] bg-slate-950">
        <style>{`
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-12px); }
          }
        `}</style>
        
        {slides.map((slide, idx) => {
          const isActive = idx === currentSlide;
          return (
            <div 
              key={idx}
              className="absolute inset-0 w-full h-full flex items-center px-8 sm:px-16 cursor-pointer transition-all duration-750 ease-in-out"
              onClick={() => handleSlideClick(slide)}
              style={{
                opacity: isActive ? 1 : 0,
                transform: isActive ? 'scale(1)' : 'scale(0.98)',
                pointerEvents: isActive ? 'auto' : 'none',
                backgroundImage: `linear-gradient(to right, rgba(2, 6, 23, 0.95) 45%, rgba(2, 6, 23, 0.4) 100%), url(${getSlideImage(slide)})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                zIndex: isActive ? 2 : 1
              }}
            >
              <div className="max-w-2xl text-white z-10">
                <span 
                  className="inline-block px-3 py-1 rounded text-[10px] font-bold tracking-wider mb-4 text-white text-uppercase"
                  style={{ backgroundColor: slide.badgeColor }}
                >
                  {slide.badge}
                </span>
                
                <h1 className="text-3xl sm:text-4xl font-extrabold mb-4 leading-tight !text-white">
                  {slide.title}
                </h1>
                
                <p className="text-sm text-slate-300 mb-6 leading-relaxed max-w-xl">
                  {slide.subtitle}
                </p>
                
                <div>
                  <button 
                    className="bg-white hover:bg-slate-100 text-slate-900 font-bold px-6 py-2.5 rounded-none text-sm transition"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSlideClick(slide);
                    }}
                  >
                    {slide.type === 'course' ? 'Đăng Ký Học Ngay ➜' : 'Xem Lộ Trình Chi Tiết ➜'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        
        {/* Carousel indicators */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-20">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={(e) => {
                e.stopPropagation();
                setCurrentSlide(idx);
              }}
              style={{ borderRadius: '9999px' }}
              className={`h-2 transition-all duration-300 ${
                idx === currentSlide ? 'w-6 bg-white' : 'w-2 bg-white/40 hover:bg-white/60'
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
        
        {/* Navigation arrows */}
        <button 
          onClick={prevSlide}
          style={{ borderRadius: '50%' }}
          className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all z-20 backdrop-blur-md border border-white/10 shadow-lg"
          aria-label="Previous slide"
        >
          <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
            <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/>
          </svg>
        </button>
        <button 
          onClick={nextSlide}
          style={{ borderRadius: '50%' }}
          className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all z-20 backdrop-blur-md border border-white/10 shadow-lg"
          aria-label="Next slide"
        >
          <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
            <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>
          </svg>
        </button>
      </section>

      {/* Large Search Section */}
      <section className="py-8 px-6 bg-slate-50 border border-slate-200 rounded-2xl text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-xl font-bold text-slate-800 mb-4">Bạn muốn học gì hôm nay?</h2>
          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto mb-4">
            <input
              type="text"
              className="w-full sm:flex-grow px-4 py-2.5 border border-slate-300 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-accent bg-white text-sm"
              placeholder="Nhập từ khóa tìm kiếm khóa học..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button
              type="submit"
              className="bg-slate-900 hover:bg-slate-850 text-white font-bold px-6 py-2.5 rounded-xl transition text-sm"
            >
              Tìm kiếm
            </button>
          </form>
          
          <div className="flex items-center justify-center flex-wrap gap-2 text-xs">
            <span className="text-slate-500">Gợi ý tìm nhanh:</span>
            {suggestions.map((keyword) => (
              <button
                key={keyword}
                type="button"
                className="bg-white border border-slate-300 text-slate-600 px-3 py-1 rounded-full hover:bg-slate-50 hover:text-slate-800 transition"
                onClick={() => handleSuggestionClick(keyword)}
              >
                {keyword}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Kết quả tìm kiếm hiển thị ngay dưới thanh tìm kiếm */}
      {searchQuery.trim() && (
        <section className="py-6 px-6 bg-slate-100 border border-slate-200 rounded-2xl">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 mb-4">
            <h3 className="text-lg font-bold text-slate-800">
              🔍 Kết quả tìm kiếm cho "{searchQuery}"
            </h3>
            {searchResults && (
              <span className="self-start bg-accent text-white px-3 py-1 rounded-full text-xs font-semibold">
                Tìm thấy {searchResults.length} khóa học
              </span>
            )}
          </div>
          {searching ? (
            <div className="text-center py-6 text-slate-500">⏳ Đang tìm kiếm...</div>
          ) : searchResults && searchResults.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {searchResults.map((course) => (
                <div key={course.course_id}>
                  <CourseCard course={course} />
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-center text-sm">
              Không tìm thấy khóa học nào phù hợp với từ khóa của bạn.
            </div>
          )}
        </section>
      )}

      {/* 1. GỢI Ý CÁ NHÂN HÓA (Recommendation Section) */}
      <section className="py-2">
        <RecommendedCourses
          userId={user?.user_id ?? null}
          title={user ? 'Khóa học dành cho bạn' : 'Khóa học phổ biến'}
          limit={4}
        />
      </section>

      {/* 2. KHÓA HỌC MỚI NHẤT (Latest Courses Section) */}
      <section className="py-2">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="text-xl font-bold text-slate-800">Khóa học mới cập nhật</h3>
            <p className="text-slate-500 text-xs mt-1">Danh sách khóa học mới được cập nhật gần đây nhất</p>
          </div>
          <Link 
            to="/courses" 
            className="text-xs font-bold bg-slate-900 hover:bg-accent text-white px-4 py-2 rounded-lg transition"
          >
            Xem tất cả →
          </Link>
        </div>
        
        {loadingLatest ? (
          <div className="text-center py-6 text-slate-500">⏳ Đang tải khóa học mới nhất...</div>
        ) : latestCourses.length === 0 ? (
          <div className="p-4 rounded-lg bg-slate-50 text-slate-500 text-sm">Chưa có khóa học mới cập nhật.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {latestCourses.map((course) => (
              <div key={course.course_id}>
                <CourseCard course={course} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. TOP KHÓA HỌC PHỔ BIẾN (Được đăng ký nhiều nhất) */}
      <section className="py-2">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="text-xl font-bold text-slate-800">Được đăng ký nhiều nhất</h3>
            <p className="text-slate-500 text-xs mt-1">Các khóa học thu hút lượng học viên đăng ký nhiều nhất</p>
          </div>
          <Link 
            to="/courses" 
            className="text-xs font-bold bg-slate-900 hover:bg-accent text-white px-4 py-2 rounded-lg transition"
          >
            Xem tất cả →
          </Link>
        </div>

        {loadingTop ? (
          <div className="text-center py-6 text-slate-500">⏳ Đang tải top khóa học phổ biến...</div>
        ) : topRegisteredCourses.length === 0 ? (
          <div className="p-4 rounded-lg bg-slate-50 text-slate-500 text-sm">Chưa có dữ liệu khóa học phổ biến.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {topRegisteredCourses.map((course) => (
              <div key={course.course_id}>
                <CourseCard course={course} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Lịch sử xem khóa học gần đây */}
      {recentlyViewed.length > 0 && (
        <section className="py-2">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-xl font-bold text-slate-800">Lịch sử xem khóa học gần đây</h3>
              <p className="text-slate-500 text-xs mt-1">Các khóa học bạn đã xem chi tiết gần đây</p>
            </div>
            <button 
              className="text-xs font-bold text-red-500 hover:text-red-655 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition"
              onClick={() => {
                if (user && user.user_id) {
                  const key = `recentlyViewedCourses_${user.user_id}`;
                  localStorage.removeItem(key);
                  setRecentlyViewed([]);
                }
              }}
            >
              Xóa lịch sử
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recentlyViewed.map((course) => (
              <div key={course.course_id}>
                <CourseCard course={course} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. LỘ TRÌNH HỌC TẬP (Learning Pathways) */}
      <section id="learning-pathways" className="py-4">
        <h3 className="text-xl font-bold text-slate-800 text-center mb-2">Lộ Trình Học Tập Gợi Ý</h3>
        <p className="text-slate-500 text-sm text-center mb-6">Chọn ngành học phù hợp để xem các bước đi cụ thể và đăng ký các khóa học tương ứng</p>

        {/* Tab Selection */}
        <div className="flex flex-wrap justify-content-center gap-2 mb-6 justify-center">
          {PATHWAYS.map((path) => (
            <button
              key={path.id}
              className={`text-xs px-4 py-2 font-bold rounded-lg border transition-all ${
                activePathTab === path.id 
                  ? 'text-white border-transparent' 
                  : 'bg-white border-slate-300 text-slate-655 hover:bg-slate-50'
              }`}
              style={{
                backgroundColor: activePathTab === path.id ? path.color : undefined,
              }}
              onClick={() => setActivePathTab(path.id)}
            >
              {path.majorName}
            </button>
          ))}
        </div>

        {/* Selected Roadmap Details */}
        {(() => {
          const activePath = PATHWAYS.find((p) => p.id === activePathTab) || PATHWAYS[0];
          return (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm mx-auto w-full max-w-2xl">
              <div className="text-center mb-6">
                <h4 className="text-base font-bold mb-1" style={{ color: activePath.color }}>
                  {activePath.title}
                </h4>
                <p className="text-slate-500 text-xs">{activePath.description}</p>
              </div>

              {/* Steps Flow */}
              <div className="flex flex-col items-center gap-2">
                {activePath.steps.map((step, idx) => {
                  const isLast = idx === activePath.steps.length - 1;
                  const targetUrl = step.courseId ? `/courses/${step.courseId}` : `/courses?search=${step.search}`;
                  
                  return (
                    <React.Fragment key={idx}>
                      <Link 
                        to={targetUrl}
                        className="block bg-white p-4 rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-md transition duration-200 w-full" 
                        style={{ 
                          borderLeftWidth: '5px',
                          borderLeftColor: activePath.color
                        }}
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <span 
                              className="inline-block px-2.5 py-0.5 rounded text-[10px] font-bold text-white mb-2" 
                              style={{ backgroundColor: activePath.color }}
                            >
                              BƯỚC {idx + 1}
                            </span>
                            <h5 className="text-sm font-bold text-slate-800 mb-1">{step.name}</h5>
                            <p className="text-slate-500 text-xs">{step.desc}</p>
                          </div>
                          <div className="flex items-center gap-1 text-xs font-bold" style={{ color: activePath.color }}>
                            <span>Vào học</span>
                            <span>➜</span>
                          </div>
                        </div>
                      </Link>
                      {!isLast && (
                        <div className="my-1 text-lg font-bold" style={{ color: activePath.color }}>
                          ↓
                        </div>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </section>

      {/* 5. ĐÁNH GIÁ NGƯỜI HỌC (Testimonials) */}
      <section className="py-4">
        <h3 className="text-xl font-bold text-slate-800 text-center mb-2">Đánh Giá Từ Học Viên</h3>
        <p className="text-slate-500 text-sm text-center mb-8">Học viên nói gì sau khi học tập trên nền tảng của chúng tôi</p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col h-full">
            <div className="text-xs text-amber-500 font-bold mb-2">★ Đánh giá: 5/5</div>
            <p className="text-slate-600 text-xs italic leading-relaxed mb-4">
              "Tôi đã tìm được lộ trình và những khóa học phù hợp nhất với hướng đi của mình nhờ hệ thống gợi ý vô cùng thông minh."
            </p>
            <div className="mt-auto pt-3 border-t border-slate-100">
              <div className="font-bold text-slate-800 text-sm">Nguyễn Văn A</div>
              <small className="text-slate-400 text-xs">Học viên CNTT</small>
            </div>
          </div>
          
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col h-full">
            <div className="text-xs text-amber-500 font-bold mb-2">★ Đánh giá: 5/5</div>
            <p className="text-slate-600 text-xs italic leading-relaxed mb-4">
              "Giao diện website đơn giản, hiện đại và tinh tế. Tôi đặc biệt thích phần hiển thị lý do gợi ý, rất rõ ràng và dễ thuyết phục học viên."
            </p>
            <div className="mt-auto pt-3 border-t border-slate-100">
              <div className="font-bold text-slate-800 text-sm">Trần Thị B</div>
              <small className="text-slate-400 text-xs">UI/UX Designer</small>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col h-full">
            <div className="text-xs text-amber-500 font-bold mb-2">★ Đánh giá: 5/5</div>
            <p className="text-slate-600 text-xs italic leading-relaxed mb-4">
              "Các khóa học được cập nhật liên tục và chất lượng nội dung tuyệt vời. Lộ trình học Web Dev chi tiết, rất đáng để theo đuổi."
            </p>
            <div className="mt-auto pt-3 border-t border-slate-100">
              <div className="font-bold text-slate-800 text-sm">Lê Văn C</div>
              <small className="text-slate-400 text-xs">Backend Developer</small>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-4">
        <h3 className="text-xl font-bold text-slate-800 text-center mb-2">Tại Sao Chọn Chúng Tôi?</h3>
        <p className="text-slate-500 text-sm text-center mb-8">Mang lại dịch vụ và trải nghiệm học tập tốt nhất cho tương lai của bạn</p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h4 className="text-base font-bold text-slate-800 mb-2">Khóa Học Chất Lượng</h4>
            <p className="text-slate-500 text-xs leading-relaxed">
              Được thiết kế bởi các chuyên gia giàu kinh nghiệm, đảm bảo nội dung hữu ích và có tính ứng dụng cao.
            </p>
          </div>
          
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h4 className="text-base font-bold text-slate-800 mb-2">Học Theo Lịch Riêng</h4>
            <p className="text-slate-500 text-xs leading-relaxed">
              Học tập mà không bị ràng buộc thời gian. Bạn có thể học vào bất cứ lúc nào, bất cứ nơi đâu.
            </p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h4 className="text-base font-bold text-slate-800 mb-2">Gợi Ý Dành Cho Bạn</h4>
            <p className="text-slate-500 text-xs leading-relaxed">
              Hệ thống thông minh gợi ý các khóa học phù hợp nhất với kỹ năng và sở thích học tập thực tế của bạn.
            </p>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-4">
        <h3 className="text-xl font-bold text-slate-800 text-center mb-2">Các Ngành Học Nổi Bật</h3>
        <p className="text-slate-500 text-sm text-center mb-8">Đa dạng lựa chọn với nhiều lĩnh vực đào tạo cốt lõi hiện nay</p>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <Link to="/courses?major_id=1" className="block bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-accent transition duration-200">
            <h4 className="text-base font-bold text-slate-800 mb-2">Công Nghệ Thông Tin</h4>
            <p className="text-slate-550 text-xs">Lập trình • Web Development • Database • DevOps</p>
          </Link>
          
          <Link to="/courses?major_id=2" className="block bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-accent transition duration-200">
            <h4 className="text-base font-bold text-slate-800 mb-2">Khoa Học Dữ Liệu</h4>
            <p className="text-slate-550 text-xs">Data Analysis • Machine Learning • AI</p>
          </Link>

          <Link to="/courses?major_id=3" className="block bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-accent transition duration-200">
            <h4 className="text-base font-bold text-slate-800 mb-2">Thiết Kế Đồ Họa</h4>
            <p className="text-slate-550 text-xs">UI/UX Design • Photoshop • Illustrator</p>
          </Link>

          <Link to="/courses?major_id=4" className="block bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-accent transition duration-200">
            <h4 className="text-base font-bold text-slate-800 mb-2">Kinh Doanh</h4>
            <p className="text-slate-550 text-xs">Marketing • Leadership • Sales</p>
          </Link>

          <Link to="/courses?major_id=5" className="block bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-accent transition duration-200">
            <h4 className="text-base font-bold text-slate-800 mb-2">Ngoại Ngữ</h4>
            <p className="text-slate-550 text-xs">Tiếng Anh • Tiếng Nhật • Tiếng Hàn</p>
          </Link>

          <Link to="/courses?major_id=6" className="block bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-accent transition duration-200">
            <h4 className="text-base font-bold text-slate-800 mb-2">Phát Triển Ứng Dụng</h4>
            <p className="text-slate-550 text-xs">Flutter • React Native • iOS • Android</p>
          </Link>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-8 bg-slate-950 text-white rounded-2xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
          <div className="p-4 border-b border-slate-800 md:border-b-0 md:border-r border-slate-800">
            <h4 className="text-2xl font-extrabold mb-1 text-white">32+</h4>
            <p className="text-slate-400 text-xs">Khóa Học Chất Lượng</p>
          </div>
          <div className="p-4 border-b border-slate-800 md:border-b-0 md:border-r border-slate-800">
            <h4 className="text-2xl font-extrabold mb-1 text-white">6</h4>
            <p className="text-slate-400 text-xs">Lĩnh Vực Chính</p>
          </div>
          <div className="p-4">
            <h4 className="text-2xl font-extrabold mb-1 text-white">1000+</h4>
            <p className="text-slate-400 text-xs">Học Viên Hài Lòng</p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 bg-accent text-white rounded-2xl text-center px-6">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold mb-4 leading-tight text-white">Bắt Đầu Hành Trình Học Tập Ngay Hôm Nay!</h2>
          <p className="text-sm text-slate-100 mb-6 max-w-lg mx-auto leading-relaxed">
            Hàng ngàn người đã thay đổi sự nghiệp của họ thông qua các khóa học của chúng tôi.
          </p>
          {user ? (
            <Link to="/courses" className="inline-block bg-white hover:bg-slate-50 text-accent font-bold px-6 py-2.5 rounded-xl text-sm transition">
               Khám Phá Khóa Học Ngay
            </Link>
          ) : (
            <div className="flex justify-center gap-3">
              <Link to="/register" className="bg-white hover:bg-slate-50 text-accent font-bold px-6 py-2.5 rounded-xl text-sm transition">
                 Đăng Ký Miễn Phí
              </Link>
              <Link to="/login" className="border border-white hover:bg-white/10 text-white font-bold px-6 py-2.5 rounded-xl text-sm transition">
                 Đăng Nhập
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Footer Info */}
      <footer className="py-8 border-t border-slate-200 text-xs">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
          <div>
            <h5 className="font-bold text-slate-800 mb-3 text-sm">Liên Hệ</h5>
            <p className="text-slate-500 mb-1.5">
              Email: <a href="mailto:onlinecourse@learningplatform.com" className="text-accent hover:text-accent-hover font-semibold">onlinecourse@learningplatform.com</a>
            </p>
            <p className="text-slate-500">
              Hotline: <a href="tel:19001234" className="text-accent hover:text-accent-hover font-semibold">1900-1234</a>
            </p>
          </div>
          <div>
            <h5 className="font-bold text-slate-800 mb-3 text-sm">Địa Chỉ</h5>
            <p className="text-slate-500">Hà Nội, Việt Nam</p>
          </div>
        </div>
        <hr className="border-slate-200 mb-4" />
        <div className="text-center text-slate-450">
          <p>&copy; 2026 Nền Tảng Học Tập Trực Tuyến. online course.</p>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
