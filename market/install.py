"""
سكريبت مساعد لإعداد النظام
"""
import os
import sys

def create_env_file():
    """إنشاء ملف .env إذا لم يكن موجوداً"""
    if not os.path.exists('.env'):
        print("📝 إنشاء ملف .env...")
        with open('.env', 'w', encoding='utf-8') as f:
            f.write("""SECRET_KEY=change-this-secret-key-in-production
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=
MYSQL_DB=supermarket_db
""")
        print("✅ تم إنشاء ملف .env")
        print("⚠️  يرجى تعديل ملف .env وإدخال بيانات MySQL الخاصة بك")
        return False
    else:
        print("✅ ملف .env موجود")
        return True

def check_requirements():
    """التحقق من المكتبات المطلوبة"""
    print("\n📦 التحقق من المكتبات المطلوبة...")
    try:
        import flask
        print("✅ Flask مثبت")
    except ImportError:
        print("❌ Flask غير مثبت")
        return False
    
    try:
        import MySQLdb
        print("✅ MySQLdb مثبت")
    except ImportError:
        print("❌ MySQLdb غير مثبت")
        return False
    
    try:
        from dotenv import load_dotenv
        print("✅ python-dotenv مثبت")
    except ImportError:
        print("❌ python-dotenv غير مثبت")
        return False
    
    return True

def create_admin_user():
    """إنشاء المستخدم الافتراضي"""
    print("\n👤 إعداد المستخدم الافتراضي...")
    from werkzeug.security import generate_password_hash
    
    password = 'admin123'
    hashed = generate_password_hash(password)
    
    print(f"✅ تم توليد كلمة المرور المشفرة")
    print(f"   اسم المستخدم: admin")
    print(f"   كلمة المرور: {password}")
    print(f"\n   استخدم هذا Hash في ملف schema.sql:")
    print(f"   '{hashed}'")

def main():
    print("="*60)
    print("  🛒 نظام إدارة السوبر ماركت - سكريبت الإعداد")
    print("="*60)
    
    # إنشاء ملف .env
    env_exists = create_env_file()
    
    # التحقق من المكتبات
    if not check_requirements():
        print("\n❌ يرجى تثبيت المكتبات المطلوبة:")
        print("   pip install -r requirements.txt")
        sys.exit(1)
    
    # إنشاء المستخدم الافتراضي
    try:
        create_admin_user()
    except ImportError:
        print("⚠️  تخطي توليد كلمة المرور (werkzeug غير مثبت)")
    
    print("\n" + "="*60)
    print("✅ الإعداد الأولي مكتمل!")
    print("="*60)
    
    if not env_exists:
        print("\n📋 الخطوات التالية:")
        print("1. عدل ملف .env وأدخل بيانات MySQL")
        print("2. قم بتشغيل MySQL واستورد ملف schema.sql")
        print("3. شغل التطبيق: python app.py")
    else:
        print("\n📋 الخطوة التالية:")
        print("   شغل التطبيق: python app.py")
    
    print("\n💡 بيانات الدخول الافتراضية:")
    print("   المستخدم: admin")
    print("   كلمة المرور: admin123")
    print("\n")

if __name__ == '__main__':
    main()

