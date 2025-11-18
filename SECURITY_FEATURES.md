# 🔒 Security Features - ميزات الأمان ومعالجة الأخطاء

**Last Updated: November 9, 2025**
**آخر تحديث: 9 نوفمبر 2025**

---

<div dir="rtl">

## نظرة عامة

تم تحسين التطبيق بإضافة نظام شامل لمعالجة الأخطاء والأمان **مع حماية كاملة للخصوصية**. التطبيق لا يتجسس على ملفاتك ولا يسجل أي معلومات شخصية.

---

## 🛡️ ضمانات الخصوصية

### ✅ ما يضمنه التطبيق:
- 🔒 **لا يتم تسجيل أسماء الملفات** - أبداً
- 🔒 **لا يتم تسجيل مسارات الملفات** - أبداً
- 🔒 **لا يتم تسجيل محتوى الملفات** - أبداً
- 🔒 **لا اتصال بالإنترنت** - كل شيء محلي 100%
- 🔒 **تسجيل الأخطاء معطّل افتراضياً** - لحماية خصوصيتك
- 🔒 **حذف فوري للملفات المؤقتة** - لا بقايا

---

## ✨ الميزات المضافة

### 1. نظام تسجيل الأخطاء (Error Logging) - معطّل افتراضياً

#### 📝 ملف السجل (اختياري)
- **الحالة**: معطّل افتراضياً لحماية الخصوصية
- **المسار**: `%AppData%/Shark PDF/logs/error-log.txt` (فقط إذا تم تفعيله)
- **التنسيق**: JSON مع طابع زمني
- **المحتوى** (إذا تم تفعيله):
  - سياق الخطأ (Context) - مثل "compress" أو "merge"
  - نوع الخطأ (Error Type) - مثل "FILE_TOO_LARGE"
  - رسالة الخطأ المنظفة (بدون أسماء ملفات)
  - **لا يتم تسجيل**: أسماء الملفات، المسارات، المحتوى، معلومات شخصية

#### 🔧 وظائف التسجيل

```javascript
// في main.js
logError(context, error, additionalInfo)

// في renderer.js
logClientError(context, error, additionalInfo)
```

**مثال على السجل (إذا تم تفعيله):**
```json
{
  "timestamp": "2025-11-03T10:30:45.123Z",
  "context": "compress-files",
  "error": {
    "message": "الملف كبير جداً (600 MB، الحد الأقصى: 500 MB)",
    "type": "Error",
    "code": "FILE_TOO_LARGE"
  },
  "fileCount": 3,
  "operation": "compress"
}
```

**⚠️ ملاحظة مهمة:**
- ❌ **لا يتم تسجيل**: `filePath`, `fileName`, `stack trace`, `userAgent`
- ✅ **يتم تسجيل**: نوع الخطأ، السياق، عدد الملفات فقط

---

### 2. التحقق من صحة الملفات (File Validation)

#### 📏 التحقق من الحجم
- **الحد الأقصى**: 500 MB لكل ملف
- **التحقق**: قبل بدء أي عملية معالجة
- **الرسالة**: تعرض الحجم الفعلي والحد الأقصى

```javascript
validateFileSize(filePath)
// Returns: { valid: boolean, error?: string, size?: number }
```

#### 📄 التحقق من النوع
- **PDF**: للضغط والدمج
- **الصور**: PNG, JPG, JPEG للتحويل
- **رفض تلقائي**: للملفات غير المدعومة

```javascript
validateFileType(filePath, allowedExtensions)
// Returns: { valid: boolean, error?: string }
```

#### 🔍 التحقق من الملفات الفارغة
- رفض الملفات بحجم 0 بايت
- رسالة واضحة للمستخدم

---

### 3. إدارة الملفات المؤقتة (Temp File Management)

#### 🗑️ التنظيف التلقائي

**⚠️ توضيح مهم جداً:**
الملفات المؤقتة هي **صور معاينة مصغرة** فقط، وليست ملفات PDF الخاصة بك!

**الملفات التي يتم حذفها:**
- ✅ `thumb-*.png` - صور مصغرة للمعاينة
- ✅ `preview-*.png` - صور المعاينة الكاملة
- ✅ `gs-*.pdf` - ملفات معالجة Ghostscript المؤقتة

**الملفات التي لا تُمس أبداً:**
- ✅ ملفات PDF الأصلية (في مجلداتك)
- ✅ ملفات PDF المضغوطة (التي حفظتها)
- ✅ ملفات PDF المدمجة (التي حفظتها)
- ✅ **أي ملف اخترت مكان حفظه**

**عند إغلاق التطبيق:**
```javascript
app.on('before-quit', () => {
    cleanupTempFiles(); // حذف صور المعاينة المؤقتة فقط
});
```

**تنظيف فوري:**
- حذف فوري بعد كل عملية (افتراضياً)
- فقط من مجلد `%TEMP%` الخاص بـ Windows
- فقط الملفات ذات البادئات المحددة (thumb-, preview-, gs-)

**تتبع آمن:**
```javascript
const TEMP_FILES = new Set();
// إضافة ملف مؤقت (صورة معاينة)
TEMP_FILES.add(tempFilePath); // فقط في %TEMP%
// إزالة بعد الاستخدام
TEMP_FILES.delete(tempFilePath);
```

---

### 4. رسائل خطأ محسنة (Enhanced Error Messages)

#### 🎯 رسائل مفهومة للمستخدم

بدلاً من:
```
Error: ENOENT: no such file or directory
```

أصبحت:
```
📂 لا يمكن العثور على الملف. قد يكون تم حذفه أو نقله.
```

#### 🔤 أنواع الرسائل

| الرمز | الخطأ التقني | الرسالة المعروضة |
|------|-------------|------------------|
| 🔒 | Password Protected | الملف محمي بكلمة مرور |
| 📂 | ENOENT | لا يمكن العثور على الملف |
| 🚫 | EACCES | لا توجد صلاحية للوصول |
| 💾 | ENOSPC | مساحة التخزين ممتلئة |
| ⚠️ | Corrupted | الملف تالف أو غير صالح |
| ⏱️ | Timeout | انتهت مهلة العملية |

---

### 5. معالجة أخطاء Ghostscript

#### 🛠️ تحسينات المعالجة

```javascript
handleGhostscriptError(error, stderr, context)
```

**يتعرف على:**
- ملفات محمية بكلمة مرور
- ملفات تالفة
- أخطاء الذاكرة
- أخطاء المعالجة

**يسجل:**
- السياق الكامل للعملية
- رسالة الخطأ من stderr
- معلومات الملف

---

### 6. حماية من الأخطاء غير المتوقعة

#### 🛡️ معالجات عامة

**في JavaScript:**
```javascript
window.addEventListener('error', (event) => {
    logClientError('uncaught-error', event.error, {...});
});

window.addEventListener('unhandledrejection', (event) => {
    logClientError('unhandled-rejection', event.reason);
});
```

**في العمليات الرئيسية:**
```javascript
try {
    // العملية
} catch (error) {
    return handleOperationError('operation-name', error, context);
}
```

---

### 7. Timeout للعمليات الطويلة

#### ⏱️ حد زمني للعمليات
```javascript
exec(command, { timeout: 30000 }, callback)
```
- **30 ثانية** لعمليات Ghostscript
- تجنب تجميد التطبيق
- رسالة واضحة عند انتهاء المهلة

---

### 8. عرض التفاصيل التقنية (Technical Details)

#### 📊 للمستخدمين المتقدمين

عند حدوث خطأ، يمكن للمستخدم رؤية:
```html
<details>
  <summary>تفاصيل تقنية</summary>
  <pre>رسالة الخطأ التقنية...</pre>
</details>
```

---

## 📈 إحصائيات الأمان

### ما تم تحسينه:

| المجال | قبل | بعد |
|--------|-----|-----|
| تسجيل الأخطاء | ❌ | ✅ ملف log منظم |
| التحقق من الحجم | ❌ | ✅ 500 MB حد أقصى |
| التحقق من النوع | جزئي | ✅ شامل |
| تنظيف الملفات المؤقتة | يدوي | ✅ تلقائي |
| رسائل الخطأ | تقنية | ✅ مفهومة |
| معالجة الاستثناءات | جزئي | ✅ شاملة |
| Timeout | ❌ | ✅ 30 ثانية |

---

## 🔧 استخدام النظام

### للمطورين

#### 1. تسجيل خطأ جديد:
```javascript
// في main.js
logError('context-name', error, { 
    additionalInfo: 'value' 
});

// في renderer.js
await logClientError('context-name', error, { 
    additionalInfo: 'value' 
});
```

#### 2. إضافة ملف مؤقت للتتبع:
```javascript
const tempFile = path.join(os.tmpdir(), 'temp-file.png');
TEMP_FILES.add(tempFile);

// بعد الاستخدام
fs.unlinkSync(tempFile);
TEMP_FILES.delete(tempFile);
```

#### 3. التحقق من ملف:
```javascript
const sizeCheck = validateFileSize(filePath);
if (!sizeCheck.valid) {
    return { success: false, message: sizeCheck.error };
}

const typeCheck = validateFileType(filePath, ['.pdf']);
if (!typeCheck.valid) {
    return { success: false, message: typeCheck.error };
}
```

---

## 📍 مواقع الملفات المهمة

### ملف السجل:
- **Windows**: `C:\Users\[User]\AppData\Roaming\Shark PDF\logs\error-log.txt`
- **عرض السجل**: افتح المجلد من إعدادات التطبيق (قريباً)

### الملفات المؤقتة:
- **Windows**: `C:\Users\[User]\AppData\Local\Temp\`
- **البادئة**: `thumb-*` أو `preview-*`
- **التنظيف**: تلقائي عند الإغلاق + كل 24 ساعة

---

## ⚙️ الإعدادات القابلة للتخصيص

```javascript
// في main.js
const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500 MB
const maxAge = 24 * 60 * 60 * 1000; // 24 hours
const timeout = 30000; // 30 seconds
```

---

## 🎯 أفضل الممارسات

### للمستخدمين:
1. ✅ استخدم ملفات أقل من 500 MB
2. ✅ تأكد من نوع الملف الصحيح
3. ✅ تحقق من مساحة القرص المتوفرة
4. ✅ راجع سجل الأخطاء عند حدوث مشاكل

### للمطورين:
1. ✅ استخدم `try-catch` في جميع العمليات غير المتزامنة
2. ✅ سجّل الأخطاء مع سياق كامل
3. ✅ تحقق من الملفات قبل المعالجة
4. ✅ نظّف الملفات المؤقتة دائماً
5. ✅ استخدم رسائل خطأ واضحة للمستخدمين

---

## 🐛 الإبلاغ عن المشاكل

إذا واجهت مشكلة:
1. تحقق من ملف السجل `error-log.txt`
2. انسخ محتوى السجل ذي الصلة
3. أرسل تقريراً يتضمن:
   - وصف المشكلة
   - الخطوات لإعادة إنتاجها
   - محتوى السجل
   - إصدار التطبيق

---

## 🔮 تحسينات مستقبلية

- [ ] واجهة لعرض السجلات داخل التطبيق
- [ ] إرسال تقارير الأخطاء تلقائياً (اختياري)
- [ ] إحصائيات استخدام الموارد
- [ ] تنبيهات استباقية للمشاكل المحتملة
- [ ] نظام نسخ احتياطي للملفات المهمة

---

**Developer**: Yasir Sagheer
**Version**: 1.2.0
**Last Update**: November 9, 2025

</div>

---

<div dir="ltr">

## Overview

The application has been enhanced with a comprehensive error handling and security system **with complete privacy protection**. The application does not spy on your files and does not log any personal information.

---

## 🛡️ Privacy Guarantees

### ✅ What the Application Guarantees:
- 🔒 **File names are never logged** - ever
- 🔒 **File paths are never logged** - ever
- 🔒 **File content is never logged** - ever
- 🔒 **No internet connection** - everything is 100% local
- 🔒 **Error logging disabled by default** - to protect your privacy
- 🔒 **Immediate deletion of temporary files** - no traces

---

## ✨ Added Features

### 1. Error Logging System (Error Logging) - Disabled by Default

#### 📝 Log File (Optional)
- **Status**: Disabled by default to protect privacy
- **Path**: `%AppData%/Shark PDF/logs/error-log.txt` (only if enabled)
- **Format**: JSON with timestamp
- **Content** (if enabled):
  - Error context (Context) - like "compress" or "merge"
  - Error type (Error Type) - like "FILE_TOO_LARGE"
  - Cleaned error message (without file names)
  - **Not logged**: File names, paths, content, personal information

#### 🔧 Logging Functions

```javascript
// in main.js
logError(context, error, additionalInfo)

// in renderer.js
logClientError(context, error, additionalInfo)
```

**Example Log (if enabled):**
```json
{
  "timestamp": "2025-11-03T10:30:45.123Z",
  "context": "compress-files",
  "error": {
    "message": "File is too large (600 MB, maximum: 500 MB)",
    "type": "Error",
    "code": "FILE_TOO_LARGE"
  },
  "fileCount": 3,
  "operation": "compress"
}
```

**⚠️ Important Note:**
- ❌ **Never logged**: `filePath`, `fileName`, `stack trace`, `userAgent`
- ✅ **Logged**: Error type, context, file count only

---

### 2. File Validation (File Validation)

#### 📏 Size Verification
- **Maximum**: 500 MB per file
- **Verification**: Before any processing operation
- **Message**: Shows actual size and maximum limit

```javascript
validateFileSize(filePath)
// Returns: { valid: boolean, error?: string, size?: number }
```

#### 📄 Type Verification
- **PDF**: For compression and merging
- **Images**: PNG, JPG, JPEG for conversion
- **Auto-rejection**: For unsupported file types

```javascript
validateFileType(filePath, allowedExtensions)
// Returns: { valid: boolean, error?: string }
```

#### 🔍 Empty File Detection
- Reject files with 0 bytes size
- Clear message for user

---

### 3. Temporary File Management

#### 🗑️ Automatic Cleanup

**⚠️ Important Clarification:**
Temporary files are **only preview images**, not your PDF files!

**Files That Get Deleted:**
- ✅ `thumb-*.png` - Preview thumbnails
- ✅ `preview-*.png` - Full preview images
- ✅ `gs-*.pdf` - Ghostscript temporary processing files

**Files That Are Never Touched:**
- ✅ Original PDF files (in your folders)
- ✅ Compressed PDF files (that you saved)
- ✅ Merged PDF files (that you saved)
- ✅ **Any file you chose to save**

**On Application Close:**
```javascript
app.on('before-quit', () => {
    cleanupTempFiles(); // Delete only temporary preview images
});
```

**Immediate Cleanup:**
- Immediate deletion after each operation (by default)
- Only from Windows `%TEMP%` folder
- Only files with specified prefixes (thumb-, preview-, gs-)

**Safe Tracking:**
```javascript
const TEMP_FILES = new Set();
// Add temporary file (preview image)
TEMP_FILES.add(tempFilePath); // only in %TEMP%
// Remove after use
TEMP_FILES.delete(tempFilePath);
```

---

### 4. Enhanced Error Messages

#### 🎯 Understandable Messages for Users

Instead of:
```
Error: ENOENT: no such file or directory
```

Now shows:
```
📂 File not found. It may have been deleted or moved.
```

#### 🔤 Message Types

| Icon | Technical Error | Displayed Message |
|------|-----------------|-------------------|
| 🔒 | Password Protected | File is password protected |
| 📂 | ENOENT | File not found |
| 🚫 | EACCES | Access permission denied |
| 💾 | ENOSPC | Storage is full |
| ⚠️ | Corrupted | File is corrupted or invalid |
| ⏱️ | Timeout | Operation timeout exceeded |

---

### 5. Ghostscript Error Handling

#### 🛠️ Handling Improvements

```javascript
handleGhostscriptError(error, stderr, context)
```

**Recognizes:**
- Password-protected files
- Corrupted files
- Memory errors
- Processing errors

**Logs:**
- Complete operation context
- Error message from stderr
- File information

---

### 6. Protection from Unexpected Errors

#### 🛡️ General Handlers

**In JavaScript:**
```javascript
window.addEventListener('error', (event) => {
    logClientError('uncaught-error', event.error, {...});
});

window.addEventListener('unhandledrejection', (event) => {
    logClientError('unhandled-rejection', event.reason);
});
```

**In Main Processes:**
```javascript
try {
    // Operation
} catch (error) {
    return handleOperationError('operation-name', error, context);
}
```

---

### 7. Timeout for Long Operations

#### ⏱️ Time Limit for Operations
```javascript
exec(command, { timeout: 30000 }, callback)
```
- **30 seconds** for Ghostscript operations
- Prevent app freezing
- Clear message when time is up

---

### 8. Display Technical Details

#### 📊 For Advanced Users

When an error occurs, user can see:
```html
<details>
  <summary>Technical Details</summary>
  <pre>Technical error message...</pre>
</details>
```

---

## 📈 Security Statistics

### What Was Improved:

| Area | Before | After |
|------|--------|-------|
| Error Logging | ❌ | ✅ Organized log file |
| Size Verification | ❌ | ✅ 500 MB maximum |
| Type Verification | Partial | ✅ Comprehensive |
| Temp File Cleanup | Manual | ✅ Automatic |
| Error Messages | Technical | ✅ Understandable |
| Exception Handling | Partial | ✅ Comprehensive |
| Timeout | ❌ | ✅ 30 seconds |

---

## 🔧 System Usage

### For Developers

#### 1. Log a New Error:
```javascript
// in main.js
logError('context-name', error, { 
    additionalInfo: 'value' 
});

// in renderer.js
await logClientError('context-name', error, { 
    additionalInfo: 'value' 
});
```

#### 2. Add Temporary File for Tracking:
```javascript
const tempFile = path.join(os.tmpdir(), 'temp-file.png');
TEMP_FILES.add(tempFile);

// After use
fs.unlinkSync(tempFile);
TEMP_FILES.delete(tempFile);
```

#### 3. Verify a File:
```javascript
const sizeCheck = validateFileSize(filePath);
if (!sizeCheck.valid) {
    return { success: false, message: sizeCheck.error };
}

const typeCheck = validateFileType(filePath, ['.pdf']);
if (!typeCheck.valid) {
    return { success: false, message: typeCheck.error };
}
```

---

## 📍 Important File Locations

### Log File:
- **Windows**: `C:\Users\[User]\AppData\Roaming\Shark PDF\logs\error-log.txt`
- **View Log**: Open folder from app settings (coming soon)

### Temporary Files:
- **Windows**: `C:\Users\[User]\AppData\Local\Temp\`
- **Prefix**: `thumb-*` or `preview-*`
- **Cleanup**: Automatic on close + every 24 hours

---

## ⚙️ Customizable Settings

```javascript
// in main.js
const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500 MB
const maxAge = 24 * 60 * 60 * 1000; // 24 hours
const timeout = 30000; // 30 seconds
```

---

## 🎯 Best Practices

### For Users:
1. ✅ Use files smaller than 500 MB
2. ✅ Verify correct file type
3. ✅ Check available disk space
4. ✅ Review error log when problems occur

### For Developers:
1. ✅ Use `try-catch` in all async operations
2. ✅ Log errors with complete context
3. ✅ Verify files before processing
4. ✅ Always clean up temporary files
5. ✅ Use clear error messages for users

---

## 🐛 Reporting Issues

If you encounter a problem:
1. Check the `error-log.txt` file
2. Copy relevant log content
3. Send a report including:
   - Problem description
   - Steps to reproduce
   - Log content
   - App version

---

## 🔮 Future Improvements

- [ ] UI for viewing logs inside the app
- [ ] Auto-send error reports (optional)
- [ ] Resource usage statistics
- [ ] Proactive alerts for potential issues
- [ ] Backup system for important files

---

**Developer**: Yasir Sagheer
**Version**: 1.2.0
**Last Update**: November 9, 2025

</div>
