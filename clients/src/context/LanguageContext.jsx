import { useEffect } from "react";
import i18next from "i18next";
import {
  I18nextProvider,
  initReactI18next,
  useTranslation,
} from "react-i18next";
const STORAGE_KEY = "stockly-language";

const arabicTranslations = {
  "Inventory management for small businesses.":
    "إدارة المخزون للشركات الصغيرة.",
  "Stockly home": "الصفحة الرئيسية لـ Stockly",
  Footer: "التذييل",
  "Loading...": "جارٍ التحميل...",
  "404 - Page Not Found": "404 - الصفحة غير موجودة",
  "Stockly · Lost in the woods": "Stockly · تائه في الغابة",
  "Daily sales": "المبيعات اليومية",
  "Peak:": "أعلى قيمة:",
  "Completed sales chart for the last 30 days":
    "مخطط المبيعات المكتملة خلال آخر 30 يومًا",
  "Inventory quantity by category": "كمية المخزون حسب الفئة",
  Stock: "المخزون",
  units: "وحدات",
  "Low-stock products compared with their reorder levels":
    "المنتجات منخفضة المخزون مقارنةً بحدود إعادة الطلب",
  Sales: "المبيعات",
  "Stock levels": "مستويات المخزون",
  "Sample data": "بيانات نموذجية",
  "Stock movement history": "سجل حركة المخزون",
  "A running log of every recorded stock change.":
    "سجل مستمر لكل تغيير مسجل في المخزون.",
  "Loading stock history": "جارٍ تحميل سجل المخزون",
  "Unable to load stock history": "تعذر تحميل سجل المخزون",
  Reason: "السبب",
  Change: "التغيير",
  "Stock after": "المخزون بعد التعديل",
  "Unknown product": "منتج غير معروف",
  "No stock movements have been recorded yet.":
    "لم يتم تسجيل أي حركة مخزون حتى الآن.",
  "Reorder attention needed": "يتطلب الاهتمام بإعادة الطلب",
  "Reorder at": "يُعاد طلبه عند",
  Action: "الإجراء",
  "Filter by stock status": "التصفية حسب حالة المخزون",
  "Choose a category": "اختر فئة",
  "No supplier": "لا يوجد مورد",
  "Sales in this period": "المبيعات خلال هذه الفترة",
  "Completed and cancelled sales, newest first.":
    "المبيعات المكتملة والملغاة، الأحدث أولًا.",
  Items: "العناصر",
  "Hide password": "إخفاء كلمة المرور",
  "Show password": "إظهار كلمة المرور",
  "Your new password must contain at least 6 characters.":
    "يجب أن تحتوي كلمة المرور الجديدة على 6 أحرف على الأقل.",
  "The new passwords do not match.": "كلمتا المرور الجديدتان غير متطابقتين.",
  "Choose a password different from your current password.":
    "اختر كلمة مرور مختلفة عن كلمة المرور الحالية.",
  "Password changed. Please sign in again.":
    "تم تغيير كلمة المرور. يرجى تسجيل الدخول مرة أخرى.",
  "Unable to change your password.": "تعذر تغيير كلمة المرور.",
  "Protect your Stockly account and manage your password.":
    "حافظ على أمان حسابك في Stockly وأدر كلمة المرور.",
  "Change password": "تغيير كلمة المرور",
  "Use a strong password that you do not use elsewhere.":
    "استخدم كلمة مرور قوية لا تستخدمها في مكان آخر.",
  "Current password": "كلمة المرور الحالية",
  "New password": "كلمة المرور الجديدة",
  "Use at least 6 characters. A longer, unique password is recommended.":
    "استخدم 6 أحرف على الأقل. يُنصح بكلمة مرور أطول وفريدة.",
  "Changing your password signs you out so you can sign in again with your new credentials.":
    "سيؤدي تغيير كلمة المرور إلى تسجيل خروجك حتى تتمكن من تسجيل الدخول مجددًا ببيانات الاعتماد الجديدة.",
  "Update password": "تحديث كلمة المرور",
  "Sign out": "تسجيل الخروج",
  "Session security": "أمان الجلسة",
  "Stockly uses short-lived access tokens and a refresh-token cookie to maintain your session.":
    "يستخدم Stockly رموز وصول قصيرة العمر وملف تعريف ارتباط لتحديث الجلسة للحفاظ على تسجيل دخولك.",
  "Create sales order": "إنشاء طلب بيع",
  "Customer name": "اسم العميل",
  "Customer phone": "هاتف العميل",
  "e.g. Omar Hassan": "مثال: عمر حسن",
  "e.g. +20 100 123 4567": "مثال: +20 100 123 4567",
  "Add item": "إضافة عنصر",
  "Choose a product": "اختر منتجًا",
  available: "متاح",
  Qty: "الكمية",
  "Line total": "إجمالي السطر",
  "Payment method": "طريقة الدفع",
  Cash: "نقدًا",
  Card: "بطاقة",
  "Bank transfer": "تحويل بنكي",
  Discount: "الخصم",
  "Paid amount": "المبلغ المدفوع",
  Paid: "مدفوع",
  Subtotal: "المجموع الفرعي",
  "Creating...": "جارٍ الإنشاء...",
  "Complete sale": "إتمام عملية البيع",
  "Choose a product for every row.": "اختر منتجًا لكل صف.",
  "Enter a whole quantity greater than zero.": "أدخل كمية صحيحة أكبر من صفر.",
  "Each product can only be added once.":
    "لا يمكن إضافة كل منتج سوى مرة واحدة.",
  "One of the quantities exceeds the available stock.":
    "تتجاوز إحدى الكميات المخزون المتاح.",
  "Discount must be between zero and the subtotal.":
    "يجب أن يكون الخصم بين صفر والمجموع الفرعي.",
  "Paid amount must be at least": "يجب ألا يقل المبلغ المدفوع عن",
  "Sale completed": "تم إتمام عملية البيع",
  "Sale order cancelled": "تم إلغاء طلب البيع",
  "Create sales and track completed or cancelled orders.":
    "أنشئ مبيعات وتابع الطلبات المكتملة أو الملغاة.",
  "Create sale": "إنشاء عملية بيع",
  "Search sales orders": "البحث في طلبات البيع",
  "Search invoice or customer": "البحث بالفاتورة أو العميل",
  "Filter sales status": "تصفية حالة المبيعات",
  orders: "طلبات",
  "No sales orders yet": "لا توجد طلبات بيع بعد",
  "Create your first sales order to update inventory automatically.":
    "أنشئ أول طلب بيع لتحديث المخزون تلقائيًا.",
  Customer: "العميل",
  "Walk-in customer": "عميل مباشر",
  Print: "طباعة",
  "Keep sale": "الاحتفاظ بعملية البيع",
  "Cancel sale": "إلغاء عملية البيع",
  "Cancel this sale?": "هل تريد إلغاء هذه العملية؟",
  Cancelling: "جارٍ الإلغاء",
  "Confirm cancel": "تأكيد الإلغاء",
  Payment: "الدفع",
  cash: "نقدًا",
  card: "بطاقة",
  bank_transfer: "تحويل بنكي",
  Receipt: "إيصال",
  "Inventory & Sales": "المخزون والمبيعات",
  Amount: "المبلغ",
  "Thank you for your purchase": "شكرًا لك على الشراء",
  "Marking as read": "جارٍ وضع علامة مقروء",
  "Mark all as read": "وضع علامة مقروءة على الكل",
  "No notifications": "لا توجد إشعارات",
  New: "جديد",
  View: "عرض",
  Clear: "مسح",
  All: "الكل",
  Low: "منخفض",
  Apply: "تطبيق",
  Sort: "ترتيب",
  Ascending: "تصاعدي",
  Descending: "تنازلي",
  Retry: "إعادة المحاولة",
  Close: "إغلاق",
  Loading: "جارٍ التحميل",
  Previous: "السابق",
  Next: "التالي",
  Page: "صفحة",
  of: "من",
  Rows: "صفوف",
  "No data available": "لا توجد بيانات متاحة",
  "An unexpected error occurred.": "حدث خطأ غير متوقع.",
  "View details": "عرض التفاصيل",
  Back: "رجوع",
  "Not found": "غير موجود",
  "The page you are looking for does not exist.":
    "الصفحة التي تبحث عنها غير موجودة.",
  "Switch language to Arabic": "التبديل إلى العربية",
  "Switch language to English": "التبديل إلى الإنجليزية",
  "Dashboard navigation": "التنقل في لوحة التحكم",
  "Welcome back to Stockly": "مرحبًا بعودتك إلى Stockly",
  Email: "البريد الإلكتروني",
  "Enter your email": "أدخل بريدك الإلكتروني",
  Password: "كلمة المرور",
  "Enter your password": "أدخل كلمة المرور",
  "Forgot password?": "هل نسيت كلمة المرور؟",
  "New to Stockly?": "هل أنت جديد في Stockly؟",
  "Create an account": "إنشاء حساب",
  "Total products": "إجمالي المنتجات",
  "Inventory value": "قيمة المخزون",
  "Low-stock items": "منتجات منخفضة المخزون",
  "Sales, last 30 days": "المبيعات خلال آخر 30 يومًا",
  "At cost, all active products": "بالتكلفة، لجميع المنتجات النشطة",
  "At or below reorder level": "عند حد إعادة الطلب أو أقل",
  "Stock health and sales at a glance.": "ملخص حالة المخزون والمبيعات.",
  "Live stock health and sales at a glance.": "حالة المخزون والمبيعات مباشرةً.",
  "Inventory and sales summary": "ملخص المخزون والمبيعات",
  "Sales and stock charts": "مخططات المبيعات والمخزون",
  "Sales over time": "المبيعات بمرور الوقت",
  "Completed sales will appear here as orders are recorded.":
    "ستظهر المبيعات المكتملة هنا عند تسجيل الطلبات.",
  "Stock by category": "المخزون حسب الفئة",
  "Stock levels will appear here when products are added.":
    "ستظهر مستويات المخزون هنا عند إضافة المنتجات.",
  "There are no low-stock products to show.":
    "لا توجد منتجات منخفضة المخزون لعرضها.",
  "View inventory": "عرض المخزون",
  "Recent sales": "المبيعات الأخيرة",
  "Completed and cancelled sales will appear here.":
    "ستظهر هنا المبيعات المكتملة والملغاة.",
  "View all sales": "عرض جميع المبيعات",
  Invoice: "الفاتورة",
  Total: "الإجمالي",
  Status: "الحالة",
  Date: "التاريخ",
  Cancelled: "ملغاة",
  Completed: "مكتملة",
  "Search name or SKU": "البحث بالاسم أو رمز المنتج",
  "Filter by category": "التصفية حسب الفئة",
  "All categories": "جميع الفئات",
  "Filter by status": "التصفية حسب الحالة",
  Active: "نشط",
  Archived: "مؤرشف",
  "Active and archived": "النشطة والمؤرشفة",
  "Filter by stock": "التصفية حسب المخزون",
  "All stock": "كل المخزون",
  "In stock": "متوفر",
  "Low stock": "مخزون منخفض",
  "Out of stock": "نفد المخزون",
  "Sort products": "ترتيب المنتجات",
  "Newest first": "الأحدث أولًا",
  "Oldest first": "الأقدم أولًا",
  "Name A to Z": "الاسم من أ إلى ي",
  "Name Z to A": "الاسم من ي إلى أ",
  "Price, low to high": "السعر من الأقل إلى الأعلى",
  "Price, high to low": "السعر من الأعلى إلى الأقل",
  "Stock, low to high": "المخزون من الأقل إلى الأعلى",
  "Stock, high to low": "المخزون من الأعلى إلى الأقل",
  Product: "المنتج",
  Category: "الفئة",
  Price: "السعر",
  Actions: "الإجراءات",
  Edit: "تعديل",
  Restore: "استعادة",
  Archive: "أرشفة",
  "Everything you sell, with price and stock at a glance.":
    "كل ما تبيعه مع عرض سريع للأسعار والمخزون.",
  "Add product": "إضافة منتج",
  "No products match these filters": "لا توجد منتجات تطابق عوامل التصفية",
  "Try a different search or clear the filters.":
    "جرّب بحثًا مختلفًا أو امسح عوامل التصفية.",
  "Clear filters": "مسح عوامل التصفية",
  "No products yet": "لا توجد منتجات بعد",
  "Add your first product to start tracking stock.":
    "أضف منتجك الأول لبدء تتبع المخزون.",
  "Edit product": "تعديل المنتج",
  "Archive product": "أرشفة المنتج",
  Cancel: "إلغاء",
  "Group your products so they're easier to find and report on.":
    "نظّم منتجاتك لتسهيل العثور عليها وإعداد التقارير عنها.",
  "Add category": "إضافة فئة",
  "Loading categories...": "جارٍ تحميل الفئات...",
  "Try again": "حاول مرة أخرى",
  "Edit category": "تعديل الفئة",
  "Category added": "تمت إضافة الفئة",
  "Category updated": "تم تحديث الفئة",
  "Category deleted": "تم حذف الفئة",
  Name: "الاسم",
  Description: "الوصف",
  Delete: "حذف",
  "No description": "لا يوجد وصف",
  "Stock management": "إدارة المخزون",
  "Keep your stock in check. Review availability, catch low-stock items, and log every adjustment.":
    "تابع مخزونك، وراجع التوفر، واكتشف المنتجات منخفضة المخزون، وسجّل كل تعديل.",
  "Adjust stock": "تعديل المخزون",
  "Loading inventory": "جارٍ تحميل المخزون",
  "Unable to load inventory": "تعذر تحميل المخزون",
  "No products to track yet": "لا توجد منتجات لتتبعها بعد",
  "Add products first, then manage their stock here.":
    "أضف المنتجات أولًا، ثم أدر مخزونها هنا.",
  "Go to Products": "الانتقال إلى المنتجات",
  "Stock updated for": "تم تحديث مخزون",
  "Manage the people and companies that supply your products.":
    "إدارة الأفراد والشركات الذين يزودونك بالمنتجات.",
  "Add supplier": "إضافة مورد",
  "Search suppliers": "البحث عن الموردين",
  Inactive: "غير نشط",
  Supplier: "المورد",
  Contact: "جهة الاتصال",
  "Email / Phone": "البريد الإلكتروني / الهاتف",
  "No suppliers match these filters": "لا يوجد موردون يطابقون عوامل التصفية",
  "No suppliers yet": "لا يوجد موردون بعد",
  "Try a different search or status.": "جرّب بحثًا أو حالة مختلفة.",
  "Add your first supplier to connect it with products.":
    "أضف أول مورد لربطه بالمنتجات.",
  "Supplier name": "اسم المورد",
  "Contact person": "الشخص المسؤول",
  Phone: "الهاتف",
  Address: "العنوان",
  "Save changes": "حفظ التغييرات",
  "Saving...": "جارٍ الحفظ...",
  "Delete supplier": "حذف المورد",
  "Edit supplier": "تعديل المورد",
  "Supplier added": "تمت إضافة المورد",
  "Supplier updated": "تم تحديث المورد",
  "Supplier deleted": "تم حذف المورد",
  "Sales performance for the dates you choose.":
    "أداء المبيعات للفترة التي تختارها.",
  "Unable to load the report": "تعذر تحميل التقرير",
  "Loading report": "جارٍ تحميل التقرير",
  "No sales in this period": "لا توجد مبيعات خلال هذه الفترة",
  "Try a wider date range. Sales appear here as soon as they are recorded.":
    "جرّب فترة زمنية أطول. ستظهر المبيعات هنا فور تسجيلها.",
  "Choose both a start and an end date.":
    "يرجى اختيار تاريخي البداية والنهاية.",
  "The start date must be on or before the end date.":
    "يجب أن يكون تاريخ البداية قبل تاريخ النهاية أو مساويًا له.",
  Overview: "نظرة عامة",
  Products: "المنتجات",
  Categories: "الفئات",
  Suppliers: "الموردون",
  "Sales Orders": "طلبات البيع",
  Inventory: "المخزون",
  Reports: "التقارير",
  Settings: "الإعدادات",
  "Stockly Overview": "نظرة عامة على Stockly",
  "Go to Overview": "الانتقال إلى النظرة العامة",
  "INVENTORY MANAGER": "إدارة المخزون",
  Main: "القائمة الرئيسية",
  "Log in": "تسجيل الدخول",
  Register: "إنشاء حساب",
  "New Order": "طلب جديد",
  "Open account settings": "فتح إعدادات الحساب",
  Account: "الحساب",
  User: "مستخدم",
  "Account management": "إدارة الحساب",
  "Manage your profile, notifications, and account security.":
    "إدارة ملفك الشخصي وإشعاراتك وأمان حسابك.",
  "My Profile": "ملفي الشخصي",
  Notifications: "الإشعارات",
  Security: "الأمان",
  "Personal information and profile picture": "المعلومات الشخصية والصورة",
  "Verify a new email address": "التحقق من عنوان بريد إلكتروني جديد",
  "Email Verification": "التحقق من البريد الإلكتروني",
  "Manage your account information and preferences.":
    "إدارة معلومات حسابك وتفضيلاتك.",
  "Personal settings": "الإعدادات الشخصية",
  "Choose which updates you want to receive.":
    "اختر التحديثات التي ترغب في تلقيها.",
  "Low-stock alerts": "تنبيهات انخفاض المخزون",
  "Get notified when products reach their reorder level.":
    "احصل على إشعار عند وصول المنتجات إلى حد إعادة الطلب.",
  "Stock activity": "حركة المخزون",
  "Get notified when stock is added, removed, or adjusted.":
    "احصل على إشعار عند إضافة المخزون أو إزالته أو تعديله.",
  "Sales activity": "حركة المبيعات",
  "Get notified when a sale is completed or cancelled.":
    "احصل على إشعار عند إتمام عملية بيع أو إلغائها.",
  "Product activity": "نشاط المنتجات",
  "Get notified when products are created, updated, archived, or restored.":
    "احصل على إشعار عند إنشاء المنتجات أو تحديثها أو أرشفتها أو استعادتها.",
  "Unable to load notification preferences.": "تعذر تحميل تفضيلات الإشعارات.",
  "Notification preferences saved.": "تم حفظ تفضيلات الإشعارات.",
  "Unable to save this preference.": "تعذر حفظ هذا التفضيل.",
  "Loading preferences...": "جارٍ تحميل التفضيلات...",
  "Notification preferences": "تفضيلات الإشعارات",
  "First Name": "الاسم الأول",
  "Last Name": "اسم العائلة",
  "Confirm Password": "تأكيد كلمة المرور",
  "Enter your first name": "أدخل اسمك الأول",
  "Enter your last name": "أدخل اسم العائلة",
  "Confirm your password": "أدخل كلمة المرور للتأكيد",
  "Create a new account": "إنشاء حساب جديد",
  "Already have an account?": "لديك حساب بالفعل؟",
  "Enter a valid email address": "أدخل عنوان بريد إلكتروني صالحًا",
  "Password must be at least 6 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character":
    "يجب أن تتكون كلمة المرور من 6 أحرف على الأقل، وأن تتضمن حرفًا كبيرًا وحرفًا صغيرًا ورقمًا ورمزًا خاصًا.",
  "Passwords do not match": "كلمتا المرور غير متطابقتين",
  "Get a one-time code by email":
    "احصل على رمز لمرة واحدة عبر البريد الإلكتروني",
  "Send or resend reset code": "إرسال رمز إعادة التعيين أو إعادة إرساله",
  "Six-digit code": "الرمز المكوّن من ستة أرقام",
  "Reset password": "إعادة تعيين كلمة المرور",
  "Continue to login": "المتابعة إلى تسجيل الدخول",
  "Remembered it?": "تذكرت كلمة المرور؟",
  "Verify your email": "تحقق من بريدك الإلكتروني",
  "Enter the code sent to your inbox": "أدخل الرمز المرسل إلى بريدك الوارد",
  "Send or resend verification code": "إرسال رمز التحقق أو إعادة إرساله",
  "Verify email": "تحقق من البريد الإلكتروني",
  "Email verified successfully. You can now log in.":
    "تم التحقق من البريد الإلكتروني بنجاح. يمكنك الآن تسجيل الدخول.",
  "A verification code was sent to {{email}}.":
    "تم إرسال رمز التحقق إلى {{email}}.",
  "If this address needs verification, a code will be sent.":
    "إذا كان هذا العنوان بحاجة إلى التحقق، فسيتم إرسال رمز إليه.",
  "If an account exists for this address, a reset code will be sent.":
    "إذا كان هناك حساب مرتبط بهذا العنوان، فسيتم إرسال رمز لإعادة التعيين.",
  "Email delivery is not configured. Please contact the administrator.":
    "لم يتم إعداد إرسال البريد الإلكتروني. يرجى التواصل مع المسؤول.",
  "Unable to send the verification email. Please try again later.":
    "تعذر إرسال رسالة التحقق. يرجى المحاولة لاحقًا.",
  "Unable to send the password reset email. Please try again later.":
    "تعذر إرسال رسالة إعادة تعيين كلمة المرور. يرجى المحاولة لاحقًا.",
  "Please wait before requesting another verification code.":
    "يرجى الانتظار قبل طلب رمز تحقق آخر.",
  "Invalid or expired verification code.":
    "رمز التحقق غير صالح أو انتهت صلاحيته.",
  "This email address is already verified.":
    "تم التحقق من عنوان البريد الإلكتروني هذا بالفعل.",
  "Verification code expired. Request a new one.":
    "انتهت صلاحية رمز التحقق. اطلب رمزًا جديدًا.",
  "Too many incorrect attempts. Request a new code.":
    "تجاوزت عدد المحاولات الخاطئة. اطلب رمزًا جديدًا.",
  "Incorrect verification code.": "رمز التحقق غير صحيح.",
  "Invalid or expired password reset code.":
    "رمز إعادة تعيين كلمة المرور غير صالح أو منتهي الصلاحية.",
  "Password reset code expired. Request a new one.":
    "انتهت صلاحية رمز إعادة تعيين كلمة المرور. اطلب رمزًا جديدًا.",
  "Incorrect password reset code.": "رمز إعادة تعيين كلمة المرور غير صحيح.",
  "Password reset successfully. You can now log in.":
    "تمت إعادة تعيين كلمة المرور بنجاح. يمكنك الآن تسجيل الدخول.",
  "Invalid email or password": "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
  "Cannot reach the server. Please check your connection and try again.":
    "تعذر الاتصال بالخادم. تحقق من اتصالك وحاول مرة أخرى.",
  "Something went wrong. Please try again.":
    "حدث خطأ ما. يرجى المحاولة مرة أخرى.",
  "Confirm new password": "تأكيد كلمة المرور الجديدة",
  "Page Not Found": "الصفحة غير موجودة",
  "Search categories": "البحث عن الفئات",
  "Delete category": "حذف الفئة",
  Pagination: "التنقل بين الصفحات",
  "Peak: {{amount}}": "أعلى قيمة: {{amount}}",
  "Close notifications": "إغلاق الإشعارات",
  "Stock you can trust": "مخزون يمكنك الاعتماد عليه",
  "Sales and receipts": "المبيعات والإيصالات",
  "Categories and suppliers": "الفئات والموردون",
  "Dashboard and reports": "لوحة التحكم والتقارير",
  "Loading sales chart": "جارٍ تحميل مخطط المبيعات",
  "Loading stock categories": "جارٍ تحميل فئات المخزون",
  "Loading stock chart": "جارٍ تحميل مخطط المخزون",
  "Inventory and sales details": "تفاصيل المخزون والمبيعات",
  "Loading low-stock products": "جارٍ تحميل المنتجات منخفضة المخزون",
  "Loading recent sales": "جارٍ تحميل المبيعات الأخيرة",
  "Loading products": "جارٍ تحميل المنتجات",
  "Your full name": "اسمك الكامل",
  "Units sold": "الوحدات المباعة",
  "Across completed sales": "ضمن المبيعات المكتملة",
  "Report summary": "ملخص التقرير",
  "Revenue and sales by day": "الإيرادات والمبيعات حسب اليوم",
  "Top products": "أفضل المنتجات",
  "Inventory summary": "ملخص المخزون",
  "Stock you can manage": "مخزون يمكنك إدارته",
  "Manage your stock": "إدارة مخزونك",
  "Filter supplier status": "تصفية حالة المورد",
  "Line total: {{amount}}": "إجمالي السطر: {{amount}}",
  "Paid: {{amount}}": "المدفوع: {{amount}}",
  "Cancel sales order": "إلغاء طلب البيع",
  "Cancelling...": "جارٍ الإلغاء...",
  "Close stock adjustment": "إغلاق تعديل المخزون",
  Adjustment: "التعديل",
  Quantity: "الكمية",
  "Enter units": "أدخل الكمية",
  "e.g. Supplier delivery or damaged goods":
    "مثال: توريد من المورد أو بضاعة تالفة",
  "On hand": "الكمية المتاحة",
  "Search products": "البحث عن المنتجات",
  "All products are above their reorder levels":
    "جميع المنتجات أعلى من حدود إعادة الطلب",
  "{{number}} item needs replenishment":
    "عدد العناصر التي تحتاج إلى إعادة التزويد: {{number}}",
  "{{number}} items need replenishment":
    "عدد العناصر التي تحتاج إلى إعادة التزويد: {{number}}",
  "{{name}} ({{quantity}} left)": "{{name}} (المتبقي {{quantity}})",
  "Adjust stock for {{name}}": "تعديل مخزون {{name}}",
  Adjust: "تعديل",
  "No products match these filters.": "لا توجد منتجات تطابق عوامل التصفية هذه.",
  "All statuses": "كل الحالات",
  SKU: "رمز المنتج",
  "Receipt {{invoice}}": "إيصال {{invoice}}",
  "Product {{number}}": "المنتج {{number}}",
  "Quantity {{number}}": "الكمية {{number}}",
  "Remove item {{number}}": "إزالة العنصر {{number}}",
  "Paid amount must be at least {{amount}}.":
    "يجب ألا يقل المبلغ المدفوع عن {{amount}}.",
  "Cancel {{invoice}}? The sold quantities will be returned to inventory.":
    "هل تريد إلغاء {{invoice}}؟ ستتم إعادة الكميات المباعة إلى المخزون.",
  "Unread notifications: {{number}}": "الإشعارات غير المقروءة: {{number}}",
  "You're all caught up. No notifications yet.": "لا توجد إشعارات جديدة.",
  "Mark as read": "وضع علامة مقروء",
  "Unable to update notification.": "تعذر تحديث الإشعار.",
  "Unable to update notifications.": "تعذر تحديث الإشعارات.",
  "Unable to load notifications.": "تعذر تحميل الإشعارات.",
  "Enter a whole number greater than zero.": "أدخل عددًا صحيحًا أكبر من صفر.",
  "Add a reason for this stock movement.": "أضف سببًا لحركة المخزون هذه.",
  "Only {{quantity}} units are available to remove.":
    "لا يتوفر سوى {{quantity}} وحدة للإزالة.",
  "The resulting stock quantity is too large.":
    "كمية المخزون الناتجة كبيرة جدًا.",
  "Add stock": "إضافة إلى المخزون",
  "Remove stock": "إزالة من المخزون",
  "Save adjustment": "حفظ التعديل",
  "Stock, sales and suppliers, in one calm place":
    "المخزون والمبيعات والموردون، في مكان واحد منظم",
  "Everything a small shop does every day, without the spreadsheet.":
    "كل ما يحتاجه المتجر الصغير يوميًا، دون الحاجة إلى جداول البيانات.",
  "Adjust stock with a reason. Every change is written to a history, so you can see who changed what and when.":
    "عدّل المخزون مع ذكر السبب. يُسجّل كل تغيير لتعرف من غيّر ماذا ومتى.",
  "Record a sale, print the receipt, and get stopped automatically when there isn’t enough stock.":
    "سجّل عملية بيع واطبع الإيصال، وسيتم منع البيع تلقائيًا عند عدم كفاية المخزون.",
  "Create, edit, archive and restore. Search, filter and sort without leaving the page.":
    "أنشئ المنتجات وعدّلها وأرشفها واستعدها، وابحث وصفِّ ورتّب دون مغادرة الصفحة.",
  "Group products and link each one to the supplier who provides it.":
    "جمّع المنتجات واربط كل منتج بالمورد الذي يوفّره.",
  "See low stock, recent sales and revenue for any date range.":
    "تابع المخزون المنخفض والمبيعات الأخيرة والإيرادات لأي فترة زمنية.",
  "Supplier delivery": "توريد من المورد",
  "Damaged goods": "بضائع تالفة",
  "Private by default: every page sits behind a sign-in.":
    "الخصوصية مفعّلة افتراضيًا: تتطلب جميع الصفحات تسجيل الدخول.",
  "See what needs attention before your customers do":
    "اكتشف ما يحتاج إلى اهتمام قبل أن يلاحظه عملاؤك",
  "Green, amber and red always mean the same thing, and every status has a label too.":
    "للألوان الأخضر والعنبري والأحمر دلالات ثابتة، ولكل حالة وصف واضح.",
  "Low-stock warnings based on each product’s reorder level":
    "تنبيهات انخفاض المخزون وفقًا لحد إعادة الطلب لكل منتج",
  "A full history of every stock movement": "سجل كامل لكل حركة مخزون",
  "Sales are blocked when there isn’t enough stock":
    "يُمنع البيع عند عدم كفاية المخزون",
  "Cancelling a sale puts the units back":
    "إلغاء عملية البيع يعيد الوحدات إلى المخزون",
  "{{quantity}} on hand": "المتوفر: {{quantity}}",
  "Sales, 30 days": "المبيعات خلال 30 يومًا",
  "4 left": "المتبقي 4",
  "0 left": "المتبقي 0",
  "7 left": "المتبقي 7",
  "Sale INV-1042 completed": "اكتملت عملية البيع INV-1042",
  "Oat Milk 1L is running low": "أوشك حليب الشوفان 1 لتر على النفاد",
  "Orders: {{number}}": "عدد الطلبات: {{number}}",
  "Showing {{from}}–{{to}} of {{total}}": "عرض {{from}}–{{to}} من {{total}}",
  "Page {{page}} of {{totalPages}}": "الصفحة {{page}} من {{totalPages}}",
  "Loading {{label}}": "جارٍ تحميل {{label}}",
  "Across {{number}} categories": "ضمن {{number}} فئة",
  "{{number}} completed sales": "{{number}} عملية بيع مكتملة",
  "Cancelled sales: {{number}}": "المبيعات الملغاة: {{number}}",
  "Top {{count}} products by revenue. Best seller: {{name}}, {{revenue}}":
    "أفضل {{count}} منتجات حسب الإيرادات. الأكثر مبيعًا: {{name}}، {{revenue}}",
  "None yet": "لا يوجد بعد",
  "Best sellers will appear here once there are completed sales.":
    "ستظهر المنتجات الأكثر مبيعًا هنا بعد تسجيل مبيعات مكتملة.",
  "Enter a category name.": "أدخل اسم الفئة.",
  "A category with this name already exists.": "توجد فئة بهذا الاسم بالفعل.",
  '"{{name}}" has {{count}} products. You can\'t delete this category until those products are moved or deleted.':
    'تحتوي "{{name}}" على {{count}} منتج. لا يمكنك حذف هذه الفئة حتى تنقل هذه المنتجات أو تحذفها.',
  'Delete "{{name}}"? This can\'t be undone.':
    'هل تريد حذف "{{name}}"؟ لا يمكن التراجع عن هذا الإجراء.',
  "You need a category before adding products.":
    "تحتاج إلى إنشاء فئة قبل إضافة المنتجات.",
  "Create one first": "أنشئ فئة أولًا",
  "Description (optional)": "الوصف (اختياري)",
  "Stock on hand": "الكمية المتاحة",
  "Initial stock": "المخزون الأولي",
  "Reorder level": "حد إعادة الطلب",
  "Cost (optional)": "التكلفة (اختياري)",
  "Stock on hand can't be edited here. Use Adjust stock in Inventory so every change is recorded.":
    "لا يمكن تعديل المخزون المتاح هنا. استخدم تعديل المخزون في صفحة المخزون لتسجيل كل تغيير.",
  'Archive "{{name}}"? It will be hidden from the product list. You can restore it any time from the Archived filter.':
    'هل تريد أرشفة "{{name}}"؟ سيُخفى من قائمة المنتجات ويمكنك استعادته لاحقًا من تصفية المؤرشف.',
  "A supplier with this name already exists.": "يوجد مورد بهذا الاسم بالفعل.",
  "Enter a supplier name with at least 2 characters.":
    "أدخل اسم مورد يتكون من حرفين على الأقل.",
  "Enter a valid email address.": "أدخل عنوان بريد إلكتروني صالحًا.",
  "e.g. Cairo Food Supplies": "مثال: شركة القاهرة لتوريد الأغذية",
  "e.g. Ahmed Hassan": "مثال: أحمد حسن",
  "e.g. sales@supplier.com": "مثال: sales@supplier.com",
  "e.g. 12 Market Street, Cairo": "مثال: 12 شارع السوق، القاهرة",
  "{{filtered}} of {{total}}": "{{filtered}} من {{total}}",
  'Delete "{{name}}"? This cannot be undone.':
    'هل تريد حذف "{{name}}"؟ لا يمكن التراجع عن هذا الإجراء.',
  "{{number}} linked products will also be affected.":
    "سيتأثر أيضًا {{number}} من المنتجات المرتبطة.",
  "Your name must contain at least 3 characters.":
    "يجب أن يتكون اسمك من 3 أحرف على الأقل.",
  "Your profile was updated successfully.": "تم تحديث ملفك الشخصي بنجاح.",
  "Please select a JPG, PNG, or WEBP image.":
    "يرجى اختيار صورة بصيغة JPG أو PNG أو WEBP.",
  "The image must be smaller than 2 MB.":
    "يجب أن يكون حجم الصورة أقل من 2 ميغابايت.",
  "Profile picture updated successfully.": "تم تحديث صورة الملف الشخصي بنجاح.",
  "Profile picture removed successfully.": "تمت إزالة صورة الملف الشخصي بنجاح.",
  "Loading profile...": "جارٍ تحميل الملف الشخصي...",
  "Update your personal information and profile picture.":
    "حدّث معلوماتك الشخصية وصورة ملفك الشخصي.",
  "Profile picture": "صورة الملف الشخصي",
  "Your picture appears in the dashboard header.":
    "تظهر صورتك في ترويسة لوحة التحكم.",
  "JPG, PNG or WEBP · Maximum 2 MB":
    "JPG أو PNG أو WEBP · الحد الأقصى 2 ميغابايت",
  "Change picture": "تغيير الصورة",
  "Upload picture": "تحميل صورة",
  Remove: "إزالة",
  "Personal information": "المعلومات الشخصية",
  "Keep your account information up to date.": "حافظ على تحديث معلومات حسابك.",
  "Full name": "الاسم الكامل",
  "Email address": "عنوان البريد الإلكتروني",
  "Change email": "تغيير البريد الإلكتروني",
  "Changing your email requires verification of the new address.":
    "يتطلب تغيير بريدك الإلكتروني التحقق من العنوان الجديد.",
  "Back to My Profile": "العودة إلى ملفي الشخصي",
  "Verify email address": "التحقق من عنوان البريد الإلكتروني",
  "Securely update your Stockly account email.":
    "حدّث بريد حسابك في Stockly بأمان.",
  "Your email has been verified successfully.":
    "تم التحقق من بريدك الإلكتروني بنجاح.",
  "Unable to send the verification code.": "تعذر إرسال رمز التحقق.",
  "Email verification failed.": "فشل التحقق من البريد الإلكتروني.",
  "New email address": "عنوان البريد الإلكتروني الجديد",
  "you@example.com": "you@example.com",
  "Send verification code": "إرسال رمز التحقق",
  "Enter your verification code": "أدخل رمز التحقق",
  "Check your inbox for the six-digit code sent to":
    "تحقق من بريدك الوارد للعثور على الرمز المكوّن من ستة أرقام والمرسل إلى",
  "Verify and update email": "التحقق من البريد الإلكتروني وتحديثه",
  "Your current email remains active until the new email is successfully verified.":
    "سيظل بريدك الحالي فعالًا حتى يتم التحقق من البريد الجديد بنجاح.",
  "Couldn't load products.": "تعذر تحميل المنتجات.",
  "Couldn't load categories.": "تعذر تحميل الفئات.",
  "Couldn't load suppliers.": "تعذر تحميل الموردين.",
  "Couldn't load sales orders.": "تعذر تحميل طلبات البيع.",
  "Couldn't load stock history.": "تعذر تحميل سجل المخزون.",
  "Couldn't load dashboard data. Check your connection and try again.":
    "تعذر تحميل بيانات لوحة التحكم. تحقق من اتصالك وحاول مرة أخرى.",
  "Product updated": "تم تحديث المنتج",
  "Product added": "تمت إضافة المنتج",
  "Product archived": "تمت أرشفة المنتج",
  "Product restored": "تمت استعادة المنتج",
  "Please try again.": "يرجى المحاولة مرة أخرى.",
  statistic: "إحصائية",
  "Last 7 days": "آخر 7 أيام",
  "Last 30 days": "آخر 30 يومًا",
  "Last 90 days": "آخر 90 يومًا",
  From: "من",
  To: "إلى",
  Revenue: "الإيرادات",
  "Completed sales only": "المبيعات المكتملة فقط",
  "Completed sales": "المبيعات المكتملة",
  "Average sale": "متوسط البيع",
  "Revenue per completed sale": "الإيرادات لكل عملية بيع مكتملة",
  "Showing the first {{limit}} of {{total}} active products.":
    "عرض أول {{limit}} من {{total}} منتجًا نشطًا.",
  "Loading low-stock chart": "جارٍ تحميل مخطط المنتجات منخفضة المخزون",
  "Loading top products": "جارٍ تحميل أفضل المنتجات",
  Profile: "الملف الشخصي",
  "Settings sections": "أقسام الإعدادات",
  "{{quantity}} units on hand": "المتوفر {{quantity}} وحدة",
  "Revenue and number of sales per day from {{from}} to {{to}}: {{revenue}} from {{sales}} completed sales":
    "الإيرادات وعدد المبيعات يوميًا من {{from}} إلى {{to}}: {{revenue}} من {{sales}} عملية بيع مكتملة",
  "Up and running in three steps": "ابدأ العمل في ثلاث خطوات",
  "Add your products": "أضف منتجاتك",
  "Create categories and suppliers, then add products with a SKU, price and starting stock.":
    "أنشئ الفئات والموردين، ثم أضف المنتجات مع رمز المنتج والسعر والمخزون الأولي.",
  "Keep stock honest": "حافظ على دقة المخزون",
  "Adjust stock with a reason. Every change lands in the movement history.":
    "عدّل المخزون مع ذكر السبب. يُسجّل كل تغيير في سجل الحركة.",
  "Sell and see the result": "بع وشاهد النتائج",
  "Record sales and watch the dashboard and reports update.":
    "سجّل المبيعات وشاهد لوحة التحكم والتقارير وهي تتحدث.",
  "Know what’s on your shelves.": "اعرف ما يوجد على رفوفك.",
  "Stockly helps small businesses track products, stock levels and sales, so you always know what to reorder.":
    "يساعد Stockly الشركات الصغيرة على تتبع المنتجات والمخزون والمبيعات، لتعرف دائمًا ما ينبغي إعادة طلبه.",
  "Products and stock in one place": "المنتجات والمخزون في مكان واحد",
  "Sales with printable receipts": "مبيعات مع إيصالات قابلة للطباعة",
  "Reports that match your data": "تقارير دقيقة تعكس بياناتك",
  "Ready to know what’s on your shelves?":
    "هل أنت مستعد لمعرفة ما يوجد على رفوفك؟",
  "Create an account and add your first product in a few minutes.":
    "أنشئ حسابًا وأضف منتجك الأول خلال دقائق.",
  "Back to home": "العودة إلى الرئيسية",
  "The page you are looking for does not exist. Please check the URL or return to the homepage.":
    "الصفحة التي تبحث عنها غير موجودة. تحقق من الرابط أو عد إلى الصفحة الرئيسية.",
  orders_one: "{{count}} طلب",
  orders_other: "{{count}} طلبات",
  "Switch to dark theme": "التبديل إلى الوضع الداكن",
  "Switch to light theme": "التبديل إلى الوضع الفاتح",
  "Collapse sidebar": "طي الشريط الجانبي",
  "Expand sidebar": "توسيع الشريط الجانبي",
};

function getInitialLanguage() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "ar" ? "ar" : "en";
  } catch (error) {
    console.error("Unable to read the saved language preference.", error);
    return "en";
  }
}

function LanguageSync() {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage || i18n.language;
  const isArabic = language === "ar";

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = isArabic ? "rtl" : "ltr";
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch (error) {
      console.error("Unable to save the language preference.", error);
    }
  }, [isArabic, language]);

  return null;
}

export function LanguageProvider({ children }) {
  return (
    <I18nextProvider i18n={i18next}>
      <LanguageSync />
      {children}
    </I18nextProvider>
  );
}

i18next.use(initReactI18next).init({
  resources: {
    en: { translation: {} },
    ar: { translation: arabicTranslations },
  },
  lng: getInitialLanguage(),
  fallbackLng: "en",
  keySeparator: false,
  nsSeparator: false,
  returnEmptyString: false,
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
});
