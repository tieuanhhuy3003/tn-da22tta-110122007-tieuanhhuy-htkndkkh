import pymysql
from config import MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD, MYSQL_DATABASE
import logging

logger = logging.getLogger(__name__)

def get_connection():
    """Create MySQL connection"""
    try:
        conn = pymysql.connect(
            host=MYSQL_HOST,
            user=MYSQL_USER,
            password=MYSQL_PASSWORD,
            database=MYSQL_DATABASE,
            charset='utf8mb4',
            cursorclass=pymysql.cursors.DictCursor
        )
        return conn
    except pymysql.err.OperationalError as e:
        # 1045 is ER_ACCESS_DENIED_ERROR
        if e.args[0] == 1045 and MYSQL_PASSWORD != '123456':
            try:
                conn = pymysql.connect(
                    host=MYSQL_HOST,
                    user=MYSQL_USER,
                    password='123456',
                    database=MYSQL_DATABASE,
                    charset='utf8mb4',
                    cursorclass=pymysql.cursors.DictCursor
                )
                return conn
            except Exception as fallback_err:
                logger.error(f"Database connection error with fallback password: {fallback_err}")
                raise
        else:
            logger.error(f"Database connection error: {e}")
            raise
    except Exception as e:
        logger.error(f"Database connection error: {e}")
        raise

def fetch_all_ratings():
    """Fetch all ratings for training"""
    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT user_id, course_id, rating FROM ratings")
            result = cursor.fetchall()
        return result
    finally:
        conn.close()

def fetch_user_ratings(user_id):
    """Fetch user's ratings - returns list of dicts with course_id"""
    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute(
                "SELECT user_id, course_id, rating FROM ratings WHERE user_id = %s",
                (user_id,)
            )
            result = cursor.fetchall()
        return result
    finally:
        conn.close()

def fetch_all_courses():
    """
    Fetch all visible, active courses với đầy đủ thông tin cần thiết cho recommendation engine.
    JOIN với majors để lấy major_name.
    """
    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute(
                """
                SELECT 
                    c.course_id,
                    c.title,
                    c.major_id,
                    c.difficulty,
                    c.description,
                    c.image_url,
                    c.rating_avg,
                    c.students_count,
                    c.price,
                    m.name AS major_name
                FROM courses c
                LEFT JOIN majors m ON c.major_id = m.major_id
                WHERE (c.status = 'active' OR c.status IS NULL)
                ORDER BY c.course_id
                """
            )
            result = cursor.fetchall()
        return result
    finally:
        conn.close()

def fetch_course_by_id(course_id):
    """Fetch single course with major name"""
    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute(
                """
                SELECT 
                    c.*,
                    m.name AS major_name
                FROM courses c
                LEFT JOIN majors m ON c.major_id = m.major_id
                WHERE c.course_id = %s
                """,
                (course_id,)
            )
            result = cursor.fetchone()
        return result
    finally:
        conn.close()

def fetch_user_enrollments(user_id):
    """Fetch user's enrolled course IDs"""
    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute(
                "SELECT course_id FROM enrollments WHERE user_id = %s",
                (user_id,)
            )
            result = cursor.fetchall()
        # Trả về list các course_id (int)
        return [row['course_id'] for row in result]
    finally:
        conn.close()
