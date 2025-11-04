# دليل التثبيت التفصيلي

## المتطلبات الأساسية

### 1. تثبيت Python

#### Windows
1. حمّل Python من [python.org](https://www.python.org/downloads/)
2. اختر إصدار 3.8 أو أحدث
3. أثناء التثبيت، تأكد من تفعيل "Add Python to PATH"

#### Linux (Ubuntu/Debian)
```bash
sudo apt update
sudo apt install python3 python3-pip python3-venv
```

#### macOS
```bash
brew install python3
```

### 2. تثبيت MySQL

#### Windows
1. حمّل MySQL من [dev.mysql.com](https://dev.mysql.com/downloads/installer/)
2. شغّل المثبت واختر "Developer Default"
3. اتبع التعليمات وحدد كلمة مرور لـ root

#### Linux
```bash
sudo apt update
sudo apt install mysql-server
sudo mysql_secure_installation
```

#### macOS
```bash
brew install mysql
brew services start mysql
```

### 3. تثبيت أدوات إضافية (Windows)

لتثبيت `mysqlclient` على Windows، قد تحتاج:
- Microsoft C++ Build Tools
- أو تحميل wheel مباشرة من [PyPI](https://pypi.org/project/mysqlclient/#files)

## تثبيت المشروع

### الطريقة 1: التثبيت السريع (موصى به)

#### Windows
```bash
# 1. فك ضغط المشروع
# 2. افتح PowerShell أو CMD في مجلد المشروع
# 3. شغل السكريبت
run.bat
```

#### Linux/Mac
```bash
# 1. فك ضغط المشروع
# 2. افتح Terminal في مجلد المشروع
# 3. أعط صلاحيات التنفيذ
chmod +x run.sh
# 4. شغل السكريبت
./run.sh
```

### الطريقة 2: التثبيت اليدوي

#### 1. إنشاء البيئة الافتراضية
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# Linux/Mac
python3 -m venv venv
source venv/bin/activate
```

#### 2. تثبيت المكتبات
```bash
pip install -r requirements.txt
```

**ملاحظة للـ Windows:** إذا واجهت مشكلة مع `mysqlclient`:
```bash
# جرب هذا الأمر أولاً
pip install mysqlclient

# إذا فشل، حمّل wheel مباشرة
pip install mysqlclient‑1.4.6‑cp39‑cp39‑win_amd64.whl
```

#### 3. إعداد قاعدة البيانات

**الطريقة الأولى: من Terminal**
```bash
# الدخول إلى MySQL
mysql -u root -p

# داخل MySQL
source schema.sql;
# أو في Windows
\. schema.sql
```

**الطريقة الثانية: باستخدام MySQL Workbench**
1. افتح MySQL Workbench
2. اتصل بالخادم المحلي
3. اذهب إلى File > Run SQL Script
4. اختر ملف `schema.sql`
5. اضغط Run

**الطريقة الثالثة: باستخدام phpMyAdmin**
1. افتح phpMyAdmin
2. اذهب إلى Import
3. اختر ملف `schema.sql`
4. اضغط Go

#### 4. إعداد ملف البيئة

أنشئ ملف `.env`:
```bash
# Windows
copy .env.example .env

# Linux/Mac
cp .env.example .env
```

عدّل ملف `.env`:
```env
SECRET_KEY=اختر-مفتاح-سري-قوي-هنا
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=كلمة-مرور-mysql-الخاصة-بك
MYSQL_DB=supermarket_db
```

#### 5. تشغيل التطبيق
```bash
python app.py
```

افتح المتصفح على: `http://localhost:5000`

## التحقق من التثبيت

### 1. اختبار الاتصال بقاعدة البيانات
```python
python -c "import MySQLdb; print('MySQL OK')"
```

### 2. اختبار Flask
```python
python -c "import flask; print('Flask OK')"
```

### 3. تشغيل سكريبت الإعداد
```bash
python install.py
```

## حل المشاكل الشائعة

### مشكلة: `mysqlclient` لا يثبت
**الحل:**
```bash
# Windows: ثبت Build Tools من
https://visualstudio.microsoft.com/downloads/#build-tools-for-visual-studio-2019

# أو استخدم PyMySQL بديلاً
pip install pymysql
```

ثم عدّل `app.py`:
```python
import pymysql
pymysql.install_as_MySQLdb()
```

### مشكلة: خطأ في الاتصال بـ MySQL
**الحل:**
1. تأكد من تشغيل MySQL Server
2. تحقق من بيانات `.env`
3. تأكد من وجود قاعدة البيانات

```bash
# التحقق من MySQL
mysql -u root -p -e "SHOW DATABASES;"
```

### مشكلة: Port 5000 محجوز
**الحل:** عدّل `app.py` في السطر الأخير:
```python
app.run(debug=True, host='0.0.0.0', port=5001)  # استخدم port مختلف
```

### مشكلة: أخطاء في العربية
**الحل:**
1. تأكد من encoding UTF-8
2. تحقق من collation في MySQL:
```sql
ALTER DATABASE supermarket_db 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;
```

## التشغيل في الإنتاج

لا تستخدم Flask development server في الإنتاج!

### استخدام Gunicorn (Linux/Mac)
```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### استخدام Waitress (Windows)
```bash
pip install waitress
waitress-serve --host 0.0.0.0 --port 5000 app:app
```

## النسخ الاحتياطي

### نسخ قاعدة البيانات
```bash
mysqldump -u root -p supermarket_db > backup.sql
```

### استعادة النسخة الاحتياطية
```bash
mysql -u root -p supermarket_db < backup.sql
```

## تحديث المشروع

```bash
# سحب آخر التحديثات
git pull origin main

# تحديث المكتبات
pip install -r requirements.txt --upgrade

# تحديث قاعدة البيانات (إن وُجدت تحديثات)
mysql -u root -p supermarket_db < migrations/update.sql
```

---

لأي مشاكل أخرى، يرجى فتح Issue في المشروع.

