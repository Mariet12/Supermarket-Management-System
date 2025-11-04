@echo off
chcp 65001 >nul
echo ====================================
echo    نظام إدارة السوبر ماركت
echo ====================================
echo.

REM التحقق من وجود Python
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python غير مثبت!
    echo يرجى تثبيت Python 3.8 أو أحدث
    pause
    exit /b 1
)

REM التحقق من وجود venv
if not exist "venv\" (
    echo 📦 إنشاء البيئة الافتراضية...
    python -m venv venv
    echo ✅ تم إنشاء البيئة الافتراضية
    echo.
)

REM تفعيل البيئة الافتراضية
echo 🔄 تفعيل البيئة الافتراضية...
call venv\Scripts\activate.bat

REM تثبيت المكتبات
echo 📦 تثبيت المكتبات المطلوبة...
pip install -r requirements.txt --quiet

REM تشغيل التطبيق
echo.
echo ✅ جاهز للتشغيل!
echo 🌐 سيعمل التطبيق على: http://localhost:5000
echo.
echo لإيقاف التطبيق اضغط: Ctrl + C
echo.
python app.py

pause

