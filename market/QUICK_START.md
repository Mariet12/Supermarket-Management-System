# 🚀 دليل البدء السريع

## التشغيل في 3 خطوات

### 1️⃣ تثبيت MySQL وإنشاء قاعدة البيانات

```bash
# افتح MySQL
mysql -u root -p

# نفذ السكريبت
source schema.sql
```

### 2️⃣ إعداد الملفات

```bash
# انسخ ملف البيئة
copy .env.example .env

# عدل .env وأدخل بيانات MySQL
# MYSQL_PASSWORD=كلمة_مرور_mysql_الخاصة_بك
```

### 3️⃣ التشغيل

**Windows:**
```bash
run.bat
```

**Linux/Mac:**
```bash
chmod +x run.sh
./run.sh
```

## 🌐 الوصول

افتح المتصفح على: `http://localhost:5000`

**بيانات الدخول:**
- 👤 المستخدم: `admin`
- 🔑 كلمة المرور: `admin123`

## ⚡ إذا واجهت مشكلة

### المشكلة: `mysqlclient` لا يثبت

**Windows:**
```bash
pip install wheel
# حمل .whl من https://www.lfd.uci.edu/~gohlke/pythonlibs/#mysqlclient
pip install mysqlclient‑xxx.whl
```

**Linux:**
```bash
sudo apt-get install python3-dev default-libmysqlclient-dev build-essential
pip install mysqlclient
```

### المشكلة: خطأ في الاتصال بـ MySQL

1. تأكد من تشغيل MySQL Server
2. تحقق من بيانات `.env`
3. تأكد من وجود قاعدة البيانات `supermarket_db`

### المشكلة: Port 5000 محجوز

عدل `app.py` السطر الأخير:
```python
app.run(debug=True, host='0.0.0.0', port=5001)
```

## 📚 المزيد من المساعدة

- 📖 [التوثيق الكامل](README.md)
- 🔧 [دليل التثبيت التفصيلي](docs/INSTALLATION.md)
- 👤 [دليل المستخدم](docs/USER_GUIDE.md)

---

**🎉 استمتع بالنظام!**

