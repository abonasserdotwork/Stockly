import { useEffect, useMemo, useState } from "react";
import { LanguageContext } from "./localeContext";
const STORAGE_KEY = "stockly-language";

const arabicTranslations = {
  "Inventory management for small businesses.": "إدارة المخزون للشركات الصغيرة.",
  "Stockly home": "الصفحة الرئيسية لـ Stockly",
  "Footer": "التذييل",
  "Loading...": "جارٍ التحميل...",
  "404 - Page Not Found": "404 - الصفحة غير موجودة",
  "Daily sales": "المبيعات اليومية",
  "Peak:": "أعلى قيمة:",
  "Completed sales chart for the last 30 days": "مخطط المبيعات المكتملة خلال آخر 30 يومًا",
  "Inventory quantity by category": "كمية المخزون حسب الفئة",
  "Stock": "المخزون",
  "units": "وحدات",
  "Low-stock products compared with their reorder levels": "المنتجات منخفضة المخزون مقارنةً بحدود إعادة الطلب",
  "Reorder level": "حد إعادة الطلب",
  "Sales": "المبيعات",
  "Stock levels": "مستويات المخزون",
  "Sample data": "بيانات نموذجية",
  "Stock movement history": "سجل حركة المخزون",
  "A running log of every recorded stock change.": "سجل مستمر لكل تغيير مسجل في المخزون.",
  "Loading stock history": "جارٍ تحميل سجل المخزون",
  "Unable to load stock history": "تعذر تحميل سجل المخزون",
  "Reason": "السبب",
  "Change": "التغيير",
  "Stock after": "المخزون بعد التعديل",
  "Unknown product": "منتج غير معروف",
  "No stock movements have been recorded yet.": "لم يتم تسجيل أي حركة مخزون حتى الآن.",
  "Reorder attention needed": "يتطلب الاهتمام بإعادة الطلب",
  "Reorder at": "يُعاد طلبه عند",
  "Action": "الإجراء",
  "Filter by stock status": "التصفية حسب حالة المخزون",
  "Choose a category": "اختر فئة",
  "No supplier": "لا يوجد مورد",
  "Sales in this period": "المبيعات خلال هذه الفترة",
  "Completed and cancelled sales, newest first.": "المبيعات المكتملة والملغاة، الأحدث أولًا.",
  "Items": "العناصر",
  "Hide password": "إخفاء كلمة المرور",
  "Show password": "إظهار كلمة المرور",
  "Your new password must contain at least 6 characters.": "يجب أن تحتوي كلمة المرور الجديدة على 6 أحرف على الأقل.",
  "The new passwords do not match.": "كلمتا المرور الجديدتان غير متطابقتين.",
  "Choose a password different from your current password.": "اختر كلمة مرور مختلفة عن كلمة المرور الحالية.",
  "Password changed. Please sign in again.": "تم تغيير كلمة المرور. يرجى تسجيل الدخول مرة أخرى.",
  "Unable to change your password.": "تعذر تغيير كلمة المرور.",
  "Protect your Stockly account and manage your password.": "حافظ على أمان حسابك في Stockly وأدر كلمة المرور.",
  "Change password": "تغيير كلمة المرور",
  "Use a strong password that you do not use elsewhere.": "استخدم كلمة مرور قوية لا تستخدمها في مكان آخر.",
  "Current password": "كلمة المرور الحالية",
  "New password": "كلمة المرور الجديدة",
  "Use at least 6 characters. A longer, unique password is recommended.": "استخدم 6 أحرف على الأقل. يُنصح بكلمة مرور أطول وفريدة.",
  "Confirm new password": "تأكيد كلمة المرور الجديدة",
  "Changing your password signs you out so you can sign in again with your new credentials.": "سيؤدي تغيير كلمة المرور إلى تسجيل خروجك حتى تتمكن من تسجيل الدخول مجددًا ببيانات الاعتماد الجديدة.",
  "Update password": "تحديث كلمة المرور",
  "Sign out": "تسجيل الخروج",
  "Session security": "أمان الجلسة",
  "Stockly uses short-lived access tokens and a refresh-token cookie to maintain your session.": "يستخدم Stockly رموز وصول قصيرة العمر وملف تعريف ارتباط لتحديث الجلسة للحفاظ على تسجيل دخولك.",
  "Create sales order": "إنشاء طلب بيع",
  "Customer name": "اسم العميل",
  "Customer phone": "هاتف العميل",
  "e.g. Omar Hassan": "مثال: عمر حسن",
  "e.g. +20 100 123 4567": "مثال: +20 100 123 4567",
  "Add item": "إضافة عنصر",
  "Choose a product": "اختر منتجًا",
  "available": "متاح",
  "Qty": "الكمية",
  "Line total": "إجمالي السطر",
  "Payment method": "طريقة الدفع",
  "Cash": "نقدًا",
  "Card": "بطاقة",
  "Bank transfer": "تحويل بنكي",
  "Discount": "الخصم",
  "Paid amount": "المبلغ المدفوع",
  "Paid": "مدفوع",
  "Subtotal": "المجموع الفرعي",
  "Creating...": "جارٍ الإنشاء...",
  "Complete sale": "إتمام عملية البيع",
  "Choose a product for every row.": "اختر منتجًا لكل صف.",
  "Enter a whole quantity greater than zero.": "أدخل كمية صحيحة أكبر من صفر.",
  "Each product can only be added once.": "لا يمكن إضافة كل منتج سوى مرة واحدة.",
  "One of the quantities exceeds the available stock.": "تتجاوز إحدى الكميات المخزون المتاح.",
  "Discount must be between zero and the subtotal.": "يجب أن يكون الخصم بين صفر والمجموع الفرعي.",
  "Paid amount must be at least": "يجب ألا يقل المبلغ المدفوع عن",
  "Sale completed": "تم إتمام عملية البيع",
  "Sale order cancelled": "تم إلغاء طلب البيع",
  "Create sales and track completed or cancelled orders.": "أنشئ مبيعات وتابع الطلبات المكتملة أو الملغاة.",
  "Create sale": "إنشاء عملية بيع",
  "Search sales orders": "البحث في طلبات البيع",
  "Search invoice or customer": "البحث بالفاتورة أو العميل",
  "Filter sales status": "تصفية حالة المبيعات",
  "orders": "طلبات",
  "No sales orders yet": "لا توجد طلبات بيع بعد",
  "Create your first sales order to update inventory automatically.": "أنشئ أول طلب بيع لتحديث المخزون تلقائيًا.",
  "Customer": "العميل",
  "Walk-in customer": "عميل مباشر",
  "Print": "طباعة",
  "Keep sale": "الاحتفاظ بعملية البيع",
  "Cancel sale": "إلغاء عملية البيع",
  "Cancel this sale?": "هل تريد إلغاء هذه العملية؟",
  "Cancelling": "جارٍ الإلغاء",
  "Confirm cancel": "تأكيد الإلغاء",
  "Payment": "الدفع",
  "cash": "نقدًا",
  "card": "بطاقة",
  "bank_transfer": "تحويل بنكي",
  "Receipt": "إيصال",
  "Inventory & Sales": "المخزون والمبيعات",
  "Amount": "المبلغ",
  "Thank you for your purchase": "شكرًا لك على الشراء",
  "Marking as read": "جارٍ وضع علامة مقروء",
  "Mark all as read": "وضع علامة مقروءة على الكل",
  "No notifications": "لا توجد إشعارات",
  "New": "جديد",
  "View": "عرض",
  "Clear": "مسح",
  "All": "الكل",
  "Low": "منخفض",
  "Apply": "تطبيق",
  "Sort": "ترتيب",
  "Ascending": "تصاعدي",
  "Descending": "تنازلي",
  "Retry": "إعادة المحاولة",
  "Close": "إغلاق",
  "Loading": "جارٍ التحميل",
  "Previous": "السابق",
  "Next": "التالي",
  "Page": "صفحة",
  "of": "من",
  "Rows": "صفوف",
  "No data available": "لا توجد بيانات متاحة",
  "An unexpected error occurred.": "حدث خطأ غير متوقع.",
  "View details": "عرض التفاصيل",
  "Back": "رجوع",
  "Not found": "غير موجود",
  "The page you are looking for does not exist.": "الصفحة التي تبحث عنها غير موجودة.",
  "Switch language to Arabic": "التبديل إلى العربية",
  "Switch language to English": "التبديل إلى الإنجليزية",
  "Dashboard navigation": "التنقل في لوحة التحكم",
  "Welcome back to Stockly": "مرحبًا بعودتك إلى Stockly",
  "Email": "البريد الإلكتروني",
  "Enter your email": "أدخل بريدك الإلكتروني",
  "Password": "كلمة المرور",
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
  "Completed sales will appear here as orders are recorded.": "ستظهر المبيعات المكتملة هنا عند تسجيل الطلبات.",
  "Stock by category": "المخزون حسب الفئة",
  "Stock levels will appear here when products are added.": "ستظهر مستويات المخزون هنا عند إضافة المنتجات.",
  "There are no low-stock products to show.": "لا توجد منتجات منخفضة المخزون لعرضها.",
  "View inventory": "عرض المخزون",
  "Recent sales": "المبيعات الأخيرة",
  "Completed and cancelled sales will appear here.": "ستظهر هنا المبيعات المكتملة والملغاة.",
  "View all sales": "عرض جميع المبيعات",
  "Invoice": "الفاتورة",
  "Total": "الإجمالي",
  "Status": "الحالة",
  "Date": "التاريخ",
  "Cancelled": "ملغاة",
  "Completed": "مكتملة",
  "Search name or SKU": "البحث بالاسم أو رمز المنتج",
  "Filter by category": "التصفية حسب الفئة",
  "All categories": "جميع الفئات",
  "Filter by status": "التصفية حسب الحالة",
  "Active": "نشط",
  "Archived": "مؤرشف",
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
  "Product": "المنتج",
  "Category": "الفئة",
  "Price": "السعر",
  "Actions": "الإجراءات",
  "Edit": "تعديل",
  "Restore": "استعادة",
  "Archive": "أرشفة",
  "Everything you sell, with price and stock at a glance.": "كل ما تبيعه مع عرض سريع للأسعار والمخزون.",
  "Add product": "إضافة منتج",
  "No products match these filters": "لا توجد منتجات تطابق عوامل التصفية",
  "Try a different search or clear the filters.": "جرّب بحثًا مختلفًا أو امسح عوامل التصفية.",
  "Clear filters": "مسح عوامل التصفية",
  "No products yet": "لا توجد منتجات بعد",
  "Add your first product to start tracking stock.": "أضف منتجك الأول لبدء تتبع المخزون.",
  "Edit product": "تعديل المنتج",
  "Archive product": "أرشفة المنتج",
  "Cancel": "إلغاء",
  "Group your products so they're easier to find and report on.": "نظّم منتجاتك لتسهيل العثور عليها وإعداد التقارير عنها.",
  "Add category": "إضافة فئة",
  "Loading categories...": "جارٍ تحميل الفئات...",
  "Try again": "حاول مرة أخرى",
  "Edit category": "تعديل الفئة",
  "Category added": "تمت إضافة الفئة",
  "Category updated": "تم تحديث الفئة",
  "Category deleted": "تم حذف الفئة",
  "Name": "الاسم",
  "Description": "الوصف",
  "Delete": "حذف",
  "No description": "لا يوجد وصف",
  "Stock management": "إدارة المخزون",
  "Keep your stock in check. Review availability, catch low-stock items, and log every adjustment.": "تابع مخزونك، وراجع التوفر، واكتشف المنتجات منخفضة المخزون، وسجّل كل تعديل.",
  "Adjust stock": "تعديل المخزون",
  "Loading inventory": "جارٍ تحميل المخزون",
  "Unable to load inventory": "تعذر تحميل المخزون",
  "No products to track yet": "لا توجد منتجات لتتبعها بعد",
  "Add products first, then manage their stock here.": "أضف المنتجات أولًا، ثم أدر مخزونها هنا.",
  "Go to Products": "الانتقال إلى المنتجات",
  "Stock updated for": "تم تحديث مخزون",
  "Manage the people and companies that supply your products.": "إدارة الأفراد والشركات الذين يزودونك بالمنتجات.",
  "Add supplier": "إضافة مورد",
  "Search suppliers": "البحث عن الموردين",
  "All statuses": "كل الحالات",
  "Inactive": "غير نشط",
  "Supplier": "المورد",
  "Contact": "جهة الاتصال",
  "Email / Phone": "البريد الإلكتروني / الهاتف",
  "No suppliers match these filters": "لا يوجد موردون يطابقون عوامل التصفية",
  "No suppliers yet": "لا يوجد موردون بعد",
  "Try a different search or status.": "جرّب بحثًا أو حالة مختلفة.",
  "Add your first supplier to connect it with products.": "أضف أول مورد لربطه بالمنتجات.",
  "Supplier name": "اسم المورد",
  "Contact person": "الشخص المسؤول",
  "Phone": "الهاتف",
  "Address": "العنوان",
  "Save changes": "حفظ التغييرات",
  "Saving...": "جارٍ الحفظ...",
  "Delete supplier": "حذف المورد",
  "Edit supplier": "تعديل المورد",
  "Supplier added": "تمت إضافة المورد",
  "Supplier updated": "تم تحديث المورد",
  "Supplier deleted": "تم حذف المورد",
  "Sales performance for the dates you choose.": "أداء المبيعات للفترة التي تختارها.",
  "Unable to load the report": "تعذر تحميل التقرير",
  "Loading report": "جارٍ تحميل التقرير",
  "No sales in this period": "لا توجد مبيعات خلال هذه الفترة",
  "Try a wider date range. Sales appear here as soon as they are recorded.": "جرّب فترة زمنية أطول. ستظهر المبيعات هنا فور تسجيلها.",
  "Choose both a start and an end date.": "يرجى اختيار تاريخي البداية والنهاية.",
  "The start date must be on or before the end date.": "يجب أن يكون تاريخ البداية قبل تاريخ النهاية أو مساويًا له.",
  "Overview": "نظرة عامة",
  "Products": "المنتجات",
  "Categories": "الفئات",
  "Suppliers": "الموردون",
  "Sales Orders": "طلبات البيع",
  "Inventory": "المخزون",
  "Reports": "التقارير",
  "Settings": "الإعدادات",
  "Stockly Overview": "نظرة عامة على Stockly",
  "Go to Overview": "الانتقال إلى النظرة العامة",
  "INVENTORY MANAGER": "إدارة المخزون",
  "Main": "القائمة الرئيسية",
  "Log in": "تسجيل الدخول",
  "Register": "إنشاء حساب",
  "New Order": "طلب جديد",
  "Open account settings": "فتح إعدادات الحساب",
  "Account": "الحساب",
  "User": "مستخدم",
  "Account management": "إدارة الحساب",
  "Manage your profile, notifications, and account security.": "إدارة ملفك الشخصي وإشعاراتك وأمان حسابك.",
  "My Profile": "ملفي الشخصي",
  "Notifications": "الإشعارات",
  "Security": "الأمان",
  "Personal information and profile picture": "المعلومات الشخصية والصورة",
  "Verify a new email address": "التحقق من عنوان بريد إلكتروني جديد",
  "Email Verification": "التحقق من البريد الإلكتروني",
  "Manage your account information and preferences.": "إدارة معلومات حسابك وتفضيلاتك.",
  "Personal settings": "الإعدادات الشخصية",
  "Choose which updates you want to receive.": "اختر التحديثات التي ترغب في تلقيها.",
  "Low-stock alerts": "تنبيهات انخفاض المخزون",
  "Get notified when products reach their reorder level.": "احصل على إشعار عند وصول المنتجات إلى حد إعادة الطلب.",
  "Stock activity": "حركة المخزون",
  "Get notified when stock is added, removed, or adjusted.": "احصل على إشعار عند إضافة المخزون أو إزالته أو تعديله.",
  "Sales activity": "حركة المبيعات",
  "Get notified when a sale is completed or cancelled.": "احصل على إشعار عند إتمام عملية بيع أو إلغائها.",
  "Product activity": "نشاط المنتجات",
  "Get notified when products are created, updated, archived, or restored.": "احصل على إشعار عند إنشاء المنتجات أو تحديثها أو أرشفتها أو استعادتها.",
  "Unable to load notification preferences.": "تعذر تحميل تفضيلات الإشعارات.",
  "Notification preferences saved.": "تم حفظ تفضيلات الإشعارات.",
  "Unable to save this preference.": "تعذر حفظ هذا التفضيل.",
  "Loading preferences...": "جارٍ تحميل التفضيلات...",
  "Notification preferences": "تفضيلات الإشعارات",
};

const originalText = new WeakMap();
const originalAttributes = new WeakMap();

function translatePageText(root, arabic) {
  const translate = (text) => {
    const trimmed = text?.trim();
    if (!trimmed) return text;
    if (!arabic) return null;

    if (arabicTranslations[trimmed]) return arabicTranslations[trimmed];

    const numericSuffix = trimmed.match(/^(\d+)\s+(orders?|items?|rows?|products?|categories?|suppliers?)$/);
    if (numericSuffix) {
      const labels = {
        order: "طلب",
        orders: "طلبات",
        item: "عنصر",
        items: "عناصر",
        row: "صف",
        rows: "صفوف",
        product: "منتج",
        products: "منتجات",
        category: "فئة",
        categories: "فئات",
        supplier: "مورد",
        suppliers: "موردون",
      };
      return `${numericSuffix[1]} ${labels[numericSuffix[2]] || numericSuffix[2]}`;
    }
    return null;
  };

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);

  for (const node of nodes) {
    if (!originalText.has(node)) originalText.set(node, node.textContent);

    if (!arabic) {
      node.textContent = originalText.get(node);
      continue;
    }

    const translated = translate(originalText.get(node));
    if (translated) node.textContent = node.textContent.replace(originalText.get(node).trim(), translated);
  }

  const elements = root.querySelectorAll
    ? [root, ...root.querySelectorAll("*")]
    : [root];

  for (const element of elements) {
    if (!element?.getAttribute) continue;
    for (const attribute of ["placeholder", "title", "aria-label"]) {
      const value = element.getAttribute(attribute);
      if (!value) continue;

      let values = originalAttributes.get(element);
      if (!values) {
        values = {};
        originalAttributes.set(element, values);
      }
      if (!(attribute in values)) values[attribute] = value;

      if (!arabic) {
        element.setAttribute(attribute, values[attribute]);
      } else if (arabicTranslations[values[attribute]]) {
        element.setAttribute(attribute, arabicTranslations[values[attribute]]);
      }
    }
  }
}

function getInitialLanguage() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "ar" ? "ar" : "en";
  } catch (error) {
    console.error("Unable to read the saved language preference.", error);
    return "en";
  }
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(getInitialLanguage);
  const isArabic = language === "ar";

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = isArabic ? "rtl" : "ltr";
    document.body?.classList.toggle("arabic", isArabic);
    translatePageText(document.body, isArabic);

    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch (error) {
      console.error("Unable to save the language preference.", error);
    }

    if (!isArabic) return undefined;

    let translating = false;
    const observer = new MutationObserver((mutations) => {
      if (translating) return;
      translating = true;
      for (const mutation of mutations) {
        if (mutation.type === "childList") {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE || node.nodeType === Node.TEXT_NODE) {
              translatePageText(node, true);
            }
          });
        } else if (mutation.type === "characterData") {
          translatePageText(mutation.target.parentElement || document.body, true);
        } else if (mutation.type === "attributes") {
          translatePageText(mutation.target, true);
        }
      }
      translating = false;
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["placeholder", "title", "aria-label"],
    });

    return () => observer.disconnect();
  }, [isArabic, language]);

  const value = useMemo(
    () => ({
      language,
      isArabic,
      setLanguage,
      toggleLanguage: () => setLanguage((current) => current === "ar" ? "en" : "ar"),
      t: (text) => isArabic ? (arabicTranslations[text] || text) : text,
    }),
    [isArabic, language],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

