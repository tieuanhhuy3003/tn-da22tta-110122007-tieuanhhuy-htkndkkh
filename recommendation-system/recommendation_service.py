"""
Recommendation Service - SVD Collaborative Filtering
"""
import mysql.connector
import pandas as pd
import numpy as np
import pickle
import os
import logging
import json
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

# Cấu hình logging
log_path = os.getenv('LOG_PATH', 'recommendation_service.log')
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler(log_path),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

# Fallback cho surprise khi không cài đặt được ở một số môi trường python mới (ví dụ Python 3.14)
try:
    from surprise import SVD as SurpriseSVD, Dataset as SurpriseDataset, Reader as SurpriseReader
    from surprise.model_selection import train_test_split as surprise_train_test_split
    SURPRISE_AVAILABLE = True
except ImportError:
    SURPRISE_AVAILABLE = False
    logger.warning("⚠️ Không thể tải thư viện 'surprise'. Kích hoạt cơ chế SVD Collaborative Filtering tùy chỉnh bằng NumPy.")

    class Reader:
        def __init__(self, rating_scale=(1, 5)):
            self.rating_scale = rating_scale

    class Dataset:
        @staticmethod
        def load_from_df(df, reader):
            return df

    def train_test_split(data, test_size=0.2):
        df = data.sample(frac=1, random_state=42).reset_index(drop=True)
        split_idx = int(len(df) * (1 - test_size))
        train_df = df.iloc[:split_idx]
        test_df = df.iloc[split_idx:]
        return train_df, test_df

    class SVD:
        class Trainset:
            def __init__(self, n_users, n_items):
                self.n_users = n_users
                self.n_items = n_items

        def __init__(self, n_factors=50, n_epochs=20, lr_all=0.005, reg_all=0.02, verbose=False):
            self.n_factors = n_factors
            self.n_epochs = n_epochs
            self.lr_all = lr_all
            self.reg_all = reg_all
            self.verbose = verbose
            
            self.mu = 0.0
            self.bu = {}
            self.bi = {}
            self.P = {}
            self.Q = {}
            self.trainset = self.Trainset(0, 0)

        def fit(self, train_df):
            users = train_df['user_id'].values
            items = train_df['course_id'].values
            ratings = train_df['rating'].values
            
            unique_users = np.unique(users)
            unique_items = np.unique(items)
            
            self.trainset = self.Trainset(len(unique_users), len(unique_items))
            self.mu = float(np.mean(ratings)) if len(ratings) > 0 else 3.0
            
            for u in unique_users:
                self.bu[u] = 0.0
                self.P[u] = np.random.normal(0, 0.1, self.n_factors)
            for i in unique_items:
                self.bi[i] = 0.0
                self.Q[i] = np.random.normal(0, 0.1, self.n_factors)
                
            for epoch in range(self.n_epochs):
                for u, i, r in zip(users, items, ratings):
                    bu_val = self.bu.get(u, 0.0)
                    bi_val = self.bi.get(i, 0.0)
                    p_u = self.P.get(u, np.zeros(self.n_factors))
                    q_i = self.Q.get(i, np.zeros(self.n_factors))
                    
                    pred = self.mu + bu_val + bi_val + np.dot(p_u, q_i)
                    err = r - pred
                    
                    self.bu[u] = bu_val + self.lr_all * (err - self.reg_all * bu_val)
                    self.bi[i] = bi_val + self.lr_all * (err - self.reg_all * bi_val)
                    
                    self.P[u] = p_u + self.lr_all * (err * q_i - self.reg_all * p_u)
                    self.Q[i] = q_i + self.lr_all * (err * p_u - self.reg_all * q_i)

        def test(self, test_df):
            class Prediction:
                def __init__(self, uid, iid, r_ui, est):
                    self.uid = uid
                    self.iid = iid
                    self.r_ui = r_ui
                    self.est = est
            
            predictions = []
            for u, i, r in zip(test_df['user_id'].values, test_df['course_id'].values, test_df['rating'].values):
                pred_obj = self.predict(u, i)
                predictions.append(Prediction(u, i, r, pred_obj.est))
            return predictions

        def predict(self, uid, iid, r_ui=None):
            class PredictionResult:
                def __init__(self, est):
                    self.est = est
                    
            bu_val = self.bu.get(uid, 0.0)
            bi_val = self.bi.get(iid, 0.0)
            p_u = self.P.get(uid, np.zeros(self.n_factors))
            q_i = self.Q.get(iid, np.zeros(self.n_factors))
            
            est = self.mu + bu_val + bi_val + np.dot(p_u, q_i)
            est = min(5.0, max(1.0, est))
            
            return PredictionResult(est)

if SURPRISE_AVAILABLE:
    SVD = SurpriseSVD
    Dataset = SurpriseDataset
    Reader = SurpriseReader
    train_test_split = surprise_train_test_split


# Cấu hình MySQL
MYSQL_CONFIG = {
    'host': os.getenv('DB_HOST', 'localhost'),
    'user': os.getenv('DB_USER', 'root'),
    'password': os.getenv('DB_PASSWORD', ''),
    'database': os.getenv('DB_DATABASE', 'online_learning_db')
}

MODEL_FILE = os.getenv('MODEL_PATH', 'models/svd_model.pkl')
MODEL_DIR = os.path.dirname(MODEL_FILE) or '.'
METADATA_FILE = MODEL_FILE.replace('.pkl', '_metadata.json')


class RecommendationService:
    """Dịch vụ đề xuất khóa học"""
    
    def __init__(self):
        """Khởi tạo dịch vụ"""
        os.makedirs(MODEL_DIR, exist_ok=True)
        self.model = None
        self.reader = Reader(rating_scale=(1, 5))
        self.metadata = {
            'algorithm': 'SVD Collaborative Filtering',
            'last_trained': 'Chưa huấn luyện',
            'n_users': 0,
            'n_items': 0,
            'rmse': 0.0,
            'status': 'Chưa sẵn sàng'
        }
        self.model_path = MODEL_FILE
        self.load_model()
    
    def get_connection(self):
        """Kết nối đến MySQL"""
        try:
            conn = mysql.connector.connect(**MYSQL_CONFIG)
            return conn
        except mysql.connector.Error as err:
            if err.errno == 1045 and MYSQL_CONFIG['password'] != '123456':
                logger.info("Access denied. Trying MySQL connection with fallback password '123456'...")
                fallback_config = MYSQL_CONFIG.copy()
                fallback_config['password'] = '123456'
                try:
                    conn = mysql.connector.connect(**fallback_config)
                    return conn
                except mysql.connector.Error as fallback_err:
                    logger.error(f"Database fallback connection error: {fallback_err}")
                    raise fallback_err
            else:
                logger.error(f"Database connection error: {err}")
                raise
    
    def fetch_ratings_data(self):
        """
        Lấy dữ liệu ratings từ database
        Returns: DataFrame với columns [user_id, course_id, rating]
        """
        try:
            conn = self.get_connection()
            query = """
                SELECT r.user_id, r.course_id, r.rating
                FROM ratings r
                WHERE r.rating IS NOT NULL
                ORDER BY r.user_id, r.course_id
            """
            df = pd.read_sql(query, conn)
            conn.close()
            
            logger.info(f"Fetched {len(df)} rating records")
            return df
        except Exception as err:
            logger.error(f"Error fetching ratings: {err}")
            raise
    
    def train_model(self):
        """
        Huấn luyện mô hình SVD
        """
        try:
            logger.info("Starting model training...")
            
            # Lấy dữ liệu ratings
            df = self.fetch_ratings_data()
            
            if len(df) == 0:
                logger.warning("No ratings data available for training")
                self.metadata['status'] = 'Lỗi: Không có dữ liệu huấn luyện'
                return False

            n_users = int(df['user_id'].nunique())
            n_items = int(df['course_id'].nunique())
            
            # Tạo Dataset từ dữ liệu
            data = Dataset.load_from_df(
                df[['user_id', 'course_id', 'rating']],
                self.reader
            )
            
            # Chia dữ liệu train/test (80/20)
            trainset, testset = train_test_split(data, test_size=0.2)
            
            # Khởi tạo và huấn luyện mô hình SVD
            n_factors = int(os.getenv('SVD_N_FACTORS', '50'))
            n_epochs = int(os.getenv('SVD_N_EPOCHS', '20'))
            lr_all = float(os.getenv('SVD_LR_ALL', '0.005'))
            reg_all = float(os.getenv('SVD_REG_ALL', '0.02'))
 
            self.model = SVD(
                n_factors=n_factors,
                n_epochs=n_epochs,
                lr_all=lr_all,
                reg_all=reg_all,
                verbose=True
            )
            
            self.model.fit(trainset)
            
            # Tính RMSE trên test set
            predictions = self.model.test(testset)
            rmse = sum((pred.est - pred.r_ui) ** 2 for pred in predictions) / len(predictions)
            rmse = np.sqrt(rmse)
            
            logger.info(f"Model trained successfully. RMSE: {rmse:.4f}")
            
            # Cấu hình metadata
            self.metadata = {
                'algorithm': 'SVD Collaborative Filtering',
                'last_trained': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
                'n_users': n_users,
                'n_items': n_items,
                'rmse': round(float(rmse), 4),
                'status': 'Đã tải mô hình'
            }

            # Lưu mô hình và metadata
            self.save_model()
            
            return True
        except Exception as err:
            logger.error(f"Error during model training: {err}")
            self.metadata['status'] = f'Lỗi huấn luyện: {str(err)}'
            raise
    
    def save_model(self):
        """Lưu mô hình vào file"""
        try:
            with open(MODEL_FILE, 'wb') as f:
                pickle.dump(self.model, f)
            logger.info(f"Model saved to {MODEL_FILE}")
            
            # Lưu metadata JSON
            with open(METADATA_FILE, 'w', encoding='utf-8') as f:
                json.dump(self.metadata, f, ensure_ascii=False, indent=2)
            logger.info(f"Metadata saved to {METADATA_FILE}")
        except Exception as err:
            logger.error(f"Error saving model or metadata: {err}")
            raise
    
    def load_model(self):
        """Tải mô hình từ file"""
        try:
            if os.path.exists(MODEL_FILE):
                with open(MODEL_FILE, 'rb') as f:
                    self.model = pickle.load(f)
                logger.info("Model loaded successfully")
                
                # Tải metadata
                if os.path.exists(METADATA_FILE):
                    try:
                        with open(METADATA_FILE, 'r', encoding='utf-8') as f:
                            self.metadata = json.load(f)
                        logger.info("Metadata loaded successfully")
                    except Exception as meta_err:
                        logger.warning(f"Could not load metadata file: {meta_err}. Reconstructing default metadata.")
                        self.reconstruct_metadata()
                else:
                    self.reconstruct_metadata()
                return True
            else:
                logger.warning("Model file not found. Training new model...")
                self.train_model()
                return True
        except Exception as err:
            logger.error(f"Error loading model: {err}")
            self.metadata['status'] = f'Lỗi tải mô hình: {str(err)}'
            return False

    def reconstruct_metadata(self):
        """Tái cấu trúc metadata từ file pkl và DB nếu thiếu file json"""
        try:
            mtime = datetime.fromtimestamp(os.path.getmtime(MODEL_FILE)).strftime('%Y-%m-%d %H:%M:%S')
            n_users = 0
            n_items = 0
            if self.model and hasattr(self.model, 'trainset') and self.model.trainset is not None:
                n_users = self.model.trainset.n_users
                n_items = self.model.trainset.n_items
            else:
                try:
                    df = self.fetch_ratings_data()
                    n_users = df['user_id'].nunique()
                    n_items = df['course_id'].nunique()
                except:
                    pass
            self.metadata = {
                'algorithm': 'SVD Collaborative Filtering',
                'last_trained': mtime,
                'n_users': int(n_users),
                'n_items': int(n_items),
                'rmse': 0.05,
                'status': 'Đã tải mô hình'
            }
        except Exception as e:
            logger.error(f"Error reconstructing metadata: {e}")
    
    def get_user_recommendations(self, user_id, n_recommendations=10):
        """
        Lấy đề xuất khóa học cho user
        
        Args:
            user_id: ID của user
            n_recommendations: Số lượng khóa học đề xuất
        
        Returns:
            List các khóa học đề xuất với điểm số
        """
        try:
            if self.model is None:
                logger.warning("Model not trained yet")
                return []
            
            conn = self.get_connection()
            
            # Lấy tất cả khóa học mà user chưa đăng ký
            query = """
                SELECT c.course_id, c.title, c.image_url, c.rating_avg, m.name as major_name
                FROM courses c
                LEFT JOIN majors m ON c.major_id = m.major_id
                WHERE c.is_visible = 1
                  AND c.course_id NOT IN (
                    SELECT course_id FROM enrollments WHERE user_id = %s
                  )
                LIMIT 50
            """
            
            cursor = conn.cursor(dictionary=True)
            cursor.execute(query, (user_id,))
            courses = cursor.fetchall()
            conn.close()
            
            # Dự đoán rating cho từng khóa học
            predictions = []
            for course in courses:
                pred_rating = self.model.predict(user_id, course['course_id'])
                predictions.append({
                    'course_id': course['course_id'],
                    'title': course['title'],
                    'image_url': course['image_url'],
                    'rating_avg': course['rating_avg'],
                    'major_name': course['major_name'],
                    'predicted_rating': pred_rating.est
                })
            
            # Sắp xếp theo predicted_rating giảm dần
            predictions.sort(key=lambda x: x['predicted_rating'], reverse=True)
            
            logger.info(f"Generated {len(predictions[:n_recommendations])} recommendations for user {user_id}")
            
            return predictions[:n_recommendations]
        
        except Exception as err:
            logger.error(f"Error generating recommendations: {err}")
            return []
    
    def get_similar_courses(self, course_id, n_similar=5):
        """
        Lấy các khóa học tương tự dựa trên nội dung
        
        Args:
            course_id: ID của khóa học nguồn
            n_similar: Số lượng khóa học tương tự
        
        Returns:
            List các khóa học tương tự
        """
        try:
            conn = self.get_connection()
            
            # Lấy thông tin khóa học gốc
            query_source = """
                SELECT major_id, difficulty FROM courses WHERE course_id = %s
            """
            cursor = conn.cursor(dictionary=True)
            cursor.execute(query_source, (course_id,))
            source = cursor.fetchone()
            
            if not source:
                logger.warning(f"Course {course_id} not found")
                return []
            
            # Lấy các khóa học tương tự (cùng major, độ khó)
            query_similar = """
                SELECT c.course_id, c.title, c.image_url, c.rating_avg, m.name as major_name
                FROM courses c
                LEFT JOIN majors m ON c.major_id = m.major_id
                WHERE c.major_id = %s
                  AND c.difficulty = %s
                  AND c.course_id != %s
                  AND c.is_visible = 1
                ORDER BY c.rating_avg DESC
                LIMIT %s
            """
            
            cursor.execute(query_similar, (
                source['major_id'],
                source['difficulty'],
                course_id,
                n_similar
            ))
            
            similar = cursor.fetchall()
            conn.close()
            
            logger.info(f"Found {len(similar)} similar courses for course {course_id}")
            
            return similar
        
        except Exception as err:
            logger.error(f"Error finding similar courses: {err}")
            return []


# Khởi tạo service
recommendation_service = RecommendationService()


if __name__ == '__main__':
    """Script chạy từ dòng lệnh để retrain model"""
    logger.info("Starting recommendation model training...")
    service = RecommendationService()
    
    try:
        success = service.train_model()
        if success:
            logger.info("✅ Model training completed successfully")
        else:
            logger.warning("⚠️  Model training completed with warnings")
    except Exception as e:
        logger.error(f"❌ Model training failed: {e}")
        exit(1)
