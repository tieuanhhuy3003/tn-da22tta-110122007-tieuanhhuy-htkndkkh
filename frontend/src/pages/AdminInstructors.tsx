import React, { useEffect, useState } from 'react';
import AdminLayout from '../components/AdminLayout';
import api from '../services/api';

interface Instructor {
  id: number;
  name: string;
  title: string;
  specialty: string;
  email: string;
  phone: string;
  bio: string;
}

const AdminInstructors: React.FC = () => {
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');

  useEffect(() => {
    loadInstructors();
  }, []);

  const loadInstructors = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/instructors');
      setInstructors(response.data);
    } catch (error) {
      alert('Lỗi tải danh sách giảng viên');
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setName('');
    setTitle('');
    setSpecialty('');
    setEmail('');
    setPhone('');
    setBio('');
    setShowModal(true);
  };

  const openEditModal = (inst: Instructor) => {
    setEditingId(inst.id);
    setName(inst.name);
    setTitle(inst.title);
    setSpecialty(inst.specialty || '');
    setEmail(inst.email || '');
    setPhone(inst.phone || '');
    setBio(inst.bio || '');
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !title.trim()) {
      alert('Vui lòng điền Tên và Học hàm/Học vị!');
      return;
    }

    const payload = { name, title, specialty, email, phone, bio };

    try {
      if (editingId) {
        await api.put(`/admin/instructors/${editingId}`, payload);
        alert('Cập nhật giảng viên thành công');
      } else {
        await api.post('/admin/instructors', payload);
        alert('Thêm giảng viên thành công');
      }
      setShowModal(false);
      loadInstructors();
    } catch (error) {
      alert('Lỗi lưu thông tin giảng viên');
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa giảng viên ${name}?`)) return;
    try {
      await api.delete(`/admin/instructors/${id}`);
      alert('Xóa giảng viên thành công');
      loadInstructors();
    } catch (error) {
      alert('Lỗi xóa giảng viên');
    }
  };

  const filteredInstructors = instructors.filter(inst => 
    inst.name.toLowerCase().includes(search.toLowerCase()) ||
    inst.specialty.toLowerCase().includes(search.toLowerCase()) ||
    inst.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800">Quản lý giảng viên</h2>
          <p className="text-slate-500 text-xs mt-1">Xem, thêm, sửa, xóa thông tin đội ngũ giảng viên và chuyên gia.</p>
        </div>
        <button
          onClick={openAddModal}
          className="bg-accent hover:bg-accent-hover text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-accent/20 cursor-pointer transition shrink-0"
        >
          + Thêm giảng viên
        </button>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <input
          type="text"
          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent bg-white transition duration-200"
          placeholder="Tìm kiếm giảng viên theo tên, học hàm học vị hoặc chuyên môn..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Grid of Instructors */}
      {loading ? (
        <div className="text-center p-12 text-slate-500 font-medium">Đang tải...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredInstructors.length > 0 ? (
            filteredInstructors.map((inst) => (
              <div key={inst.id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition duration-200 relative group">
                <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-6">
                  {/* Avatar icon */}
                  <div className="w-16 h-16 bg-slate-100 border border-slate-300 rounded-full flex items-center justify-center text-2xl shrink-0 shadow-inner">
                    👨‍🏫
                  </div>
                  
                  {/* Details */}
                  <div className="space-y-2 text-center sm:text-left flex-1">
                    <h4 className="text-base font-extrabold text-slate-800">{inst.name}</h4>
                    <p className="text-xs font-semibold text-accent">{inst.title}</p>
                    
                    <div className="text-xs space-y-1 text-slate-655">
                      <p><strong>Chuyên môn:</strong> {inst.specialty}</p>
                      <p><strong>Email:</strong> <span className="text-slate-500">{inst.email}</span></p>
                      <p><strong>Điện thoại:</strong> <span className="text-slate-500">{inst.phone}</span></p>
                    </div>
                    
                    <p className="text-xs text-slate-400 leading-relaxed pt-2 border-t border-slate-100">
                      {inst.bio}
                    </p>
                  </div>
                </div>

                {/* Edit & Delete Action Row */}
                <div className="flex items-center justify-end space-x-3 mt-6 pt-4 border-t border-slate-150">
                  <button
                    onClick={() => openEditModal(inst)}
                    className="text-xs font-bold text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg cursor-pointer transition"
                  >
                    Sửa
                  </button>
                  <button
                    onClick={() => handleDelete(inst.id, inst.name)}
                    className="text-xs font-bold text-rose-500 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-lg cursor-pointer transition"
                  >
                    Xóa
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="md:col-span-2 text-center py-12 text-slate-500 font-medium bg-white border border-slate-200 rounded-2xl">
              Không tìm thấy giảng viên phù hợp.
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl border border-slate-100">
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <h3 className="font-extrabold text-slate-800 text-base">
                {editingId ? 'Cập nhật giảng viên' : 'Thêm giảng viên mới'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Họ tên *</label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent"
                    placeholder="Ví dụ: TS. Lê Mạnh Hùng"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Học hàm / Học vị *</label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent"
                    placeholder="Ví dụ: Tiến sĩ Khoa học Máy tính"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Chuyên môn giảng dạy</label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent"
                  placeholder="Ví dụ: Python, Web Development, v.v."
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Email liên hệ</label>
                  <input
                    type="email"
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent"
                    placeholder="inst@onlinelearning.edu.vn"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Số điện thoại</label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent"
                    placeholder="09xx.xxx.xxx"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Tiểu sử & Kinh nghiệm</label>
                <textarea
                  rows={4}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent resize-none"
                  placeholder="Giới thiệu về giảng viên..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-accent hover:bg-accent-hover text-white rounded-xl text-sm font-bold shadow-md shadow-accent/15 transition cursor-pointer"
                >
                  {editingId ? 'Cập nhật' : 'Thêm mới'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminInstructors;
