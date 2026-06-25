from recommendation_engine import RecommendationEngine
from config import MODEL_PATH
import sys

# Thiết lập stdout utf-8 để in tiếng Việt an toàn
if sys.platform.startswith('win'):
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

print('Initializing engine...')
engine = RecommendationEngine(model_path=MODEL_PATH)
print('Model trained:', engine.model is not None)
print('Training size:', engine.last_training_size)

# Test user 2 (has ratings)
result = engine.get_recommendations(2, limit=5)
print('User 2 type:', repr(result['type']))
print('User 2 count:', len(result['recommendations']))
for r in result['recommendations'][:3]:
    print(' -', repr(r['title']), '| score=', r['score'], '| type=', repr(r['type']))

# Test cold start user 99
result2 = engine.get_recommendations(99, limit=5)
print('User 99 (cold start) type:', repr(result2['type']))
print('User 99 count:', len(result2['recommendations']))

# Test similar courses for course 1
sim = engine.get_similar_courses(1, limit=3)
print('Similar to course 1:', len(sim['similar_courses']))

