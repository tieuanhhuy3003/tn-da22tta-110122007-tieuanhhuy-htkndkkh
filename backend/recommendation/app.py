from flask import Flask, jsonify, request
from flask_cors import CORS
from recommendation_engine import RecommendationEngine
from config import PORT, DEBUG, MODEL_PATH
import logging
import os

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

# Initialize recommendation engine
try:
    engine = RecommendationEngine(model_path=MODEL_PATH)
    logger.info("Recommendation engine initialized")
except Exception as e:
    logger.error(f"Failed to initialize recommendation engine: {e}")
    engine = None


@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'message': 'Recommendation service is running',
        'model_loaded': engine is not None and engine.model is not None,
        'training_size': engine.last_training_size if engine else 0
    })


# =====================================================================
# FIX BUG 1: Đổi route thành /api/recommendations/<user_id>
# để khớp với Node.js RecommendationController gọi:
#   GET http://localhost:8000/api/recommendations/:userId
# =====================================================================
@app.route('/api/recommendations/<int:user_id>', methods=['GET'])
def recommend(user_id):
    """Get personalized recommendations for a user (SVD)"""
    try:
        limit = request.args.get('n', default=10, type=int)
        if limit < 1 or limit > 50:
            limit = 10

        if not engine:
            logger.error("Engine not initialized")
            return jsonify({
                'success': False,
                'error': 'Engine not initialized'
            }), 500

        result = engine.get_recommendations(user_id, limit)

        return jsonify({
            'success': True,
            'user_id': user_id,
            'type': result.get('type', 'phổ biến'),
            'count': result.get('total', 0),
            'courses': result.get('recommendations', [])
        })
    except Exception as err:
        logger.error(f'Recommendation error: {err}')
        return jsonify({'success': False, 'error': str(err)}), 500


@app.route('/api/retrain', methods=['POST'])
def retrain():
    """Retrain the SVD model"""
    try:
        if not engine:
            return jsonify({'success': False, 'error': 'Engine not initialized'}), 500

        engine._train_model()
        logger.info("Model retrained successfully")
        return jsonify({
            'success': True,
            'message': 'Model retrained successfully',
            'training_size': engine.last_training_size
        })
    except Exception as err:
        logger.error(f'Retrain error: {err}')
        return jsonify({'success': False, 'error': str(err)}), 500


@app.route('/api/similar-courses/<int:course_id>', methods=['GET'])
def similar(course_id):
    """Get similar courses using TF-IDF + Cosine Similarity"""
    try:
        limit = request.args.get('limit', default=5, type=int)
        if limit < 1 or limit > 20:
            limit = 5

        if not engine:
            logger.error("Engine not initialized")
            return jsonify({'success': False, 'error': 'Engine not initialized'}), 500

        similar_courses = engine.get_similar_courses(course_id, limit)
        return jsonify(similar_courses)
    except Exception as err:
        logger.error(f'Similar courses error: {err}')
        return jsonify({'success': False, 'error': str(err)}), 500


@app.route('/status', methods=['GET'])
def status():
    """Get engine status"""
    return jsonify({
        'model_loaded': engine is not None and engine.model is not None,
        'last_training_size': engine.last_training_size if engine else 0,
        'model_path': MODEL_PATH
    })


# Keep backward-compatible routes
@app.route('/recommend/<int:user_id>', methods=['GET'])
def recommend_legacy(user_id):
    """Legacy route - redirect to new route"""
    return recommend(user_id)


@app.route('/similar/<int:course_id>', methods=['GET'])
def similar_legacy(course_id):
    """Legacy route"""
    return similar(course_id)


if __name__ == '__main__':
    print(f"\n[START] Recommendation Service starting on port {PORT}")
    print(f"  - Health check:      http://localhost:{PORT}/health")
    print(f"  - Recommendations:   http://localhost:{PORT}/api/recommendations/<user_id>")
    print(f"  - Similar courses:   http://localhost:{PORT}/api/similar-courses/<course_id>")
    print(f"  - Retrain model:     POST http://localhost:{PORT}/api/retrain")
    print(f"  - Status:            http://localhost:{PORT}/status\n")

    app.run(host='0.0.0.0', port=PORT, debug=DEBUG)
