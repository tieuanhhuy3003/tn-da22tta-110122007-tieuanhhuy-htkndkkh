import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import RecommendedCourses from '../components/RecommendedCourses';
import Footer from '../components/Footer';
import CourseCard from '../components/CourseCard';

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

const MyLearningPage: React.FC = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [favorites, setFavorites] = useState<any[]>([]);
  const [selectedPathId, setSelectedPathId] = useState<string | null>(null);

  const getPathwayIdByMajor = (majorName: string): string | null => {
    if (!majorName) return null;
    const name = majorName.toLowerCase();
    if (name.includes('thông tin') || name.includes('lập trình') || name.includes('web')) return 'web';
    if (name.includes('dữ liệu') || name.includes('data')) return 'data';
    if (name.includes('đồ họa') || name.includes('design')) return 'design';
    if (name.includes('kinh doanh') || name.includes('business') || name.includes('marketing')) return 'business';
    if (name.includes('di động') || name.includes('mobile') || name.includes('ứng dụng')) return 'mobile';
    if (name.includes('ngoại ngữ') || name.includes('tiếng') || name.includes('language')) return 'language';
    return null;
  };

  const activePathwayIds = Array.from(
    new Set(
      items
        .map((item) => getPathwayIdByMajor(item.major_name))
        .filter((id): id is string => id !== null)
    )
  );

  useEffect(() => {
    if (activePathwayIds.length > 0) {
      if (!selectedPathId || !activePathwayIds.includes(selectedPathId)) {
        setSelectedPathId(activePathwayIds[0]);
      }
    } else {
      setSelectedPathId(null);
    }
  }, [items]);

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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {items.map((e) => (
              <div 
                key={e.enrollment_id} 
                className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-lg hover:-translate-y-1.5 transition-all duration-300 flex flex-col h-full overflow-hidden"
              >
                {e.image_url && (
                  <img
                    src={e.image_url}
                    className="w-full h-44 object-cover"
                    alt={e.title}
                  />
                )}
                <div className="p-4 flex flex-col flex-grow justify-between space-y-4">
                  <div className="space-y-2">
                    <Link
                      to={`/courses/${e.course_id}`}
                      className="block text-sm font-bold text-slate-800 line-clamp-2 leading-snug hover:text-accent transition duration-150 min-h-[40px]"
                      title={e.title}
                    >
                      {e.title}
                    </Link>
                    <p className="text-slate-500 text-xs">
                      {e.major_name} • Cấp độ: <span className="capitalize">{e.difficulty}</span>
                    </p>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      {(() => {
                        let label = 'Đã đăng ký';
                        let classes = 'bg-emerald-100 text-emerald-800';
                        const normalizedStatus = e.status ? e.status.replace(/_/g, ' ') : '';
                        if (normalizedStatus === 'chờ xác nhận') {
                          label = 'Chờ xác nhận';
                          classes = 'bg-amber-100 text-amber-800';
                        } else if (normalizedStatus === 'từ chối') {
                          label = 'Từ chối';
                          classes = 'bg-rose-100 text-rose-800';
                        }
                        return (
                          <span className={`inline-flex items-center px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-none ${classes}`}>
                            {label}
                          </span>
                        );
                      })()}
                      
                      {e.completion_date && (
                        <span className="text-[10px] text-emerald-600 font-bold">
                          ✓ {new Date(e.completion_date).toLocaleDateString('vi-VN')}
                        </span>
                      )}
                    </div>

                    <Link
                      to={`/courses/${e.course_id}`}
                      className="block w-full text-center bg-slate-900 hover:bg-accent text-white text-xs font-bold py-2 rounded-none transition-colors duration-200"
                    >
                      Xem chi tiết & Đánh giá →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Lộ trình học tập của bạn */}
        <hr className="border-slate-200 my-10" />
        
        <div className="mb-10">
          <div className="mb-6">
            <h3 className="text-xl font-bold text-slate-800 mb-1">
              {activePathwayIds.length > 0 ? 'Lộ trình học tập của bạn' : 'Lộ trình học tập gợi ý'}
            </h3>
            <p className="text-slate-500 text-xs">
              {activePathwayIds.length > 0 
                ? 'Theo dõi tiến trình các môn học trong lộ trình học tập của bạn' 
                : 'Khám phá và đăng ký khóa học để bắt đầu lộ trình học tập cá nhân hóa'}
            </p>
          </div>

          {(() => {
            const pathwaysToDisplay = activePathwayIds.length > 0 
              ? PATHWAYS.filter(p => activePathwayIds.includes(p.id)) 
              : PATHWAYS;
              
            const activePathId = selectedPathId || (pathwaysToDisplay.length > 0 ? pathwaysToDisplay[0].id : 'web');
            const activePath = PATHWAYS.find(p => p.id === activePathId) || PATHWAYS[0];

            return (
              <div className="space-y-6">
                {/* Tabs */}
                <div className="flex flex-wrap gap-2">
                  {pathwaysToDisplay.map((path) => (
                    <button
                      key={path.id}
                      className={`text-xs px-4 py-2 font-bold rounded-lg border transition-all ${
                        activePathId === path.id 
                          ? 'text-white border-transparent shadow-sm' 
                          : 'bg-white border-slate-350 text-slate-655 hover:bg-slate-50'
                      }`}
                      style={{
                        backgroundColor: activePathId === path.id ? path.color : undefined,
                      }}
                      onClick={() => setSelectedPathId(path.id)}
                    >
                      {path.icon} {path.majorName}
                    </button>
                  ))}
                </div>

                {/* Steps Details */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm w-full max-w-2xl">
                  <div className="text-center mb-6">
                    <h4 className="text-sm font-bold mb-1" style={{ color: activePath.color }}>
                      {activePath.title}
                    </h4>
                    <p className="text-slate-500 text-xs">{activePath.description}</p>
                  </div>

                  <div className="flex flex-col items-center gap-2">
                    {activePath.steps.map((step, idx) => {
                      const isLast = idx === activePath.steps.length - 1;
                      
                      const enrollmentForStep = items.find((e) => {
                        if (step.courseId) {
                          return e.course_id === step.courseId;
                        }
                        return e.title.toLowerCase().includes(step.name.toLowerCase());
                      });

                      const targetUrl = step.courseId ? `/courses/${step.courseId}` : `/courses?search=${step.search}`;
                      
                      return (
                        <React.Fragment key={idx}>
                          <div 
                            className="bg-white p-4 rounded-xl border border-slate-200 w-full flex justify-between items-center hover:border-slate-300 hover:shadow-xs transition duration-200" 
                            style={{ 
                              borderLeftWidth: '5px',
                              borderLeftColor: activePath.color
                            }}
                          >
                            <div>
                              <span 
                                className="inline-block px-2.5 py-0.5 rounded text-[9px] font-bold text-white mb-2" 
                                style={{ backgroundColor: activePath.color }}
                              >
                                BƯỚC {idx + 1}
                              </span>
                              <h5 className="text-xs font-bold text-slate-800 mb-1">{step.name}</h5>
                              <p className="text-slate-500 text-[10px] leading-relaxed">{step.desc}</p>
                            </div>
                            
                            <div className="flex items-center gap-3">
                              {enrollmentForStep ? (
                                (() => {
                                  let label = 'Đang học';
                                  let classes = 'bg-emerald-100 text-emerald-800';
                                  const normalizedStatus = enrollmentForStep.status ? enrollmentForStep.status.replace(/_/g, ' ') : '';
                                  if (normalizedStatus === 'chờ xác nhận') {
                                    label = 'Chờ duyệt';
                                    classes = 'bg-amber-100 text-amber-800';
                                  } else if (normalizedStatus === 'từ chối') {
                                    label = 'Từ chối';
                                    classes = 'bg-rose-100 text-rose-800';
                                  }
                                  return (
                                    <span className={`inline-flex items-center px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded-none ${classes}`}>
                                      {label}
                                    </span>
                                  );
                                })()
                              ) : (
                                <Link 
                                  to={targetUrl}
                                  className="text-xs font-bold transition duration-150 flex items-center gap-1"
                                  style={{ color: activePath.color }}
                                >
                                  <span>Đăng ký học</span>
                                  <span>➜</span>
                                </Link>
                              )}
                            </div>
                          </div>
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
              </div>
            );
          })()}
        </div>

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
