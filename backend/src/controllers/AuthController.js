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

module.exports = { register, login };