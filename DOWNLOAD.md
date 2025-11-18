# Download Instructions | تعليمات التحميل

## العربية 🇸🇦

### ⚠️ ملاحظة مهمة
ملفات التثبيت (`.exe`) **لا يتم رفعها على GitHub** بسبب حجمها الكبير (127+ MB).

### 📥 كيفية الحصول على التطبيق

#### الطريقة 1: تحميل النسخة المبنية (Releases)
1. اذهب إلى صفحة [Releases](../../releases)
2. حمّل آخر إصدار `Shark-PDF-Setup-X.X.X.exe`
3. شغّل الملف واتبع التعليمات

#### الطريقة 2: بناء من الكود المصدري
```bash
# 1. استنسخ المشروع
git clone https://github.com/sagheerys/shark-pdf.git

# 2. ادخل للمجلد
cd shark-pdf

# 3. ثبّت المتطلبات
npm install

# 4. ابنِ CSS
npm run build:css

# 5. اختبر التطبيق
npm start

# 6. ابنِ المثبت
npm run build
```

**ملاحظة:** ستحتاج إلى:
- Node.js (v16 أو أحدث)
- npm
- Ghostscript مثبت على النظام

---

## English 🇬🇧

### ⚠️ Important Note
Installer files (`.exe`) are **NOT uploaded to GitHub** due to their large size (127+ MB).

### 📥 How to Get the Application

#### Method 1: Download Built Version (Releases)
1. Go to [Releases](../../releases) page
2. Download latest `Shark-PDF-Setup-X.X.X.exe`
3. Run the file and follow instructions

#### Method 2: Build from Source Code
```bash
# 1. Clone the project
git clone https://github.com/sagheerys/shark-pdf.git

# 2. Enter directory
cd shark-pdf

# 3. Install dependencies
npm install

# 4. Build CSS
npm run build:css

# 5. Test application
npm start

# 6. Build installer
npm run build
```

**Note:** You'll need:
- Node.js (v16 or newer)
- npm
- Ghostscript installed on system

---

## 📦 ما تحتاجه للبناء | Build Requirements

### 1. Ghostscript
يجب تثبيت Ghostscript وإضافته لمسار النظام (PATH).

**Windows:**
- حمّل من: https://www.ghostscript.com/download/gsdnld.html
- ثبّت وأضف للـ PATH

### 2. Visual C++ Redistributable
مطلوب لتشغيل التطبيق على Windows.

### 3. Node.js & npm
- Node.js 16+ مطلوب للتطوير
- npm يأتي مع Node.js

---

## 🏗️ هيكل البناء | Build Structure

```
shark-pdf/
├── src/           # ملفات المصدر
├── build/         # إعدادات المثبت
├── bin/           # Ghostscript binaries (لا يُرفع)
├── dist/          # المخرجات المبنية (لا يُرفع)
└── node_modules/  # المكتبات (لا يُرفع)
```

---

## 📝 ملاحظات | Notes

- **bin/**: يحتوي على ملفات Ghostscript الكبيرة - يُستثنى من Git
- **dist/**: مخرجات البناء - يُستثنى من Git
- **build/libs/**: ملفات Visual C++ - يُستثنى من Git

لتشغيل التطبيق بشكل كامل، ستحتاج إلى:
1. بناء المشروع بنفسك، أو
2. تحميل النسخة المبنية من صفحة Releases

---

**حجم التطبيق الكامل:** ~127 MB (يشمل Ghostscript و VC++ Redistributable)
**حجم الكود المصدري:** ~2 MB فقط
