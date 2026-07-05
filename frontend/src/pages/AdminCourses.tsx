import React, { useEffect, useState } from 'react';
import AdminLayout from '../components/AdminLayout';
import api from '../services/api';

interface Course {
  course_id: number;
  title: string;
  major_id: number;
  major_name: string;
  description: string;
  difficulty: string;
  price: number;
  duration: string;
  image_url: string;
  is_visible: number;
}

interface Major {
  major_id: number;
  name: string;
}

const AdminCourses: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [majors, setMajors] = useState<Major[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterMajor, setFilterMajor] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    major_id: '',
    description: '',
    difficulty: 'cơ bản',
    price: 0,
    duration: '',
    image_url: '',
    is_visible: 1
  });
  const [uploading, setUploading] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Vui lòng chọn tệp hình ảnh');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        setUploading(true);
        const base64Data = reader.result as string;
        const response = await api.post('/admin/upload', {
          base64Data,
          fileName: file.name
        });
        setFormData(prev => ({ ...prev, image_url: response.data.fileUrl }));
      } catch (error) {
        console.error('Lỗi tải ảnh:', error);
        alert('Lỗi tải ảnh lên server');
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    loadMajors();
    loadCourses();
  }, []);

  const loadMajors = async () => {
    try {
      const response = await api.get('/admin/majors');
      setMajors(response.data);
    } catch (error) {
      console.error('Lỗi tải ngành học');
    }
  };

  const loadCourses = async (majorId?: string) => {
    try {
      setLoading(true);
      const response = await api.get('/admin/courses', {
        params: {
          search: search || undefined,
          major_id: majorId !== undefined ? (majorId || undefined) : (filterMajor || undefined)
        }
      });
      setCourses(response.data);
    } catch (error) {
      alert('Lỗi tải danh sách khóa học');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.major_id) {
      alert('Vui lòng điền đủ thông tin bắt buộc');
      return;
    }

    try {
      if (editingId) {
        await api.put(`/admin/courses/${editingId}`, formData);
        alert('Cập nhật thành công');
      } else {
        await api.post('/admin/courses', formData);
        alert('Thêm mới thành công');
      }
      setShowForm(false);
      setFormData({
        title: '',
        major_id: '',
        description: '',
        difficulty: 'cơ bản',
        price: 0,
        duration: '',
        image_url: '',
        is_visible: 1
      });
      setEditingId(null);
      loadCourses();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Lỗi xử lý');
    }
  };

  const handleEdit = (course: Course) => {
    setFormData({
      title: course.title,
      major_id: String(course.major_id),
      description: course.description,
      difficulty: course.difficulty,
      price: course.price,
      duration: course.duration || '',
      image_url: course.image_url || '',
      is_visible: course.is_visible
    });
    setEditingId(course.course_id);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Bạn chắc chắn muốn xóa?')) return;
    try {
      await api.delete(`/admin/courses/${id}`);
      alert('Xóa thành công');
      loadCourses();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Lỗi xóa');
    }
  };

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h2 className="text-2xl font-extrabold text-slate-800">Quản lý khóa học</h2>
        <button
          className="inline-flex items-center px-4 py-2.5 bg-accent hover:bg-accent-hover text-white text-sm font-semibold rounded-xl transition shadow-md shadow-accent/15 cursor-pointer"
          onClick={() => { setShowForm(true); setEditingId(null); setFormData({ title: '', major_id: '', description: '', difficulty: 'cơ bản', price: 0, duration: '', image_url: '', is_visible: 1 }); }}
        >
          Thêm khóa mới
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <input
            type="text"
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent bg-white transition duration-200"
            placeholder="Tìm kiếm khóa học..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyUp={() => loadCourses()}
          />
        </div>
        <div>
          <select
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent bg-white transition duration-200"
            value={filterMajor}
            onChange={(e) => { 
              const val = e.target.value;
              setFilterMajor(val); 
              loadCourses(val);
            }}
          >
            <option value="">Tất cả ngành học</option>
            {majors.map((major) => (
              <option key={major.major_id} value={major.major_id}>
                {major.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px] flex items-center justify-center z-50 p-4"
          onClick={() => { setShowForm(false); setEditingId(null); }}
        >
          <div
            className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl p-6 shadow-2xl flex flex-col gap-4 animate-[fadeIn_0.2s_ease-out] max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <style>{`
              @keyframes fadeIn {
                from { opacity: 0; transform: scale(0.97); }
                to { opacity: 1; transform: scale(1); }
              }
            `}</style>

            <div className="flex justify-between items-center pb-3 border-b border-slate-200">
              <h4 className="text-base font-bold text-slate-800">
                {editingId ? 'Chỉnh sửa khóa học' : 'Thêm khóa học mới'}
              </h4>
              <button
                type="button"
                className="text-slate-400 hover:text-slate-600 text-xl font-bold cursor-pointer transition"
                onClick={() => { setShowForm(false); setEditingId(null); }}
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">Tên khóa học</label>
                    <input
                      type="text"
                      className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-accent bg-white"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="VD: Python Cơ Bản"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">Ngành học</label>
                    <select
                      className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-accent bg-white"
                      value={formData.major_id}
                      onChange={(e) => setFormData({ ...formData, major_id: e.target.value })}
                      required
                    >
                      <option value="">Chọn ngành học</option>
                      {majors.map((major) => (
                        <option key={major.major_id} value={major.major_id}>
                          {major.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">Mô tả</label>
                  <textarea
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-accent bg-white"
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Mô tả chi tiết khóa học"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">Độ khó</label>
                    <select
                      className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-accent bg-white"
                      value={formData.difficulty}
                      onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                    >
                      <option value="cơ bản">Cơ bản</option>
                      <option value="trung cấp">Trung cấp</option>
                      <option value="nâng cao">Nâng cao</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">Giá (VND)</label>
                    <input
                      type="number"
                      className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-accent bg-white"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700">Thời lượng</label>
                    <input
                      type="text"
                      className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-accent bg-white"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                      placeholder="VD: 12 giờ"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">Ảnh khóa học / Banner (URL hoặc tải lên)</label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-accent bg-white mb-2"
                    value={formData.image_url}
                    onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                    placeholder="https://example.com/image.jpg"
                  />
                  <input
                    type="file"
                    className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 transition"
                    accept="image/*"
                    onChange={handleFileUpload}
                    disabled={uploading}
                  />
                  {uploading && <div className="text-xs text-blue-600 font-medium mt-1">Đang tải ảnh lên...</div>}

                  {formData.image_url && (
                    <div className="mt-3 relative w-full max-w-[200px] border border-slate-200 rounded-none overflow-hidden">
                      <img
                        src={formData.image_url}
                        alt="Preview"
                        className="w-full h-auto object-cover max-h-[120px]"
                      />
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, image_url: '' }))}
                        className="absolute top-1 right-1 bg-red-600 hover:bg-red-700 text-white text-[10px] font-bold px-2 py-1 rounded-none shadow-md cursor-pointer transition border border-red-600"
                      >
                        Loại bỏ
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="w-4 h-4 rounded text-accent focus:ring-accent border-slate-350 bg-white"
                    checked={formData.is_visible === 1}
                    onChange={(e) => setFormData({ ...formData, is_visible: e.target.checked ? 1 : 0 })}
                    id="isVisible"
                  />
                  <label className="text-xs font-bold text-slate-700 select-none cursor-pointer" htmlFor="isVisible">
                    Hiển thị khóa học
                  </label>
                </div>

                <div className="flex gap-3 justify-end pt-3 border-t border-slate-200">
                  <button
                    type="button"
                    className="px-4 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-xl transition cursor-pointer"
                    onClick={() => { setShowForm(false); setEditingId(null); }}
                  >
                    Đóng
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition cursor-pointer"
                  >
                    Lưu
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="text-center p-12 text-slate-500 font-medium">Đang tải...</div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider">Khóa học</th>
                  <th className="px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider">Ngành</th>
                  <th className="px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider">Độ khó</th>
                  <th className="px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider">Giá</th>
                  <th className="px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider">Hiển thị</th>
                  <th className="px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150">
                {courses.length > 0 ? (
                  courses.map((course) => (
                    <tr key={course.course_id} className="hover:bg-slate-50/50 transition">
                      <td className="px-6 py-4">
                        <strong className="text-slate-800 font-semibold">{course.title}</strong>
                      </td>
                      <td className="px-6 py-4 text-slate-500">{course.major_name}</td>
                      <td className="px-6 py-4">
                        <span className="capitalize px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                          {course.difficulty}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-800 font-medium">
                        {Number(course.price || 0).toLocaleString('vi-VN')} VND
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${course.is_visible ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'}`}>
                          {course.is_visible ? 'Hiển thị' : 'Ẩn'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <button
                          className="inline-flex px-2.5 py-1 text-xs font-bold bg-accent/10 hover:bg-accent text-accent hover:text-white rounded-lg transition cursor-pointer"
                          onClick={() => handleEdit(course)}
                        >
                          Sửa
                        </button>
                        <button
                          className="inline-flex px-2.5 py-1 text-xs font-bold bg-red-50 hover:bg-red-600 text-red-650 hover:text-white rounded-lg transition cursor-pointer"
                          onClick={() => handleDelete(course.course_id)}
                        >
                          Xóa
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center text-slate-400 p-8 italic">Chưa có khóa học nào</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminCourses;
