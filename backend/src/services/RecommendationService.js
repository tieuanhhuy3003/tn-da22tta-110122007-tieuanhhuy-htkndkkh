const axios = require('axios');

async function getRecommendations(userId) {
  const baseUrl = process.env.PYTHON_API_URL || 'http://localhost:8000';
  const url = `${baseUrl}/recommend/${userId}`;
  const response = await axios.get(url);
  return response.data;
}

module.exports = { getRecommendations };
