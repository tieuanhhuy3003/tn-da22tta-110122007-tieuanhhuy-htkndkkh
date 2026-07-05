const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function register(req, res) {
  try {
    const { full_name, email, password } = req.body;
    if (!full_name || !email || !password) {
      return res.status(400).json({ message: 'Missing fields' });
    }

    const existing = await User.findByEmail(email);
    if (existing) {
      return res.status(409).json({ message: 'Email already exists' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const user_id = await User.createUser({ full_name, email, password_hash });

    return res.status(201).json({ user_id, message: 'Registered successfully' });
  } catch (err) {
    // In chi tiết lỗi ra màn hình Terminal Node.js để dễ debug
    console.error("❌ LỖI ĐĂNG KÝ (REGISTER ERROR):", err);
    return res.status(500).json({ message: 'Server error' });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Nếu mật khẩu trong DB không phải dạng hash, bcrypt sẽ throw error và lọt xuống catch
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { user_id: user.user_id, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRY || '7d' }
    );

    return res.json({
      token,
      user: {
        user_id: user.user_id,
        full_name: user.full_name,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    console.error("❌ LỖI ĐĂNG NHẬP (LOGIN ERROR):", err);
    return res.status(500).json({ message: 'Server error' });
  }
}

async function getProfile(req, res) {
  try {
    const user_id = req.user.user_id;
    const user = await User.findById(user_id);
    if (!user) {
      return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    }

    return res.json({
      user: {
        user_id: user.user_id,
        full_name: user.full_name,
        email: user.email,
        phone_number: user.phone_number,
        avatar_url: user.avatar_url,
        role: user.role,
        status: user.status
      }
    });
  } catch (err) {
    console.error("❌ LỖI LẤY THÔNG TIN HỒ SƠ:", err);
    return res.status(500).json({ message: 'Lỗi server' });
  }
}

async function updateProfile(req, res) {
  try {
    const user_id = req.user.user_id;
    const { full_name, email, phone_number, avatar_url, password, currentPassword } = req.body;

    if (!full_name || !email) {
      return res.status(400).json({ message: 'Họ tên và email không được để trống' });
    }

    const existing = await User.findByEmail(email);
    if (existing && existing.user_id !== user_id) {
      return res.status(409).json({ message: 'Email đã tồn tại ở tài khoản khác' });
    }

    const currentUserDb = await User.findById(user_id);
    if (!currentUserDb) {
      return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    }

    let password_hash = null;
    if (password && password.trim() !== '') {
      if (!currentPassword || currentPassword.trim() === '') {
        return res.status(400).json({ message: 'Vui lòng nhập mật khẩu hiện tại để đổi mật khẩu' });
      }

      const match = await bcrypt.compare(currentPassword, currentUserDb.password_hash);
      if (!match) {
        return res.status(400).json({ message: 'Mật khẩu hiện tại không chính xác' });
      }

      if (password === currentPassword) {
        return res.status(400).json({ message: 'Mật khẩu mới phải khác mật khẩu hiện tại' });
      }

      password_hash = await bcrypt.hash(password, 10);
    }

    await User.updateProfile(user_id, {
      full_name,
      email,
      phone_number: phone_number || null,
      avatar_url: avatar_url || null,
      password_hash
    });

    const updatedUser = await User.findById(user_id);

    return res.json({
      message: 'Cập nhật hồ sơ thành công',
      user: {
        user_id: updatedUser.user_id,
        full_name: updatedUser.full_name,
        email: updatedUser.email,
        phone_number: updatedUser.phone_number,
        avatar_url: updatedUser.avatar_url,
        role: updatedUser.role,
        status: updatedUser.status
      }
    });
  } catch (err) {
    console.error("❌ LỖI CẬP NHẬT HỒ SƠ:", err);
    return res.status(500).json({ message: 'Lỗi server' });
  }
}

async function uploadAvatar(req, res) {
  try {
    const { base64Data, fileName } = req.body;
    if (!base64Data || !fileName) {
      return res.status(400).json({ message: 'Thiếu dữ liệu tệp hoặc tên tệp' });
    }

    const matches = base64Data.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      return res.status(400).json({ message: 'Định dạng base64 không hợp lệ' });
    }

    const mimeType = matches[1];
    const rawData = matches[2];

    if (!mimeType.startsWith('image/')) {
      return res.status(400).json({ message: 'Tệp tải lên phải là hình ảnh' });
    }

    let ext = path.extname(fileName);
    if (!ext) {
      ext = '.' + mimeType.split('/')[1];
    }

    const cleanName = path.basename(fileName, ext).replace(/[^a-zA-Z0-9]/g, '_');
    const newFileName = `${Date.now()}_${cleanName}${ext}`;
    const uploadDir = path.join(__dirname, '..', '..', 'uploads');

    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filePath = path.join(uploadDir, newFileName);
    const buffer = Buffer.from(rawData, 'base64');
    fs.writeFileSync(filePath, buffer);

    const host = req.get('host');
    const protocol = req.protocol;
    const fileUrl = `${protocol}://${host}/uploads/${newFileName}`;

    return res.json({ fileUrl });
  } catch (err) {
    console.error('Lỗi tải ảnh đại diện:', err);
    return res.status(500).json({ message: 'Lỗi server khi tải ảnh đại diện' });
  }
}

module.exports = { register, login, getProfile, updateProfile, uploadAvatar };