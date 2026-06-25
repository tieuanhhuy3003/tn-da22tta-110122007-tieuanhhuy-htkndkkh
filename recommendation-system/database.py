import mysql.connector
from config import MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD, MYSQL_DATABASE


def get_connection():
    return mysql.connector.connect(
        host=MYSQL_HOST,
        user=MYSQL_USER,
        password=MYSQL_PASSWORD,
        database=MYSQL_DATABASE
    )


def fetch_ratings():
    conn = get_connection()
    cur = conn.cursor(dictionary=True)
    cur.execute("SELECT user_id, course_id, rating FROM ratings")
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return rows


def fetch_courses():
    conn = get_connection()
    cur = conn.cursor(dictionary=True)
    cur.execute("SELECT course_id, title, rating_avg, students_count FROM courses")
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return rows
