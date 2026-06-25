import React, { useEffect, useState } from 'react';
import AdminLayout from '../components/AdminLayout';
import api from '../services/api';

interface Rating {
  rating_id: number;
  rating: number;
  review: string;
  created_at: string;
  course_id: number;
  full_name: string;
  email: string;
  course_title: string;
}

const AdminRatings: React.FC = () => {
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterRating, setFilterRating] = useState('');

  useEffect(() => {
    loadRatings();
  }, []);

  const loadRatings = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/ratings', {
        params: {
          search: search || undefined,
          rating: filterRating || undefined
        }
      });
      setRatings(response.data);
    } catch (error) {
      console.error('Lỗi tải danh sách đánh giá:', error);
      alert('Không thể tải danh sách đánh giá');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRating = async (ratingId: number) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa đánh giá này không? Điều này sẽ cập nhật lại điểm trung bình của khóa học.')) {
      return;
    }

    try {
      await api.delete(`/admin/ratings/${ratingId}`);
      alert('Xóa đánh giá thành công');
      loadRatings();
    } catch (error) {
      console.error('Lỗi xóa đánh giá:', error);
      alert('Không thể xóa đánh giá');
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderStars = (score: number) => {
    return (
      <div className="flex items-center gap-0.5 text-amber-500 font-bold">
        {Array.from({ length: 5 }).map((_, i) => (
          <span key={i} className="text-sm">
            {i < score ? '★' : '☆'}
          </span>
        ))}
        <span className="text-slate-500 text-xs ml-1 font-semibold">({score})</span>
      </div>
    );
  };

  return (
    <AdminLayout>
      <div className="mb-6">
        <h2 className="text-2xl font-extrabold text-slate-800">Quản lý đánh giá & nhận xét</h2>
        <p className="text-slate-500 text-xs mt-1">Giám sát và xóa các đánh giá không phù hợp của học viên đối với các khóa học.</p>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="md:col-span-2">
          <input
            type="text"
            className="w-full px-4 py-2.5 border border-slate-200 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent bg-white transition duration-200"
            placeholder="Tìm theo tên học viên, email, khóa học hoặc nội dung..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyUp={() => loadRatings()}
          />
        </div>
        <div>
          <select
            className="w-full px-4 py-2.5 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent bg-white transition duration-200"
            value={filterRating}
            onChange={(e) => setFilterRating(e.target.value)}
            onChangeCapture={() => loadRatings()}
          >
            <option value="">Tất cả đánh giá</option>
            <option value="5">5 Sao ★★★★★</option>
            <option value="4">4 Sao ★★★★☆</option>
            <option value="3">3 Sao ★★★☆☆</option>
            <option value="2">2 Sao ★★☆☆☆</option>
            <option value="1">1 Sao ★☆☆☆☆</option>
          </select>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-center p-12 text-slate-500 font-medium">Đang tải đánh giá...</div>
      ) : (
        <div className="bg-white border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider">Học viên</th>
                  <th className="px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider">Khóa học</th>
                  <th className="px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider">Mức độ</th>
                  <th className="px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider">Bình luận</th>
                  <th className="px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider">Ngày đánh giá</th>
                  <th className="px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150">
                {ratings.length > 0 ? (
                  ratings.map((item) => (
                    <tr key={item.rating_id} className="hover:bg-slate-50/50 transition">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-800">{item.full_name}</div>
                        <div className="text-xs text-slate-400">{item.email}</div>
                      </td>
                      <td className="px-6 py-4 text-slate-800 font-medium">{item.course_title}</td>
                      <td className="px-6 py-4">{renderStars(item.rating)}</td>
                      <td className="px-6 py-4 text-slate-600 max-w-xs truncate" title={item.review}>
                        {item.review || <span className="text-slate-400 italic">Không có bình luận</span>}
                      </td>
                      <td className="px-6 py-4 text-slate-500 text-xs">{formatDate(item.created_at)}</td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleDeleteRating(item.rating_id)}
                          className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 font-semibold text-xs cursor-pointer transition"
                        >
                          Xóa
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center text-slate-400 p-8 italic">
                      Không tìm thấy đánh giá nào
                    </td>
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

export default AdminRatings;
