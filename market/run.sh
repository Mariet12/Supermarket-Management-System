#!/bin/bash

echo "===================================="
echo "   نظام إدارة السوبر ماركت"
echo "===================================="
echo ""

# التحقق من وجود Python
if ! command -v python3 &> /dev/null; then
    echo "❌ Python3 غير مثبت!"
    echo "يرجى تثبيت Python 3.8 أو أحدث"
    exit 1
fi

# التحقق من وجود venv
if [ ! -d "venv" ]; then
    echo "📦 إنشاء البيئة الافتراضية..."
    python3 -m venv venv
    echo "✅ تم إنشاء البيئة الافتراضية"
    echo ""
fi

# تفعيل البيئة الافتراضية
echo "🔄 تفعيل البيئة الافتراضية..."
source venv/bin/activate

# تثبيت المكتبات
echo "📦 تثبيت المكتبات المطلوبة..."
pip install -r requirements.txt --quiet

# تشغيل التطبيق
echo ""
echo "✅ جاهز للتشغيل!"
echo "🌐 سيعمل التطبيق على: http://localhost:5000"
echo ""
echo "لإيقاف التطبيق اضغط: Ctrl + C"
echo ""
python3 app.py

