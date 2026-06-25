import os
from dotenv import load_dotenv

# Thư mục chứa file config này
_THIS_DIR = os.path.dirname(os.path.abspath(__file__))

# Ưu tiên: local .env trong thư mục recommendation/
_local_env = os.path.join(_THIS_DIR, '.env')
# Fallback: parent backend/.env
_parent_env = os.path.join(_THIS_DIR, '..', '.env')

if os.path.exists(_local_env):
    load_dotenv(_local_env, override=True)
elif os.path.exists(_parent_env):
    load_dotenv(_parent_env, override=True)
else:
    load_dotenv()  # tìm trong PATH hệ thống

MYSQL_HOST = os.getenv('MYSQL_HOST', 'localhost')
MYSQL_USER = os.getenv('MYSQL_USER', 'root')
MYSQL_PASSWORD = os.getenv('MYSQL_PASSWORD', '')
MYSQL_DATABASE = os.getenv('MYSQL_DATABASE', 'online_learning_db')

PORT = int(os.getenv('PYTHON_PORT', '8000'))
DEBUG = os.getenv('DEBUG', 'False').lower() == 'true'

# Model configuration
MODEL_PATH = os.path.join(_THIS_DIR, 'model.pkl')
N_FACTORS = 20   # Giảm để phù hợp với dataset nhỏ, tránh overfitting
N_EPOCHS = 30    # Tăng để hội tụ tốt hơn
RANDOM_STATE = 42
