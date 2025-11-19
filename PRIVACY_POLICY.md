# 🔒 Privacy Policy - سياسة الخصوصية

**Last Updated: November 9, 2025**
**آخر تحديث: 9 نوفمبر 2025**

---

<div dir="rtl">

## 🛡️ التزامنا بخصوصيتك

نحن نأخذ خصوصيتك على محمل الجد. هذا التطبيق مصمم بالكامل لحماية بياناتك وعدم جمع أي معلومات شخصية.

---

## ✅ ما نضمنه لك

### 1. لا اتصال بالإنترنت
- ✅ التطبيق يعمل بالكامل **بدون إنترنت** لوظائفه الأساسية
- ✅ لا يتم إرسال **أي بيانات** إلى أي خادم
- ✅ كل العمليات تتم **محلياً** على جهازك
- **تنويه هام:** التطبيق لا يتصل بالإنترنت أبداً لأداء وظائفه الرئيسية، **باستثناء** إجراء فحص دوري وآمن لصفحة GitHub Releases للتأكد من وجود تحديثات جديدة. **لا يتم إرسال أي بيانات شخصية أو معلومات ملفات خلال هذا الفحص.**

### 2. لا تسجيل لملفاتك
- ✅ **لا نسجل أسماء الملفات** - أبداً
- ✅ **لا نسجل مسارات الملفات** - أبداً
- ✅ **لا نقرأ محتوى ملفات PDF** - أبداً
- ✅ **لا نحتفظ بنسخ من ملفاتك** - أبداً

### 3. تسجيل الأخطاء معطّل افتراضياً
- ✅ لا يتم تسجيل أي معلومات افتراضياً
- ✅ إذا حدث خطأ، يظهر لك فقط في الشاشة
- ✅ لا يُحفظ أي سجل على القرص إلا إذا اخترت ذلك

---

## 📂 الملفات المؤقتة - توضيح مهم

### ما هي الملفات المؤقتة؟
عندما تفتح ملف PDF، يقوم التطبيق بإنشاء **صور معاينة صغيرة** لعرضها في الواجهة. هذه الصور:
- تُحفظ مؤقتاً في مجلد Windows المؤقت (`%TEMP%`)
- تُحذف تلقائياً عند إغلاق التطبيق
- تُحذف فوراً بعد كل عملية

### ما الذي يُحذف؟
```
C:\Users\[User]\AppData\Local\Temp\
├── thumb-abc123.png    ← صورة مصغرة (64x64)
├── preview-xyz789.png  ← صورة معاينة (800x600)
└── gs-temp-456.pdf     ← ملف معالجة مؤقت
```

### ما الذي لا يُحذف أبداً؟
- ✅ ملفات PDF الأصلية (في مجلداتك)
- ✅ ملفات PDF المضغوطة (التي حفظتها)
- ✅ ملفات PDF المدمجة (التي حفظتها)
- ✅ ملفات PDF المحولة (التي حفظتها)
- ✅ **جميع ملفاتك في كل المجلدات**

---

## 🔍 ما يتم تسجيله (فقط إذا فعّلت التسجيل)

### إذا اخترت تفعيل تسجيل الأخطاء:

**يتم تسجيل:**
```json
{
  "timestamp": "2025-11-03T10:30:45.123Z",
  "context": "compress-files",
  "error": {
    "type": "FILE_TOO_LARGE",
    "message": "الملف كبير جداً"
  },
  "fileCount": 3
}
```

**لا يتم تسجيل:**
- ❌ اسم الملف (مثل: contract.pdf)
- ❌ مسار الملف (مثل: C:\Users\...)
- ❌ محتوى الملف
- ❌ Stack trace (قد يحتوي على معلومات)
- ❌ User agent
- ❌ أي معلومات تعريفية

---

## 🎯 لماذا قد تحتاج لتفعيل التسجيل؟

### للمستخدمين المتقدمين:
- إذا واجهت مشكلة **متكررة** وتريد معرفة السبب
- إذا أردت **الإبلاغ عن خطأ** للمطور
- لتحليل **أنماط الأخطاء** في جهازك

### كيف تفعّل التسجيل؟
حالياً، التسجيل معطّل تماماً في الكود. إذا احتجت لتفعيله، يمكنك:
1. فتح ملف `main.js`
2. تغيير `enableErrorLogging: false` إلى `true`
3. إعادة تشغيل التطبيق

---

## 📍 موقع البيانات

### 1. الإعدادات
```
المسار: %AppData%\Shark PDF\
الملفات:
  - localStorage (في المتصفح)
  - إعدادات النافذة
  - إعدادات الجودة
```
**المحتوى:** تفضيلاتك فقط (حجم النافذة، الجودة المفضلة)

### 2. السجلات (إذا تم تفعيلها)
```
المسار: %AppData%\Shark PDF\logs\
الملفات:
  - error-log.txt
```
**المحتوى:** أنواع الأخطاء فقط (بدون أسماء ملفات)

### 3. الملفات المؤقتة
```
المسار: %TEMP%\
الملفات:
  - thumb-*.png
  - preview-*.png
  - gs-*.pdf
```
**المحتوى:** صور معاينة مؤقتة فقط
**المدة:** يتم حذفها فوراً بعد الاستخدام

---

## 🔐 حقوقك

### لديك الحق الكامل في:
1. ✅ **معرفة ما يتم تسجيله** - موضح في هذا الملف
2. ✅ **حذف أي بيانات** - احذف مجلد `%AppData%\Shark PDF\`
3. ✅ **تعطيل التسجيل** - معطّل افتراضياً
4. ✅ **فحص الكود المصدري** - المشروع مفتوح المصدر

---

## ❓ أسئلة شائعة

### س: هل يتم إرسال ملفاتي إلى الإنترنت؟
**ج:** لا، أبداً. التطبيق لا يتصل بالإنترنت لمعالجة ملفاتك. الاتصال الوحيد هو فحص آمن لوجود تحديثات جديدة من GitHub، ولا يتم إرسال أي بيانات شخصية خلاله.

### س: هل يحتفظ التطبيق بنسخ من ملفاتي؟
**ج:** لا، التطبيق ينشئ فقط صور معاينة مؤقتة يتم حذفها فوراً.

### س: لماذا أرى "تسجيل الأخطاء" في الكود؟
**ج:** لمساعدة المطورين في تحسين التطبيق، لكنه معطّل افتراضياً ولا يسجل أي معلومات شخصية.

### س: ماذا يحدث عند حدوث خطأ؟
**ج:** يظهر لك رسالة واضحة على الشاشة، ولا يُحفظ شيء على القرص.

### س: كيف أتأكد من حذف الملفات المؤقتة؟
**ج:** افتح مجلد `%TEMP%` وابحث عن ملفات بأسماء `thumb-*` أو `preview-*` - لن تجد شيئاً بعد إغلاق التطبيق.

### س: هل يمكنني حذف مجلد logs؟
**ج:** نعم! احذفه متى شئت. لن يؤثر على عمل التطبيق.

---

## 🔍 كيف تتحقق بنفسك؟

### 1. التحقق من اتصالات التحديث (الخارجية):
- **الطريقة:** افتح مراقب الموارد (Resource Monitor) وتحقق من تبويب "Network".
- **النتيجة:** ستجد التطبيق يقوم باتصال صغير ومتقطع بـ (github.com) فقط للتحقق من وجود تحديث. لن تجد أي اتصالات أخرى دائمة أو لإرسال البيانات.

### 2. تحقق من الملفات المؤقتة:
```powershell
explorer %TEMP%
# ابحث عن "thumb" أو "preview" قبل وبعد إغلاق التطبيق
```

### 3. راجع الكود المصدري:
```bash
# الكود مفتوح - راجعه بنفسك
git clone https://github.com/sagheerys/shark-pdf
code main.js
```

---

## 📞 تواصل معنا

إذا كان لديك أي استفسار عن الخصوصية:
- 📧 البريد الإلكتروني: sagheer.ys@gmail.com
-  GitHub Issues: https://github.com/sagheerys/shark-pdf/issues
- 📖 الكود المصدري: https://github.com/sagheerys/shark-pdf

---

## 📄 الترخيص

هذا التطبيق مفتوح المصدر تحت ترخيص **AGPL v3** (لأنه يستخدم Ghostscript).
يمكنك مراجعة الكود بالكامل والتأكد بنفسك من عدم وجود أي تجسس أو جمع بيانات.

---

## ✅ الخلاصة

### ما نفعله:
- ✅ معالجة ملفاتك محلياً
- ✅ إنشاء صور معاينة مؤقتة
- ✅ حذف المؤقتات فوراً
- ✅ عرض رسائل أخطاء واضحة

### ما لا نفعله:
- ❌ تسجيل أسماء الملفات
- ❌ حفظ مسارات الملفات
- ❌ الاتصال بالإنترنت
- ❌ إرسال أي بيانات
- ❌ الاحتفاظ بنسخ من ملفاتك

---

**خصوصيتك أمانة عندنا. نحن نحترمها ونحميها.** 🔒

**Developer**: Yasir Sagheer
**Version**: 1.2.0
**Last Update**: November 9, 2025

</div>

---

<div dir="ltr">

## 🛡️ Our Commitment to Your Privacy

We take your privacy seriously. This application is designed entirely to protect your data and collect no personal information.

---

## ✅ What We Guarantee You

### 1. No Internet Connection
- ✅ The application works completely **without internet** for its core functions
- ✅ **No data** is sent to any server
- ✅ All operations are **local** on your device
- **Important Note:** The application never connects to the internet for its core functions, **except** to perform a periodic and secure check of the GitHub Releases page for new updates. **No personal data or file information is sent during this check.**

### 2. No Logging of Your Files
- ✅ **We don't log file names** - ever
- ✅ **We don't log file paths** - ever
- ✅ **We don't read PDF content** - ever
- ✅ **We don't keep copies of your files** - ever

### 3. Error Logging Disabled by Default
- ✅ No information is logged by default
- ✅ If an error occurs, it only appears on screen
- ✅ Nothing is saved to disk unless you choose it

---

## 📂 Temporary Files - Important Clarification

### What are Temporary Files?
When you open a PDF file, the application creates **small preview images** to display in the interface. These images:
- Are saved temporarily in Windows temp folder (`%TEMP%`)
- Are deleted automatically when closing the application
- Are deleted immediately after each operation

### What Gets Deleted?
```
C:\Users\[User]\AppData\Local\Temp\
├── thumb-abc123.png    ← Thumbnail (64x64)
├── preview-xyz789.png  ← Preview image (800x600)
└── gs-temp-456.pdf     ← Temporary processing file
```

### What Never Gets Deleted?
- ✅ Original PDF files (in your folders)
- ✅ Compressed PDF files (that you saved)
- ✅ Merged PDF files (that you saved)
- ✅ Converted PDF files (that you saved)
- ✅ **All your files in all folders**

---

## 🔍 What Gets Logged (Only if You Enable Logging)

### If You Choose to Enable Error Logging:

**What Gets Logged:**
```json
{
  "timestamp": "2025-11-03T10:30:45.123Z",
  "context": "compress-files",
  "error": {
    "type": "FILE_TOO_LARGE",
    "message": "File is too large"
  },
  "fileCount": 3
}
```

**What Doesn't Get Logged:**
- ❌ File name (like: contract.pdf)
- ❌ File path (like: C:\Users\...)
- ❌ File content
- ❌ Stack trace (may contain information)
- ❌ User agent
- ❌ Any identifying information

---

## 🎯 Why Might You Need to Enable Logging?

### For Advanced Users:
- If you encounter a **recurring problem** and want to know the cause
- If you want to **report a bug** to the developer
- To analyze **error patterns** on your device

### How to Enable Logging?
Currently, logging is completely disabled in the code. If you need to enable it:
1. Open the `main.js` file
2. Change `enableErrorLogging: false` to `true`
3. Restart the application

---

## 📍 Data Location

### 1. Settings
```
Path: %AppData%\Shark PDF\
Files:
  - localStorage (in browser)
  - Window settings
  - Quality settings
```
**Content:** Only your preferences (window size, preferred quality)

### 2. Logs (If Enabled)
```
Path: %AppData%\Shark PDF\logs\
Files:
  - error-log.txt
```
**Content:** Only error types (without file names)

### 3. Temporary Files
```
Path: %TEMP%\
Files:
  - thumb-*.png
  - preview-*.png
  - gs-*.pdf
```
**Content:** Only temporary preview images
**Duration:** Deleted immediately after use

---

## 🔐 Your Rights

### You Have the Full Right To:
1. ✅ **Know what gets logged** - explained in this file
2. ✅ **Delete any data** - delete `%AppData%\Shark PDF\` folder
3. ✅ **Disable logging** - disabled by default
4. ✅ **Review source code** - project is open source

---

## ❓ Frequently Asked Questions

### Q: Are my files sent to the internet?
**A:** No, never. The application does not connect to the internet to process your files. The only connection is a secure check for new updates from GitHub, during which no personal data is sent.

### Q: Does the application keep copies of my files?
**A:** No, the application only creates temporary preview images that are deleted immediately.

### Q: Why do I see "error logging" in the code?
**A:** To help developers improve the application, but it's disabled by default and doesn't log any personal information.

### Q: What happens when an error occurs?
**A:** A clear message appears on screen, and nothing is saved to disk.

### Q: How do I verify temporary files are deleted?
**A:** Open the `%TEMP%` folder and search for files named `thumb-*` or `preview-*` - you won't find anything after closing the app.

### Q: Can I delete the logs folder?
**A:** Yes! Delete it anytime. It won't affect the app's operation.

---

## 🔍 How to Verify Yourself?

### 1. Verification of External (Update) Connections:
- **Method:** Open Resource Monitor and check the "Network" tab.
- **Result:** You will find the application making a small, intermittent connection to (github.com) only to check for updates. You will not find any other persistent connections or connections for data transmission.

### 2. Check Temporary Files:
```powershell
explorer %TEMP%
# Search for "thumb" or "preview" before and after closing the app
```

### 3. Review the Source Code:
```bash
# Code is open - review it yourself
git clone https://github.com/sagheerys/shark-pdf
code main.js
```

---

## 📞 Contact Us

If you have any questions about privacy:
- 📧 Email: sagheer.ys@gmail.com
- 🐛 GitHub Issues: https://github.com/sagheerys/shark-pdf/issues
- 📖 Source Code: https://github.com/sagheerys/shark-pdf

---

## 📄 License

This application is open source under the **AGPL v3 License** (because it uses Ghostscript).
You can review the entire code and verify yourself that there is no spying or data collection.

---

## ✅ Summary

### What We Do:
- ✅ Process your files locally
- ✅ Create temporary preview images
- ✅ Delete temporaries immediately
- ✅ Display clear error messages

### What We Don't Do:
- ❌ Log file names
- ❌ Save file paths
- ❌ Connect to the internet
- ❌ Send any data
- ❌ Keep copies of your files

---

**Your privacy is a trust with us. We respect and protect it.** 🔒

**Developer**: Yasir Sagheer
**Version**: 1.2.0
**Last Update**: November 9, 2025

</div>
