"""
SVD Collaborative Filtering - Thuần NumPy/Pandas
Không phụ thuộc scikit-surprise để tương thích Python 3.14+

Thuật toán: Matrix Factorization (SGD - Stochastic Gradient Descent)
- Phân tích ma trận R ≈ U @ V^T
- Tối ưu bằng gradient descent có regularization
"""

import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from database import (
    fetch_all_ratings,
    fetch_all_courses,
    fetch_user_ratings,
    fetch_user_enrollments,
    fetch_course_by_id
)
from config import N_FACTORS, N_EPOCHS, RANDOM_STATE
import logging
import joblib
import os
import json

logger = logging.getLogger(__name__)


class SVDModel:
    """
    Matrix Factorization SVD thuần NumPy.
    Phân tích: R(user, item) ≈ mu + bu + bi + U[u] @ V[i]
    
    Trong đó:
    - mu: rating trung bình toàn cục
    - bu: bias của user u
    - bi: bias của item i
    - U[u]: latent factor vector của user u (kích thước n_factors)
    - V[i]: latent factor vector của item i (kích thước n_factors)
    """

    def __init__(self, n_factors=20, n_epochs=30, lr=0.005, reg=0.02, random_state=42):
        self.n_factors = n_factors
        self.n_epochs = n_epochs
        self.lr = lr          # learning rate
        self.reg = reg        # regularization
        self.random_state = random_state

        # Mappings user_id/course_id → internal index
        self.user_map = {}    # user_id → idx
        self.item_map = {}    # course_id → idx
        self.user_ids = []    # idx → user_id
        self.item_ids = []    # idx → course_id

        # Model parameters
        self.mu = 0.0
        self.bu = None  # user biases
        self.bi = None  # item biases
        self.U = None   # user factors
        self.V = None   # item factors

        self.is_trained = False

    def fit(self, ratings_df):
        """
        Train SVD model.
        
        Args:
            ratings_df: DataFrame với columns [user_id, course_id, rating]
        """
        np.random.seed(self.random_state)

        # Build index mappings
        unique_users = sorted(ratings_df['user_id'].unique())
        unique_items = sorted(ratings_df['course_id'].unique())

        self.user_ids = unique_users
        self.item_ids = unique_items
        self.user_map = {u: i for i, u in enumerate(unique_users)}
        self.item_map = {it: i for i, it in enumerate(unique_items)}

        n_users = len(unique_users)
        n_items = len(unique_items)

        # Initialize parameters
        self.mu = ratings_df['rating'].mean()
        self.bu = np.zeros(n_users)
        self.bi = np.zeros(n_items)
        self.U = np.random.normal(0, 0.1, (n_users, self.n_factors))
        self.V = np.random.normal(0, 0.1, (n_items, self.n_factors))

        # SGD optimization
        data = ratings_df[['user_id', 'course_id', 'rating']].values

        for epoch in range(self.n_epochs):
            # Shuffle data mỗi epoch
            np.random.shuffle(data)
            total_loss = 0.0

            for row in data:
                uid, iid, r = int(row[0]), int(row[1]), float(row[2])

                u = self.user_map.get(uid)
                i = self.item_map.get(iid)
                if u is None or i is None:
                    continue

                # Predict
                pred = self.mu + self.bu[u] + self.bi[i] + np.dot(self.U[u], self.V[i])
                err = r - pred

                total_loss += err ** 2

                # Update biases
                self.bu[u] += self.lr * (err - self.reg * self.bu[u])
                self.bi[i] += self.lr * (err - self.reg * self.bi[i])

                # Update latent factors
                U_u = self.U[u].copy()
                self.U[u] += self.lr * (err * self.V[i] - self.reg * U_u)
                self.V[i] += self.lr * (err * U_u - self.reg * self.V[i])

            if (epoch + 1) % 10 == 0:
                rmse = np.sqrt(total_loss / len(data))
                logger.info(f"  Epoch {epoch+1}/{self.n_epochs} - RMSE: {rmse:.4f}")

        self.is_trained = True
        logger.info("SVD training complete")

    def predict(self, user_id, course_id):
        """
        Dự đoán rating cho một cặp (user, course).
        Nếu user/course chưa có trong train set → dùng global mean.
        
        Returns:
            float: predicted rating (được clip về [1, 5])
        """
        u = self.user_map.get(int(user_id))
        i = self.item_map.get(int(course_id))

        if u is None and i is None:
            return self.mu
        elif u is None:
            return self.mu + self.bi[i]
        elif i is None:
            return self.mu + self.bu[u]

        pred = self.mu + self.bu[u] + self.bi[i] + np.dot(self.U[u], self.V[i])
        # Clip về khoảng hợp lệ
        return float(np.clip(pred, 1.0, 5.0))


class RecommendationEngine:
    def __init__(self, model_path=None):
        self.model = None
        self.model_path = model_path
        self.last_training_size = 0
        self._load_or_train_model()

    def _load_or_train_model(self):
        """Load existing model or train new one"""
        if self.model_path and os.path.exists(self.model_path):
            try:
                logger.info(f"Loading model from {self.model_path}")
                self.model = joblib.load(self.model_path)
                # Load metadata
                meta_path = self.model_path + '.meta'
                if os.path.exists(meta_path):
                    with open(meta_path, 'r') as f:
                        meta = json.load(f)
                    self.last_training_size = meta.get('training_size', 0)
                logger.info(f"Model loaded (training_size={self.last_training_size})")
            except Exception as e:
                logger.warning(f"Could not load model: {e} → training new model")
                self._train_model()
        else:
            self._train_model()

    def _train_model(self):
        """Train SVD model with ratings data"""
        try:
            ratings = fetch_all_ratings()

            if not ratings or len(ratings) == 0:
                logger.warning("No ratings found - SVD model not trained. Using popular fallback.")
                self.model = None
                self.last_training_size = 0
                return

            logger.info(f"Training SVD with {len(ratings)} ratings")

            df = pd.DataFrame([
                {'user_id': int(r['user_id']), 'course_id': int(r['course_id']), 'rating': float(r['rating'])}
                for r in ratings
            ])

            # Dùng fewer factors khi data nhỏ
            n_factors = min(N_FACTORS, max(5, len(ratings) // 5))
            n_epochs = N_EPOCHS if len(ratings) >= 50 else 20

            model = SVDModel(
                n_factors=n_factors,
                n_epochs=n_epochs,
                random_state=RANDOM_STATE
            )
            model.fit(df)

            self.model = model
            self.last_training_size = len(ratings)

            # Save model
            if self.model_path:
                try:
                    os.makedirs(os.path.dirname(os.path.abspath(self.model_path)), exist_ok=True)
                    joblib.dump(model, self.model_path)
                    with open(self.model_path + '.meta', 'w') as f:
                        json.dump({'training_size': len(ratings)}, f)
                    logger.info(f"Model saved to {self.model_path}")
                except Exception as e:
                    logger.warning(f"Could not save model: {e}")

            logger.info(f"SVD model trained successfully ({len(ratings)} ratings)")

        except Exception as e:
            logger.error(f"Training error: {e}", exc_info=True)
            self.model = None

    def retrain_model(self):
        """Retrain model khi có dữ liệu mới"""
        logger.info("Retraining SVD model...")
        self._train_model()
        return True

    def _get_popular_courses(self, limit=10, exclude_ids=None):
        """
        Popular courses fallback.
        Score = rating_avg * 2 + log10(students_count + 1) * 10
        Không đề xuất khóa trong exclude_ids (đã đăng ký)
        """
        try:
            courses = fetch_all_courses()
            exclude_set = set(exclude_ids or [])

            scored = []
            for course in courses:
                course_id = int(course['course_id'])
                if course_id in exclude_set:
                    continue

                rating = float(course.get('rating_avg') or 0)
                students = int(course.get('students_count') or 0)
                score = rating * 2 + np.log10(max(students, 0) + 1) * 10

                scored.append({
                    'course_id': course_id,
                    'title': course['title'],
                    'major_name': course.get('major_name') or 'Chưa phân loại',
                    'difficulty': course.get('difficulty', ''),
                    'image_url': course.get('image_url'),
                    'rating_avg': rating,
                    'students_count': students,
                    'price': float(course.get('price') or 0),
                    'score': round(score, 3),
                    'type': 'phổ biến'
                })

            scored.sort(key=lambda x: x['score'], reverse=True)
            return scored[:limit]

        except Exception as e:
            logger.error(f"Popular courses error: {e}")
            return []

    def get_recommendations(self, user_id, limit=10):
        """
        Lấy đề xuất cho user.
        
        Luồng:
          1. Lấy enrolled + rated ids → exclude set
          2. Kiểm tra user có lịch sử rating không
          3. Nếu không → Popular (cold start)
          4. Nếu có + model ready → SVD predict (hybrid: major bonus)
          5. Nếu SVD không đủ kết quả → bổ sung popular
        """
        try:
            user_id = int(user_id)
            enrolled_ids = fetch_user_enrollments(user_id)
            enrolled_set = set(enrolled_ids)

            user_ratings = fetch_user_ratings(user_id)

            # COLD START
            if not user_ratings or len(user_ratings) == 0:
                logger.info(f"User {user_id} - cold start (no ratings)")
                popular = self._get_popular_courses(limit, exclude_ids=enrolled_set)
                return {
                    'user_id': user_id,
                    'recommendations': popular,
                    'total': len(popular),
                    'type': 'phổ biến'
                }

            # MODEL FALLBACK
            if not self.model or not self.model.is_trained:
                logger.warning(f"User {user_id} - model not trained, using popular")
                popular = self._get_popular_courses(limit, exclude_ids=enrolled_set)
                return {
                    'user_id': user_id,
                    'recommendations': popular,
                    'total': len(popular),
                    'type': 'phổ biến'
                }

            # Lấy tất cả khóa học
            all_courses = fetch_all_courses()

            rated_ids = set(int(r['course_id']) for r in user_ratings)
            seen_course_ids = enrolled_set | rated_ids

            # HYBRID: lấy danh sách ngành user đã học
            user_major_ids = set()
            for course in all_courses:
                if int(course['course_id']) in seen_course_ids and course.get('major_id'):
                    user_major_ids.add(int(course['major_id']))

            # SVD prediction
            predictions = []
            for course in all_courses:
                course_id = int(course['course_id'])
                if course_id in seen_course_ids:
                    continue

                try:
                    svd_score = self.model.predict(user_id, course_id)

                    # Hybrid bonus: +0.5 nếu cùng ngành đã học
                    if course.get('major_id') and int(course['major_id']) in user_major_ids:
                        svd_score += 0.5

                    predictions.append({
                        'course_id': course_id,
                        'title': course['title'],
                        'major_name': course.get('major_name') or 'Chưa phân loại',
                        'difficulty': course.get('difficulty', ''),
                        'image_url': course.get('image_url'),
                        'rating_avg': float(course.get('rating_avg') or 0),
                        'students_count': int(course.get('students_count') or 0),
                        'price': float(course.get('price') or 0),
                        'score': round(svd_score, 3),
                        'type': 'cộng tác'
                    })
                except Exception as e:
                    logger.debug(f"Prediction error course {course_id}: {e}")
                    continue

            predictions.sort(key=lambda x: x['score'], reverse=True)
            result = predictions[:limit]

            # Bổ sung popular nếu không đủ
            if len(result) < limit:
                existing_ids = {c['course_id'] for c in result}
                extra_exclude = seen_course_ids | existing_ids
                extra = self._get_popular_courses(limit - len(result), exclude_ids=extra_exclude)
                result.extend(extra)

            logger.info(f"User {user_id}: {len(result)} recommendations (SVD+Hybrid)")

            return {
                'user_id': user_id,
                'recommendations': result,
                'total': len(result),
                'type': 'cộng tác'
            }

        except Exception as e:
            logger.error(f"Recommendation error user {user_id}: {e}", exc_info=True)
            try:
                popular = self._get_popular_courses(limit)
                return {'user_id': user_id, 'recommendations': popular, 'total': len(popular), 'type': 'phổ biến'}
            except Exception:
                return {'user_id': user_id, 'recommendations': [], 'total': 0, 'type': 'error', 'error': str(e)}

    def get_similar_courses(self, course_id, limit=5):
        """TF-IDF + Cosine Similarity để tìm khóa học tương tự"""
        try:
            course_id = int(course_id)
            source_course = fetch_course_by_id(course_id)

            if not source_course:
                return {'source_course_id': course_id, 'similar_courses': [], 'total': 0, 'error': 'Course not found'}

            all_courses = fetch_all_courses()
            if not all_courses or len(all_courses) < 2:
                return {'source_course_id': course_id, 'similar_courses': [], 'total': 0, 'type': 'nội dung'}

            course_texts = []
            valid_courses = []

            for course in all_courses:
                if int(course['course_id']) == course_id:
                    continue
                text = f"{course.get('major_name', '')} {course.get('difficulty', '')} {course.get('description', '')}"
                course_texts.append(text.strip())
                valid_courses.append(course)

            if not course_texts:
                return {'source_course_id': course_id, 'similar_courses': [], 'total': 0, 'type': 'nội dung'}

            source_text = f"{source_course.get('major_name', '')} {source_course.get('difficulty', '')} {source_course.get('description', '')}".strip()

            vectorizer = TfidfVectorizer(max_features=200, lowercase=True)
            all_texts = [source_text] + course_texts
            tfidf_matrix = vectorizer.fit_transform(all_texts)
            similarities = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:]).flatten()

            difficulties = ['cơ bản', 'trung cấp', 'nâng cao']
            scored = []

            for idx, course in enumerate(valid_courses):
                major_score = 10 if (
                    course.get('major_id') and source_course.get('major_id') and
                    int(course['major_id']) == int(source_course['major_id'])
                ) else 0

                try:
                    src_idx = difficulties.index(source_course.get('difficulty', ''))
                    crs_idx = difficulties.index(course.get('difficulty', ''))
                    difficulty_score = 5 - (abs(src_idx - crs_idx) * 2)
                except ValueError:
                    difficulty_score = 0

                total_score = major_score + difficulty_score + (similarities[idx] * 100)

                scored.append({
                    'course_id': int(course['course_id']),
                    'title': course['title'],
                    'major_name': course.get('major_name') or 'Chưa phân loại',
                    'difficulty': course.get('difficulty', ''),
                    'image_url': course.get('image_url'),
                    'rating_avg': float(course.get('rating_avg') or 0),
                    'students_count': int(course.get('students_count') or 0),
                    'price': float(course.get('price') or 0),
                    'score': round(total_score, 3),
                    'type': 'nội dung'
                })

            scored.sort(key=lambda x: x['score'], reverse=True)
            logger.info(f"Course {course_id}: {len(scored[:limit])} similar courses")

            return {
                'source_course_id': course_id,
                'similar_courses': scored[:limit],
                'total': len(scored[:limit]),
                'type': 'nội dung'
            }

        except Exception as e:
            logger.error(f"Similar courses error: {e}", exc_info=True)
            return {'source_course_id': course_id, 'similar_courses': [], 'total': 0, 'type': 'error', 'error': str(e)}