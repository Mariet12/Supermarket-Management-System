from flask import Flask, render_template, request, redirect, url_for, session, flash, jsonify
from flask_mysqldb import MySQL
from werkzeug.security import generate_password_hash, check_password_hash
from functools import wraps
from datetime import datetime, timedelta
import os
from config import Config

app = Flask(__name__)
app.config.from_object(Config)

# تكوين MySQL
mysql = MySQL(app)

# Decorator للتحقق من تسجيل الدخول
def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            flash('يرجى تسجيل الدخول أولاً', 'error')
            return redirect(url_for('login'))
        return f(*args, **kwargs)
    return decorated_function

# الصفحة الرئيسية - تحويل لتسجيل الدخول
@app.route('/')
def index():
    if 'user_id' in session:
        return redirect(url_for('dashboard'))
    return redirect(url_for('login'))

# تسجيل الدخول
@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        username = request.form.get('username')
        password = request.form.get('password')
        
        cur = mysql.connection.cursor()
        cur.execute("SELECT * FROM users WHERE username = %s", (username,))
        user = cur.fetchone()
        cur.close()
        
        if user and check_password_hash(user['password'], password):
            session['user_id'] = user['id']
            session['username'] = user['username']
            session['full_name'] = user['full_name']
            flash('تم تسجيل الدخول بنجاح', 'success')
            return redirect(url_for('dashboard'))
        else:
            flash('اسم المستخدم أو كلمة المرور غير صحيحة', 'error')
    
    return render_template('login.html')

# تسجيل الخروج
@app.route('/logout')
def logout():
    session.clear()
    flash('تم تسجيل الخروج بنجاح', 'success')
    return redirect(url_for('login'))

# لوحة التحكم
@app.route('/dashboard')
@login_required
def dashboard():
    cur = mysql.connection.cursor()
    
    # إحصائيات عامة
    cur.execute("SELECT COUNT(*) as count FROM products")
    products_count = cur.fetchone()['count']
    
    cur.execute("SELECT COUNT(*) as count FROM products WHERE quantity <= min_quantity")
    low_stock_count = cur.fetchone()['count']
    
    cur.execute("SELECT COUNT(*) as count FROM invoices WHERE DATE(created_at) = CURDATE()")
    today_invoices = cur.fetchone()['count']
    
    cur.execute("SELECT COALESCE(SUM(final_amount), 0) as total FROM invoices WHERE DATE(created_at) = CURDATE()")
    today_sales = cur.fetchone()['total']
    
    cur.execute("SELECT COALESCE(SUM(final_amount), 0) as total FROM invoices WHERE MONTH(created_at) = MONTH(CURDATE())")
    month_sales = cur.fetchone()['total']
    
    # أحدث الفواتير
    cur.execute("""
        SELECT id, invoice_number, final_amount, payment_method, created_at 
        FROM invoices 
        ORDER BY created_at DESC 
        LIMIT 5
    """)
    recent_invoices = cur.fetchall()
    
    # منتجات قليلة المخزون
    cur.execute("""
        SELECT p.name, p.quantity, p.min_quantity, c.name as category_name
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.quantity <= p.min_quantity
        ORDER BY p.quantity ASC
        LIMIT 5
    """)
    low_stock_products = cur.fetchall()
    
    # مبيعات آخر 7 أيام
    cur.execute("""
        SELECT DATE(created_at) as date, COALESCE(SUM(final_amount), 0) as total
        FROM invoices
        WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
        GROUP BY DATE(created_at)
        ORDER BY date ASC
    """)
    weekly_sales = cur.fetchall()
    
    cur.close()
    
    return render_template('dashboard.html',
                         products_count=products_count,
                         low_stock_count=low_stock_count,
                         today_invoices=today_invoices,
                         today_sales=float(today_sales),
                         month_sales=float(month_sales),
                         recent_invoices=recent_invoices,
                         low_stock_products=low_stock_products,
                         weekly_sales=weekly_sales)

# إدارة المنتجات
@app.route('/products')
@login_required
def products():
    search = request.args.get('search', '')
    category = request.args.get('category', '')
    
    cur = mysql.connection.cursor()
    
    query = """
        SELECT p.*, c.name as category_name
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE 1=1
    """
    params = []
    
    if search:
        query += " AND (p.name LIKE %s OR p.barcode LIKE %s)"
        params.extend([f'%{search}%', f'%{search}%'])
    
    if category:
        query += " AND p.category_id = %s"
        params.append(category)
    
    query += " ORDER BY p.created_at DESC"
    
    cur.execute(query, params)
    products = cur.fetchall()
    
    # جلب الفئات
    cur.execute("SELECT * FROM categories ORDER BY name")
    categories = cur.fetchall()
    
    cur.close()
    
    return render_template('products.html', products=products, categories=categories)

# إضافة منتج جديد
@app.route('/products/add', methods=['POST'])
@login_required
def add_product():
    try:
        name = request.form.get('name')
        barcode = request.form.get('barcode')
        category_id = request.form.get('category_id')
        price = request.form.get('price')
        cost_price = request.form.get('cost_price')
        quantity = request.form.get('quantity')
        min_quantity = request.form.get('min_quantity', 5)
        expiry_date = request.form.get('expiry_date')
        description = request.form.get('description')
        
        cur = mysql.connection.cursor()
        cur.execute("""
            INSERT INTO products (name, barcode, category_id, price, cost_price, quantity, min_quantity, expiry_date, description)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
        """, (name, barcode, category_id, price, cost_price, quantity, min_quantity, expiry_date if expiry_date else None, description))
        mysql.connection.commit()
        cur.close()
        
        flash('تمت إضافة المنتج بنجاح', 'success')
    except Exception as e:
        flash(f'حدث خطأ: {str(e)}', 'error')
    
    return redirect(url_for('products'))

# تحديث منتج
@app.route('/products/update/<int:id>', methods=['POST'])
@login_required
def update_product(id):
    try:
        name = request.form.get('name')
        barcode = request.form.get('barcode')
        category_id = request.form.get('category_id')
        price = request.form.get('price')
        cost_price = request.form.get('cost_price')
        quantity = request.form.get('quantity')
        min_quantity = request.form.get('min_quantity')
        expiry_date = request.form.get('expiry_date')
        description = request.form.get('description')
        
        cur = mysql.connection.cursor()
        cur.execute("""
            UPDATE products 
            SET name=%s, barcode=%s, category_id=%s, price=%s, cost_price=%s, 
                quantity=%s, min_quantity=%s, expiry_date=%s, description=%s
            WHERE id=%s
        """, (name, barcode, category_id, price, cost_price, quantity, min_quantity, 
              expiry_date if expiry_date else None, description, id))
        mysql.connection.commit()
        cur.close()
        
        flash('تم تحديث المنتج بنجاح', 'success')
    except Exception as e:
        flash(f'حدث خطأ: {str(e)}', 'error')
    
    return redirect(url_for('products'))

# حذف منتج
@app.route('/products/delete/<int:id>')
@login_required
def delete_product(id):
    try:
        cur = mysql.connection.cursor()
        cur.execute("DELETE FROM products WHERE id = %s", (id,))
        mysql.connection.commit()
        cur.close()
        
        flash('تم حذف المنتج بنجاح', 'success')
    except Exception as e:
        flash(f'حدث خطأ: {str(e)}', 'error')
    
    return redirect(url_for('products'))

# إدارة الفواتير
@app.route('/invoices')
@login_required
def invoices():
    search = request.args.get('search', '')
    date_from = request.args.get('date_from', '')
    date_to = request.args.get('date_to', '')
    
    cur = mysql.connection.cursor()
    
    query = "SELECT * FROM invoices WHERE 1=1"
    params = []
    
    if search:
        query += " AND (invoice_number LIKE %s OR customer_name LIKE %s)"
        params.extend([f'%{search}%', f'%{search}%'])
    
    if date_from:
        query += " AND DATE(created_at) >= %s"
        params.append(date_from)
    
    if date_to:
        query += " AND DATE(created_at) <= %s"
        params.append(date_to)
    
    query += " ORDER BY created_at DESC"
    
    cur.execute(query, params)
    invoices = cur.fetchall()
    cur.close()
    
    return render_template('invoices.html', invoices=invoices)

# إنشاء فاتورة جديدة
@app.route('/invoices/new')
@login_required
def new_invoice():
    cur = mysql.connection.cursor()
    cur.execute("SELECT * FROM products WHERE quantity > 0 ORDER BY name")
    products = cur.fetchall()
    cur.close()
    
    return render_template('new_invoice.html', products=products)

# حفظ فاتورة جديدة
@app.route('/invoices/save', methods=['POST'])
@login_required
def save_invoice():
    try:
        data = request.get_json()
        
        # توليد رقم فاتورة
        cur = mysql.connection.cursor()
        cur.execute("SELECT MAX(id) as max_id FROM invoices")
        result = cur.fetchone()
        next_id = (result['max_id'] or 0) + 1
        invoice_number = f"INV-{datetime.now().strftime('%Y%m%d')}-{next_id:04d}"
        
        # إدراج الفاتورة
        cur.execute("""
            INSERT INTO invoices (invoice_number, total_amount, tax_amount, discount_amount, 
                                final_amount, payment_method, customer_name, notes, user_id)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
        """, (invoice_number, data['total_amount'], data['tax_amount'], data['discount_amount'],
              data['final_amount'], data['payment_method'], data['customer_name'], 
              data['notes'], session['user_id']))
        
        invoice_id = cur.lastrowid
        
        # إدراج تفاصيل الفاتورة وتحديث المخزون
        for item in data['items']:
            cur.execute("""
                INSERT INTO invoice_items (invoice_id, product_id, product_name, quantity, unit_price, total_price)
                VALUES (%s, %s, %s, %s, %s, %s)
            """, (invoice_id, item['product_id'], item['product_name'], item['quantity'], 
                  item['unit_price'], item['total_price']))
            
            # تحديث كمية المنتج
            cur.execute("UPDATE products SET quantity = quantity - %s WHERE id = %s", 
                       (item['quantity'], item['product_id']))
        
        mysql.connection.commit()
        cur.close()
        
        return jsonify({'success': True, 'invoice_id': invoice_id, 'invoice_number': invoice_number})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})

# عرض تفاصيل الفاتورة
@app.route('/invoices/view/<int:id>')
@login_required
def view_invoice(id):
    cur = mysql.connection.cursor()
    
    cur.execute("SELECT * FROM invoices WHERE id = %s", (id,))
    invoice = cur.fetchone()
    
    if not invoice:
        flash('الفاتورة غير موجودة', 'error')
        return redirect(url_for('invoices'))
    
    cur.execute("SELECT * FROM invoice_items WHERE invoice_id = %s", (id,))
    items = cur.fetchall()
    
    cur.close()
    
    return render_template('view_invoice.html', invoice=invoice, items=items)

# الإعدادات
@app.route('/settings', methods=['GET', 'POST'])
@login_required
def settings():
    if request.method == 'POST':
        try:
            full_name = request.form.get('full_name')
            email = request.form.get('email')
            current_password = request.form.get('current_password')
            new_password = request.form.get('new_password')
            
            cur = mysql.connection.cursor()
            
            # تحديث الاسم والبريد
            cur.execute("UPDATE users SET full_name = %s, email = %s WHERE id = %s",
                       (full_name, email, session['user_id']))
            
            # تحديث كلمة المرور إذا تم إدخالها
            if current_password and new_password:
                cur.execute("SELECT password FROM users WHERE id = %s", (session['user_id'],))
                user = cur.fetchone()
                
                if check_password_hash(user['password'], current_password):
                    hashed_password = generate_password_hash(new_password)
                    cur.execute("UPDATE users SET password = %s WHERE id = %s",
                               (hashed_password, session['user_id']))
                    flash('تم تحديث كلمة المرور بنجاح', 'success')
                else:
                    flash('كلمة المرور الحالية غير صحيحة', 'error')
            
            mysql.connection.commit()
            cur.close()
            
            session['full_name'] = full_name
            flash('تم تحديث الإعدادات بنجاح', 'success')
        except Exception as e:
            flash(f'حدث خطأ: {str(e)}', 'error')
    
    cur = mysql.connection.cursor()
    cur.execute("SELECT * FROM users WHERE id = %s", (session['user_id'],))
    user = cur.fetchone()
    cur.close()
    
    return render_template('settings.html', user=user)

# API: البحث عن منتج بالباركود
@app.route('/api/product/search')
@login_required
def search_product():
    barcode = request.args.get('barcode', '')
    
    cur = mysql.connection.cursor()
    cur.execute("SELECT * FROM products WHERE barcode = %s AND quantity > 0", (barcode,))
    product = cur.fetchone()
    cur.close()
    
    if product:
        return jsonify({
            'success': True,
            'product': {
                'id': product['id'],
                'name': product['name'],
                'price': float(product['price']),
                'quantity': product['quantity']
            }
        })
    else:
        return jsonify({'success': False, 'error': 'المنتج غير موجود أو غير متوفر'})

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)

