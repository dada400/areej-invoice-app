import { useState } from 'react'
import './App.css'

export default function App() {
  const [page, setPage] = useState('الرئيسية')
  const [products, setProducts] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('mypos_products')) || []
    } catch {
      return []
    }
  })

  const [search, setSearch] = useState('')

  const [customers, setCustomers] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('mypos_customers')) || []
    } catch {
      return []
    }
  })

  const [customerForm, setCustomerForm] = useState({
    name: '',
    phone: '',
    address: ''
  })

  const [sales, setSales] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('mypos_sales')) || []
    } catch {
      return []
    }
  })

  const [saleProduct, setSaleProduct] = useState('')
  const [saleQuantity, setSaleQuantity] = useState(1)
  const [salePaid, setSalePaid] = useState('')
  const [saleCustomer, setSaleCustomer] = useState('')
  const [viewCustomerHistory, setViewCustomerHistory] = useState(null)
  const [paymentInputs, setPaymentInputs] = useState({})

  const [expenses, setExpenses] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('mypos_expenses')) || [];
    } catch {
      return [];
    }
  });

  const [cashDate, setCashDate] = useState(() => {
    const d = new Date();
    return d.getFullYear() + '-' +
      String(d.getMonth() + 1).padStart(2, '0') + '-' +
      String(d.getDate()).padStart(2, '0');
  });

  function getDateKey(value) {
    const digits = String(value || '').replace(/[٠-٩]/g,
      d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    );
    const match = digits.match(/(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{4})/);
    if (!match) return '';
    return match[3] + '-' + match[2].padStart(2, '0') +
      '-' + match[1].padStart(2, '0');
  }

  const [expenseForm, setExpenseForm] = useState({
    description: '',
    amount: ''
  });

  const [form, setForm] = useState({
    name: '',
    worker: '',
    barcode: '',
    category: '',
    buy: '',
    sell: '',
    quantity: ''
  })

  function addExpense(e) {
    e.preventDefault();

    const description = expenseForm.description.trim();
    const amount = Number(expenseForm.amount);

    if (!description) {
      alert('أدخل وصف المصروف');
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      alert('أدخل مبلغاً صحيحاً أكبر من صفر');
      return;
    }

    const newExpense = {
      id: Date.now(),
      description,
      amount,
      date: new Date().toLocaleString('ar-MA'),
      dateKey: new Date().getFullYear() + '-' +
        String(new Date().getMonth() + 1).padStart(2, '0') + '-' +
        String(new Date().getDate()).padStart(2, '0')
    };

    const updatedExpenses = [newExpense, ...expenses];
    setExpenses(updatedExpenses);
    localStorage.setItem('mypos_expenses', JSON.stringify(updatedExpenses));

    setExpenseForm({ description: '', amount: '' });
    alert('تم تسجيل المصروف بنجاح');
  }

  function registerSalePayment(saleId) {
    const sale = sales.find(item => item.id === saleId);
    if (!sale) return;

    if (sale.paid === undefined || sale.remaining === undefined) {
      alert('بيانات الأداء لهذه العملية القديمة غير متوفرة');
      return;
    }

    const amount = Number(paymentInputs[saleId]);

    if (!Number.isFinite(amount) || amount <= 0) {
      alert('أدخل مبلغاً صحيحاً أكبر من صفر');
      return;
    }

    if (amount > Number(sale.remaining)) {
      alert('المبلغ أكبر من الباقي');
      return;
    }

    const updatedSales = sales.map(item => {
      if (item.id !== saleId) return item;

      return {
        ...item,
        paid: Number(item.paid) + amount,
        remaining: Number(item.remaining) - amount,
        payments: [
          ...(item.payments || []),
          {
            amount,
            date: new Date().toLocaleString('ar-MA'),
            dateKey: new Date().getFullYear() + '-' +
              String(new Date().getMonth() + 1).padStart(2, '0') + '-' +
              String(new Date().getDate()).padStart(2, '0')
          }
        ]
      };
    });

    setSales(updatedSales);
    localStorage.setItem('mypos_sales', JSON.stringify(updatedSales));
    setPaymentInputs(prev => ({ ...prev, [saleId]: '' }));
    alert('تم تسجيل الدفعة بنجاح');
  }

  function addCustomer(e) {
    e.preventDefault()
    if (!customerForm.name.trim()) {
      alert('أدخل اسم الزبون')
      return
    }
    const updated = [...customers, {
      id: Date.now(),
      name: customerForm.name.trim(),
      phone: customerForm.phone.trim(),
      address: customerForm.address.trim()
    }]
    setCustomers(updated)
    localStorage.setItem('mypos_customers', JSON.stringify(updated))
    setCustomerForm({ name: '', phone: '', address: '' })
    alert('تمت إضافة الزبون بنجاح')
  }

  function editCustomer(customer) {
    const name = prompt('اسم الزبون:', customer.name)
    if (name === null || !name.trim()) return
    const phone = prompt('رقم الهاتف:', customer.phone)
    if (phone === null) return
    const address = prompt('العنوان:', customer.address)
    if (address === null) return
    const updated = customers.map(c => c.id === customer.id
      ? { ...c, name: name.trim(), phone: phone.trim(), address: address.trim() }
      : c)
    setCustomers(updated)
    localStorage.setItem('mypos_customers', JSON.stringify(updated))
    alert('تم تعديل معلومات الزبون')
  }

  function deleteCustomer(id) {
    if (!confirm('واش متأكد من حذف هاد الزبون؟')) return
    const updated = customers.filter(c => c.id !== id)
    setCustomers(updated)
    localStorage.setItem('mypos_customers', JSON.stringify(updated))
    alert('تم حذف الزبون')
  }

  function addProduct(e) {
    e.preventDefault()
    if (!form.name || form.sell === '' || form.quantity === '') {
      alert('يرجى إدخال اسم المنتج وثمن البيع والكمية')
      return
    }

    const updated = [...products, {
      ...form,
      id: Date.now(),
      buy: Number(form.buy || 0),
      sell: Number(form.sell),
      quantity: Number(form.quantity)
    }]

    setProducts(updated)
    localStorage.setItem('mypos_products', JSON.stringify(updated))
    setForm({
      name: '',
      barcode: '',
      category: '',
      buy: '',
      sell: '',
      quantity: ''
    })
    alert('تمت إضافة المنتج بنجاح')
  }

  function completeSale(e) {
    e.preventDefault();
    const product = products.find(p => String(p.id) === String(saleProduct));
    const quantity = Number(saleQuantity);

    if (!product) {
      alert('اختار المنتج أولاً');
      return;
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      alert('أدخل كمية صحيحة');
      return;
    }
    if (quantity > Number(product.quantity)) {
      alert('الكمية المطلوبة غير متوفرة في المخزون');
      return;
    }

    const total = Number(product.sell) * quantity;
    const paidAmount = Number(salePaid || 0);

    if (!Number.isFinite(paidAmount) || paidAmount < 0) {
      alert('أدخل مبلغاً صحيحاً');
      return;
    }

    if (paidAmount > total) {
      alert('المبلغ المؤدى لا يمكن أن يتجاوز ثمن البيع');
      return;
    }

    const updatedProducts = products.map(p =>
      p.id === product.id
        ? {...p, quantity: Number(p.quantity) - quantity}
        : p
    );
    const selectedCustomer = customers.find(
      c => String(c.id) === String(saleCustomer)
    );

    const newSale = {
      customerId: selectedCustomer ? selectedCustomer.id : null,
      customerName: selectedCustomer ? selectedCustomer.name : 'زبون نقدي',
      customerPhone: selectedCustomer ? selectedCustomer.phone : '',

      id: Date.now(),
      productName: product.name,
      quantity,
      unitPrice: Number(product.sell),
      total,
      paid: paidAmount,
      remaining: total - paidAmount,
      payments: paidAmount > 0 ? [{
        amount: paidAmount,
        date: new Date().toLocaleString('ar-MA'),
        dateKey: new Date().getFullYear() + '-' +
          String(new Date().getMonth() + 1).padStart(2, '0') + '-' +
          String(new Date().getDate()).padStart(2, '0')
      }] : [],
      date: new Date().toLocaleString('ar-MA')
    };
    const updatedSales = [newSale, ...sales];

    setProducts(updatedProducts);
    setSales(updatedSales);
    localStorage.setItem('mypos_products', JSON.stringify(updatedProducts));
    localStorage.setItem('mypos_sales', JSON.stringify(updatedSales));
    setSaleProduct('');
    setSaleQuantity(1);
    setSaleCustomer('');
    setSalePaid('');
    alert('تم تسجيل البيع بنجاح. المجموع: ' + total + ' DH');
  }


  function printSale(sale) {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('اسمح بفتح النوافذ المنبثقة للطباعة');
      return;
    }

    const safe = value => String(value ?? '').replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;',
      '"': '&quot;', "'": '&#39;'
    }[c]));

    const html =
      '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="UTF-8">' +
      '<title>فاتورة البيع</title><style>' +
      'body{font-family:Arial;padding:25px;color:#222}' +
      '.invoice{max-width:600px;margin:auto;border:1px solid #ccc;padding:25px}' +
      'h1,h2{text-align:center;color:#a77b24}' +
      'table{width:100%;border-collapse:collapse;margin-top:25px}' +
      'td{border:1px solid #ccc;padding:12px}' +
      '.total{text-align:center;font-size:24px;font-weight:bold;margin-top:25px}' +
      '.thanks{text-align:center;margin-top:35px}' +
      '</style></head><body><div class="invoice">' +
      '<h1>مجوهرات أريج</h1><h2>فاتورة البيع</h2>' +
      '<p>رقم الفاتورة: ' + safe(sale.id) + '</p>' +
      '<p>التاريخ: ' + safe(sale.date) + '</p>' +
      '<p>الزبون: ' + safe(sale.customerName || 'زبون نقدي') + '</p>' +
      '<p>الهاتف: ' + safe(sale.customerPhone || 'غير مسجل') + '</p>' +
      '<table><tr><td>المنتج</td><td>' + safe(sale.productName) + '</td></tr>' +
      '<tr><td>الكمية</td><td>' + safe(sale.quantity) + '</td></tr>' +
      '<tr><td>ثمن الوحدة</td><td>' + safe(sale.unitPrice) + ' DH</td></tr></table>' +
      '<div class="total">المجموع: ' + safe(sale.total) + ' DH</div>' +
      '<p class="thanks">شكراً لثقتكم بنا</p></div></body></html>';

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  }


  function printCustomerStatement(customer) {
    const printWindow = window.open('', '_blank');

    if (!printWindow) {
      alert('اسمح بفتح النوافذ المنبثقة للطباعة');
      return;
    }

    const safe = value => String(value ?? '').replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;',
      '"': '&quot;', "'": '&#39;'
    }[c]));

    const customerSales = sales.filter(sale =>
      sale.customerId != null
        ? String(sale.customerId) === String(customer.id)
        : sale.customerName === customer.name &&
          sale.customerPhone === (customer.phone || '')
    );

    const knownSales = customerSales.filter(
      sale => sale.paid !== undefined && sale.remaining !== undefined
    );

    const total = customerSales.reduce(
      (sum, sale) => sum + Number(sale.total || 0), 0
    );

    const totalPaid = knownSales.reduce(
      (sum, sale) => sum + Number(sale.paid || 0), 0
    );

    const totalRemaining = knownSales.reduce(
      (sum, sale) => sum + Number(sale.remaining || 0), 0
    );

    const rows = customerSales.map(sale => {
      const payments = (sale.payments || []).map((payment, index) =>
        '<p>دفعة ' + (index + 1) + ': ' +
        safe(Number(payment.amount).toFixed(2)) + ' DH - ' +
        safe(payment.date) + '</p>'
      ).join('');

      const paymentInfo = sale.paid !== undefined && sale.remaining !== undefined
        ? '<p>المؤدى: ' + safe(Number(sale.paid).toFixed(2)) +
          ' DH</p><p>الباقي: ' +
          safe(Number(sale.remaining).toFixed(2)) + ' DH</p>' +
          '<div>' + (payments || '<p>لا توجد دفعات مسجلة</p>') + '</div>'
        : '<p>بيانات الأداء غير متوفرة لهذه العملية القديمة</p>';

      return '<tr><td>' + safe(sale.productName) +
        '</td><td>' + safe(sale.quantity) +
        '</td><td>' + safe(sale.total) + ' DH</td>' +
        '<td>' + paymentInfo + '</td><td>' +
        safe(sale.date) + '</td></tr>';
    }).join('');

    const html =
      '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="UTF-8">' +
      '<title>كشف حساب الزبون</title><style>' +
      'body{font-family:Arial;padding:20px;color:#222}' +
      'h1,h2{text-align:center;color:#a77b24}' +
      'table{width:100%;border-collapse:collapse;margin-top:20px}' +
      'th,td{border:1px solid #ccc;padding:9px;text-align:right}' +
      'th{background:#f5edda}' +
      '.summary{border:1px solid #ccc;padding:15px;margin-top:20px}' +
      '@media print{button{display:none}}' +
      '</style></head><body>' +
      '<h1>مجوهرات أريج</h1><h2>كشف حساب الزبون</h2>' +
      '<p>اسم الزبون: ' + safe(customer.name) + '</p>' +
      '<p>رقم الهاتف: ' + safe(customer.phone || 'غير مسجل') + '</p>' +
      '<p>تاريخ الكشف: ' + safe(new Date().toLocaleString('ar-MA')) + '</p>' +
      '<div class="summary">' +
      '<p>عدد العمليات: ' + customerSales.length + '</p>' +
      '<p>مجموع المشتريات: ' + total.toFixed(2) + ' DH</p>' +
      '<p>مجموع المؤدى المسجل: ' + totalPaid.toFixed(2) + ' DH</p>' +
      '<p>مجموع الباقي المسجل: ' + totalRemaining.toFixed(2) + ' DH</p>' +
      '<p>عمليات قديمة بدون بيانات أداء: ' +
      (customerSales.length - knownSales.length) + '</p></div>' +
      '<table><thead><tr><th>المنتج</th><th>الكمية</th>' +
      '<th>المجموع</th><th>الأداء والدفعات</th><th>التاريخ</th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table>' +
      '<p style="text-align:center;margin-top:30px">شكراً لثقتكم بنا</p>' +
      '</body></html>';

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  }

  const pages = ['الرئيسية', 'المبيعات', 'المنتجات', 'الزبائن', 'المخزون', 'الصندوق', 'التقارير']

  const dailySales = sales.filter(sale =>
    (Array.isArray(sale.payments) ? sale.payments : []).some(payment =>
      (payment.dateKey || getDateKey(payment.date)) === cashDate
    )
  );

  const dailyExpenses = expenses.filter(expense =>
    (expense.dateKey || getDateKey(expense.date)) === cashDate
  );

  const totalIncome = sales.reduce((sum, sale) => {
    const payments = Array.isArray(sale.payments) ? sale.payments : [];
    return sum + payments.reduce((paymentSum, payment) => {
      const amount = Number(payment.amount);
      return paymentSum +
        ((payment.dateKey || getDateKey(payment.date)) === cashDate &&
        Number.isFinite(amount) && amount > 0 ? amount : 0);
    }, 0);
  }, 0);

  const totalExpenses = dailyExpenses.reduce(
    (sum, expense) => sum + Number(expense.amount || 0), 0
  );

  const cashBalance = totalIncome - totalExpenses;

  return (
    <div dir="rtl" className="app-shell">
      <header>
        <h1>مجوهرات أريج</h1>
        <p style={{fontSize:"12px", margin:"3px 0", opacity:0.7}}>نظام إدارة المتجر</p>
      </header>

      <div className="app-layout">
      <nav className="sidebar">
        {pages.map(item => (
          <button
            key={item}
            className={page === item ? 'active' : ''}
            onClick={() => setPage(item)}
          >
            {item}
          </button>
        ))}
      </nav>
      <main className="main-panel">
        <h2>{page}</h2>

        {page === 'الرئيسية' && (
          <section className="dashboard-welcome">
            <h3>مرحبا بك في مجوهرات أريج ✨</h3>
            <p>تدبير متجرك أصبح أسهل وأجمل</p>
            <div className="dashboard-cards">
              <article className="dashboard-card">
                <span>💎</span>
                <h3>عدد المنتجات</h3>
                <strong>{products.length}</strong>
              </article>
              <article className="dashboard-card">
                <span>👥</span>
                <h3>عدد الزبائن</h3>
                <strong>{customers.length}</strong>
              </article>
              <article className="dashboard-card">
                <span>💰</span>
                <h3>مجموع المداخيل</h3>
                <strong>{totalIncome.toFixed(2)} DH</strong>
              </article>
              <article className="dashboard-card">
                <span>🏆</span>
                <h3>رصيد الصندوق</h3>
                <strong>{cashBalance.toFixed(2)} DH</strong>
              </article>
            </div>
            <p>العملة: الدرهم المغربي DH</p>
          </section>
        )}

        {page === 'المنتجات' && (
          <>
            <section>
              <h3>إضافة منتج جديد</h3>
              <form onSubmit={addProduct}>
                <input placeholder="اسم المنتج" value={form.name}
                  onChange={e => setForm({...form, name:e.target.value})} />

                <input placeholder="اسم العامل" value={form.worker} onChange={e => setForm({...form, worker:e.target.value})} />

                <input placeholder="الباركود" value={form.barcode}
                  onChange={e => setForm({...form, barcode:e.target.value})} />

                <input placeholder="الفئة" value={form.category}
                  onChange={e => setForm({...form, category:e.target.value})} />

                <input type="number" step="0.01" placeholder="ثمن الشراء DH"
                  value={form.buy}
                  onChange={e => setForm({...form, buy:e.target.value})} />

                <input type="number" step="0.01" placeholder="ثمن البيع DH"
                  value={form.sell}
                  onChange={e => setForm({...form, sell:e.target.value})} />

                <input type="number" min="0" step="1" placeholder="الكمية"
                  value={form.quantity}
                  onChange={e => setForm({...form, quantity:e.target.value})} />

                <button className="primary" type="submit">حفظ المنتج</button>
              </form>
            </section>

            <section>
              <input placeholder="ابحث عن منتج بالاسم" value={search} onChange={e => setSearch(e.target.value)} />
              <h3>قائمة المنتجات ({products.length})</h3>
              {products.length === 0 ? <p>لا توجد منتجات بعد.</p> :
                products.filter(p => p.name.toLowerCase().includes(search.toLowerCase())).map(p => (
                  <article key={p.id}>
                    <h3>{p.name}</h3>
                    <p>اسم العامل: {p.worker || "غير محدد"}</p>
                    <p>الباركود: {p.barcode || 'غير محدد'}</p>
                    <p>الفئة: {p.category || 'غير محددة'}</p>
                    <p>الشراء: {p.buy} DH</p>
                    <p>البيع: {p.sell} DH</p>
                    <p>الكمية: {p.quantity}</p>
                    <button type="button" onClick={() => {
                      const name = prompt('اسم المنتج:', p.name);
                      if (name === null || !name.trim()) return;
                      const worker = prompt('اسم العامل:', p.worker || '');
                      if (worker === null) return;
                      const barcode = prompt('الباركود:', p.barcode || '');
                      if (barcode === null) return;
                      const category = prompt('الفئة:', p.category || '');
                      if (category === null) return;
                      const buy = prompt('ثمن الشراء DH:', p.buy);
                      if (buy === null || buy.trim() === '' || isNaN(Number(buy))) return;
                      const sell = prompt('ثمن البيع DH:', p.sell);
                      if (sell === null || sell.trim() === '' || isNaN(Number(sell))) return;
                      const quantity = prompt('الكمية:', p.quantity);
                      if (quantity === null || quantity.trim() === '' || isNaN(Number(quantity))) return;
                      const updated = products.map(item =>
                        item.id === p.id ? {...item, name:name.trim(), worker, barcode, category, buy:Number(buy), sell:Number(sell), quantity:Number(quantity)} : item
                      );
                      setProducts(updated);
                      localStorage.setItem('mypos_products', JSON.stringify(updated));
                      alert('تم تعديل المنتج بنجاح');
                    }}>تعديل جميع المعلومات</button>
                    <button type="button" onClick={() => {
                      if (!confirm('واش متأكد أنك باغي تحذف هاد المنتج؟')) return;
                      const updated = products.filter(item => item.id !== p.id);
                      setProducts(updated);
                      localStorage.setItem('mypos_products', JSON.stringify(updated));
                      alert('تم حذف المنتج بنجاح');
                    }}>حذف المنتج</button>
                  </article>
                ))
              }
            </section>
          </>
        )}

        {page === 'المخزون' && (
          <section>
            <h3>المخزون</h3>
            {products.map(p => (
              <p key={p.id}>{p.name} — الكمية: {p.quantity}</p>
            ))}
          </section>
        )}

        {page !== 'الرئيسية' && page !== 'المنتجات' && page !== 'المخزون' && (
          <section>
            {page === 'المبيعات' ? (
              <>
                <h3>تسجيل عملية بيع جديدة</h3>
                <form onSubmit={completeSale}>
                  <label>اختار الزبون:</label>
                  <select
                    value={saleCustomer}
                    onChange={e => setSaleCustomer(e.target.value)}
                  >
                    <option value="">-- زبون نقدي بدون تسجيل --</option>
                    {customers.map(c => (
                      <option key={c.id} value={String(c.id)}>
                        {c.name} - {c.phone}
                      </option>
                    ))}
                  </select>

                  <label>اختار المنتج:</label>
                  <select
                    value={saleProduct}
                    onChange={e => setSaleProduct(e.target.value)}
                    required
                  >
                    <option value="">-- اختار المنتج --</option>
                    {products.map(p => (
                      <option key={p.id} value={String(p.id)}>
                        {p.name} - {p.sell} DH - المتوفر: {p.quantity}
                      </option>
                    ))}
                  </select>

                  <label>الكمية:</label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={saleQuantity}
                    onChange={e => setSaleQuantity(e.target.value)}
                    required
                  />

                  <p>
                    المجموع:
                    {(() => {
                      const p = products.find(item => String(item.id) === String(saleProduct));
                      return p ? Number(p.sell) * Number(saleQuantity || 0) : 0;
                    })()} DH
                  </p>

                  <label>المبلغ المؤدى (DH):</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={salePaid}
                    onChange={e => setSalePaid(e.target.value)}
                    placeholder="أدخل المبلغ المؤدى"
                  />

                  <p>
                    الباقي:
                    {Math.max(0, (() => {
                      const p = products.find(item => String(item.id) === String(saleProduct));
                      const total = p ? Number(p.sell) * Number(saleQuantity || 0) : 0;
                      return total - Number(salePaid || 0);
                    })()).toFixed(2)} DH
                  </p>

                  <button type="submit">تأكيد البيع</button>
                </form>

                <h3>سجل المبيعات</h3>
                {sales.length === 0 ? <p>لا توجد مبيعات بعد.</p> :
                  sales.map(sale => (
                    <article key={sale.id}>
                      <p>المنتج: {sale.productName}</p>
                      <p>الكمية: {sale.quantity}</p>
                      <p>ثمن الوحدة: {sale.unitPrice} DH</p>
                      <p>المجموع: {sale.total} DH</p>
                      {sale.paid !== undefined && sale.remaining !== undefined ? (
                        <>
                          <p>المبلغ المؤدى: {Number(sale.paid).toFixed(2)} DH</p>
                          <p>الباقي: {Number(sale.remaining).toFixed(2)} DH</p>
                          {sale.remaining > 0 && (
                            <>
                              <label>دفعة جديدة (DH):</label>
                              <input
                                type="number"
                                min="0.01"
                                step="0.01"
                                value={paymentInputs[sale.id] || ''}
                                onChange={e => setPaymentInputs(prev => ({
                                  ...prev,
                                  [sale.id]: e.target.value
                                }))}
                                placeholder="أدخل مبلغ الدفعة"
                              />
                              <button type="button" onClick={() => registerSalePayment(sale.id)}>
                                تسجيل الدفعة
                              </button>
                            </>
                          )}
                          {sale.remaining === 0 && <p>تم تسديد المبلغ كاملاً</p>}
                        </>
                      ) : (
                        <p>بيانات الأداء غير متوفرة لهذه العملية القديمة.</p>
                      )}
                      <p>التاريخ: {sale.date}</p>
                      <button type="button" onClick={() => printSale(sale)}>طباعة الفاتورة</button>
                    </article>
                  ))
                }
              </>
            ) : page === 'الزبائن' ? (
              <>
                <h3>إضافة زبون جديد</h3>
                <form onSubmit={addCustomer}>
                  <label>اسم الزبون:</label>
                  <input value={customerForm.name}
                    onChange={e => setCustomerForm({ ...customerForm, name: e.target.value })}
                    placeholder="اسم الزبون" required />
                  <label>رقم الهاتف:</label>
                  <input type="tel" value={customerForm.phone}
                    onChange={e => setCustomerForm({ ...customerForm, phone: e.target.value })}
                    placeholder="رقم الهاتف" />
                  <label>العنوان:</label>
                  <input value={customerForm.address}
                    onChange={e => setCustomerForm({ ...customerForm, address: e.target.value })}
                    placeholder="العنوان" />
                  <button type="submit">إضافة الزبون</button>
                </form>
                <h3>قائمة الزبائن ({customers.length})</h3>
                {customers.length === 0 ? <p>لا يوجد زبائن مسجلون بعد.</p> :
                  customers.map(customer => (
                    <article key={customer.id}>
                      <p>الاسم: {customer.name}</p>
                      <p>الهاتف: {customer.phone || 'غير مسجل'}</p>
                      <p>العنوان: {customer.address || 'غير مسجل'}</p>
                      <button type="button" onClick={() => editCustomer(customer)}>تعديل</button>
                      <button type="button" onClick={() => setViewCustomerHistory(customer)}>سجل المشتريات</button>
                      <button type="button" onClick={() => deleteCustomer(customer.id)}>حذف</button>
                    </article>
                  ))
                }
              </>
            ) : page === 'الصندوق' ? (
              <>
                <section>
                  <h3>ملخص الصندوق</h3>
                  <label>اختر تاريخ الصندوق:</label>
                  <input
                    type="date"
                    value={cashDate}
                    onChange={e => setCashDate(e.target.value)}
                  />
                  <p>مجموع المداخيل: {totalIncome.toFixed(2)} DH</p>
                  <p>مجموع المصاريف: {totalExpenses.toFixed(2)} DH</p>
                  <h3>الرصيد الحالي: {cashBalance.toFixed(2)} DH</h3>
                </section>

                <section>
                  <h3>تسجيل مصروف جديد</h3>
                  <form onSubmit={addExpense}>
                    <input
                      placeholder="وصف المصروف"
                      value={expenseForm.description}
                      onChange={e => setExpenseForm({
                        ...expenseForm,
                        description: e.target.value
                      })}
                      required
                    />
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      placeholder="المبلغ DH"
                      value={expenseForm.amount}
                      onChange={e => setExpenseForm({
                        ...expenseForm,
                        amount: e.target.value
                      })}
                      required
                    />
                    <button type="submit">حفظ المصروف</button>
                  </form>
                </section>

                <section>
                  <h3>مداخيل المبيعات والدفعات</h3>
                  {sales.flatMap(sale =>
                    (Array.isArray(sale.payments) ? sale.payments : [])
                      .filter(payment =>
                        (payment.dateKey || getDateKey(payment.date)) === cashDate
                      )
                      .map((payment, index) => ({
                      id: String(sale.id) + '-' + index,
                      productName: sale.productName,
                      amount: Number(payment.amount),
                      date: payment.date
                    }))
                  ).length === 0 ? (
                    <p>لا توجد دفعات مسجلة بعد.</p>
                  ) : sales.flatMap(sale =>
                    (Array.isArray(sale.payments) ? sale.payments : [])
                      .filter(payment =>
                        (payment.dateKey || getDateKey(payment.date)) === cashDate
                      )
                      .map((payment, index) => ({
                      id: String(sale.id) + '-' + index,
                      productName: sale.productName,
                      amount: Number(payment.amount),
                      date: payment.date
                    }))
                  ).map(movement => (
                    <article key={movement.id}>
                      <p>مدخول من بيع: {movement.productName}</p>
                      <p>المبلغ: {movement.amount.toFixed(2)} DH</p>
                      <p>التاريخ: {movement.date}</p>
                    </article>
                  ))}
                </section>

                <section>
                  <h3>سجل المصاريف</h3>
                  {dailyExpenses.length === 0 ? (
                    <p>لا توجد مصاريف مسجلة.</p>
                  ) : dailyExpenses.map(expense => (
                    <article key={expense.id}>
                      <p>الوصف: {expense.description}</p>
                      <p>المبلغ: {Number(expense.amount).toFixed(2)} DH</p>
                      <p>التاريخ: {expense.date}</p>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm('هل تريد حذف هذا المصروف؟')) {
                            const updatedExpenses = expenses.filter(
                              item => item.id !== expense.id
                            );
                            setExpenses(updatedExpenses);
                            localStorage.setItem(
                              'mypos_expenses',
                              JSON.stringify(updatedExpenses)
                            );
                          }
                        }}
                      >
                        حذف المصروف
                      </button>
                    </article>
                  ))}
                </section>
              </>
            ) : (
              <p>سنقوم بتطوير هذا القسم في المرحلة المقبلة.</p>
            )}
          </section>
        )}
      </main>

      {viewCustomerHistory && (
        <section>
          <h2>سجل مشتريات الزبون</h2>
          <h3>{viewCustomerHistory.name}</h3>

          {(() => {
            const customerSales = sales.filter(sale =>
              sale.customerId != null
                ? String(sale.customerId) === String(viewCustomerHistory.id)
                : sale.customerName === viewCustomerHistory.name &&
                  sale.customerPhone === (viewCustomerHistory.phone || '')
            );

            const total = customerSales.reduce(
              (sum, sale) => sum + Number(sale.total || 0), 0
            );

            const salesWithPaymentData = customerSales.filter(
              sale => sale.paid !== undefined && sale.remaining !== undefined
            );

            const totalPaid = salesWithPaymentData.reduce(
              (sum, sale) => sum + Number(sale.paid || 0), 0
            );

            const totalRemaining = salesWithPaymentData.reduce(
              (sum, sale) => sum + Number(sale.remaining || 0), 0
            );

            const oldSalesCount = customerSales.length - salesWithPaymentData.length;

            return (
              <>
                <p>عدد العمليات: {customerSales.length}</p>
                <p>مجموع المشتريات: {total.toFixed(2)} DH</p>
                <p>مجموع المؤدى: {totalPaid.toFixed(2)} DH</p>
                <p>مجموع الباقي المسجل: {totalRemaining.toFixed(2)} DH</p>
                {oldSalesCount > 0 && (
                  <p>عمليات قديمة بدون بيانات أداء: {oldSalesCount}</p>
                )}

                {customerSales.length === 0 ? (
                  <p>لا توجد مشتريات مسجلة لهذا الزبون.</p>
                ) : customerSales.map(sale => (
                  <article key={sale.id}>
                    <p>المنتج: {sale.productName}</p>
                    <p>الكمية: {sale.quantity}</p>
                    <p>ثمن الوحدة: {sale.unitPrice} DH</p>
                    <p>المجموع: {sale.total} DH</p>

                    {sale.paid !== undefined && sale.remaining !== undefined ? (
                      <>
                        <p>المؤدى: {Number(sale.paid).toFixed(2)} DH</p>
                        <p>الباقي: {Number(sale.remaining).toFixed(2)} DH</p>
                        <p>تفاصيل الدفعات:</p>
                        {sale.payments && sale.payments.length > 0 ? (
                          sale.payments.map((payment, index) => (
                            <p key={index}>
                              دفعة {index + 1}: {Number(payment.amount).toFixed(2)} DH
                              - {payment.date}
                            </p>
                          ))
                        ) : (
                          <p>لم يتم تسجيل أي دفعة.</p>
                        )}
                      </>
                    ) : (
                      <p>بيانات الأداء غير متوفرة لهذه العملية القديمة.</p>
                    )}

                    <p>التاريخ: {sale.date}</p>
                  </article>
                ))}
              </>
            );
          })()}

          <button type="button" onClick={() => printCustomerStatement(viewCustomerHistory)}>
            طباعة كشف الحساب
          </button>
          <button type="button" onClick={() => setViewCustomerHistory(null)}>
            إغلاق السجل
          </button>
        </section>
      )}

    </div>
</div>
  )
}
