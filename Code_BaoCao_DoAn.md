async function getRecommendations(req, res) {
  const userId = parseInt(req.params.userId);
  const limit = parseInt(req.query.limit) || 10;

  const hasHistory = await checkUserHistory(userId);
  if (!hasHistory) {
    return getPopularCourses(req, res, limit, userId);
  }

  try {
    const pythonUrl = `${PYTHON_API_URL}/api/recommendations/${userId}?n=${limit}`;
    const response = await axios.get(pythonUrl, { timeout: 10000 });
    return res.json({ recommendations: response.data.courses, type: 'svd' });
  } catch (pythonErr) {
    console.error(`Python service offline: ${pythonErr.message}`);
    return getPopularCourses(req, res, limit, userId); 
  }
}

Mô tả: Cơ chế tích hợp và dự phòng của Backend Node.js. Đoạn code thực hiện kiểm tra lịch sử người dùng để xử lý bài toán khởi đầu lạnh. Nếu có dữ liệu, Node.js sẽ truy vấn API Python bằng HTTP request kèm thiết lập thời gian chờ và tự động chuyển đổi sang danh sách phổ biến nếu xảy ra sự cố.