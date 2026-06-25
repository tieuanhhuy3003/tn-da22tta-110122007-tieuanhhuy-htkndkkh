@echo off
chcp 65001 >nul
title Recommendation Service (Python Flask)

echo ================================================
echo   RECOMMENDATION SERVICE - Python Flask
echo   Port: 8000
echo ================================================
echo.

:: Kiểm tra Python có cài không
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python chua duoc cai dat. Vui long cai Python 3.8+
    pause
    exit /b 1
)

:: Di chuyển vào thư mục này
cd /d "%~dp0"

echo [INFO] Thu muc: %cd%
echo.

:: Kiểm tra virtual environment
if exist "venv\Scripts\activate.bat" (
    echo [INFO] Tim thay venv, dang kich hoat...
    call venv\Scripts\activate.bat
) else (
    echo [INFO] Khong co venv, su dung Python toan cuc...
)

:: Cài đặt dependencies nếu chưa có
echo [INFO] Kiem tra thu vien...
pip install -r requirements.txt -q

echo.
echo [INFO] Khoi dong Flask recommendation service...
echo [INFO] Health check: http://localhost:8000/health
echo [INFO] API:          http://localhost:8000/api/recommendations/<user_id>
echo [INFO] Similar:      http://localhost:8000/api/similar-courses/<course_id>
echo [INFO] Retrain:      POST http://localhost:8000/api/retrain
echo [INFO] Nhan Ctrl+C de dung service
echo.

python app.py

if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Service bi loi. Kiem tra:
    echo   1. MySQL da chay chua?
    echo   2. MYSQL_PASSWORD trong .env co dung khong?
    echo   3. Thu vien da duoc cai day du chua?
    echo.
    echo Chay: pip install -r requirements.txt
    echo.
    pause
)
