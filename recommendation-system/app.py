"""
Flask API Server cho Recommendation Service
Cung cấp endpoints để backend Node.js gọi
"""

from flask import Flask, jsonify, request
from flask_cors import CORS
import logging
import os
import time
from recommendation_service import recommendation_service

# Lưu thời gian bắt đầu
START_TIME = time.time()

def get_uptime():
    diff = time.time() - START_TIME
    days = int(diff // 86400)
    hours = int((diff % 86400) // 3600)
    minutes = int((diff % 3600) // 60)
    seconds = int(diff % 60)
    
    parts = []
    if days > 0:
        parts.append(f"{days} ngày")
    if hours > 0:
        parts.append(f"{hours} giờ")
    if minutes > 0:
        parts.append(f"{minutes} phút")
    parts.append(f"{seconds} giây")
    
    return " ".join(parts)

# Cấu hình Flask
app = Flask(__name__)
CORS(app)

# Cấu hình logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Health check
@app.route('/health', methods=['GET'])
def health():
    """Kiểm tra trạng thái service"""
    return jsonify({
        'status': 'healthy',
        'message': 'Recommendation service is running',
        'model_loaded': recommendation_service.model is not None
    }), 200


@app.route('/api/recommendations/<int:user_id>', methods=['GET'])
def get_recommendations(user_id):
    """
    Lấy đề xuất khóa học cho user
    
    Query params:
    - n: Số lượng khóa học đề xuất (default: 10)
    
    Response:
    {
        "success": true,
        "type": "svd",
        "user_id": 1,
        "courses": [...]
    }
    """
    try:
        n = request.args.get('n', 10, type=int)
        
        logger.info(f"Generating {n} recommendations for user {user_id}")
        
        recommendations = recommendation_service.get_user_recommendations(
            user_id,
            n_recommendations=n
        )
        
        return jsonify({
            'success': True,
            'type': 'svd',
            'user_id': user_id,
            'count': len(recommendations),
            'courses': recommendations
        }), 200
    
    except Exception as err:
        logger.error(f"Error in get_recommendations: {err}")
        return jsonify({
            'success': False,
            'error': str(err)
        }), 500


@app.route('/api/similar-courses/<int:course_id>', methods=['GET'])
def get_similar_courses(course_id):
    """
    Lấy các khóa học tương tự
    
    Query params:
    - n: Số lượng khóa học tương tự (default: 5)
    
    Response:
    {
        "success": true,
        "type": "content_based",
        "course_id": 1,
        "similar": [...]
    }
    """
    try:
        n = request.args.get('n', 5, type=int)
        
        logger.info(f"Finding {n} similar courses for course {course_id}")
        
        similar = recommendation_service.get_similar_courses(
            course_id,
            n_similar=n
        )
        
        return jsonify({
            'success': True,
            'type': 'content_based',
            'course_id': course_id,
            'count': len(similar),
            'similar': similar
        }), 200
    
    except Exception as err:
        logger.error(f"Error in get_similar_courses: {err}")
        return jsonify({
            'success': False,
            'error': str(err)
        }), 500


@app.route('/api/retrain', methods=['POST'])
def retrain_model():
    """
    Retrain mô hình SVD
    """
    try:
        logger.info("Starting model retraining...")
        success = recommendation_service.train_model()
        meta = recommendation_service.metadata
        
        if success:
            return jsonify({
                'success': True,
                'message': 'Huấn luyện lại mô hình thành công!',
                'metadata': meta
            }), 200
        else:
            return jsonify({
                'success': False,
                'message': 'Huấn luyện mô hình thất bại hoặc không có dữ liệu mới.',
                'metadata': meta
            }), 200
    
    except Exception as err:
        logger.error(f"Error during retraining: {err}")
        return jsonify({
            'success': False,
            'error': str(err)
        }), 500


@app.route('/api/model-status', methods=['GET'])
def model_status():
    """
    Lấy trạng thái mô hình và dịch vụ Python
    """
    try:
        is_loaded = recommendation_service.model is not None
        meta = recommendation_service.metadata
        
        return jsonify({
            'success': True,
            'model_loaded': is_loaded,
            'algorithm': meta.get('algorithm', 'SVD Collaborative Filtering'),
            'uptime': get_uptime(),
            'last_trained': meta.get('last_trained', 'Chưa huấn luyện'),
            'n_users': meta.get('n_users', 0),
            'n_items': meta.get('n_items', 0),
            'rmse': meta.get('rmse', 0.0),
            'status': meta.get('status', 'Chưa sẵn sàng'),
            'message': 'SVD recommendation engine is ready' if is_loaded else 'Model not loaded'
        }), 200
    
    except Exception as err:
        logger.error(f"Error getting model status: {err}")
        return jsonify({
            'success': False,
            'error': str(err)
        }), 500


# Error handlers
@app.errorhandler(404)
def not_found(error):
    return jsonify({
        'success': False,
        'error': 'Endpoint not found'
    }), 404


@app.errorhandler(500)
def internal_error(error):
    logger.error(f"Internal server error: {error}")
    return jsonify({
        'success': False,
        'error': 'Internal server error'
    }), 500


if __name__ == '__main__':
    host = os.getenv('HOST', '0.0.0.0')
    port = int(os.getenv('PORT', '8000'))
    debug = os.getenv('DEBUG', 'True').lower() == 'true'
    logger.info(f"🚀 Starting Recommendation Service API on {host}:{port}...")
    app.run(host=host, port=port, debug=debug)
