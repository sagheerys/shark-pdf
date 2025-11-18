# 🛡️ Security Guide - دليل الأمان

**Last Updated: November 9, 2025**
**آخر تحديث: 9 نوفمبر 2025**

---

<div dir="rtl">

## نصائح لاستخدام آمن للتطبيق

### ✅ ما يجب فعله

#### 📏 حجم الملفات
- ✅ استخدم ملفات أقل من **500 MB**
- ✅ للملفات الكبيرة جداً، قسّمها أولاً
- ✅ تحقق من مساحة القرص المتوفرة

#### 📄 نوع الملفات
- ✅ **للضغط والدمج**: استخدم ملفات `.pdf` فقط
- ✅ **للتحويل**: استخدم `.png`, `.jpg`, `.jpeg` فقط
- ✅ تأكد من أن الملفات غير تالفة

#### 💾 الحفظ
- ✅ اختر موقع حفظ بمساحة كافية
- ✅ لا تحفظ فوق الملفات الأصلية
- ✅ احتفظ بنسخة احتياطية من الملفات المهمة

---

### ❌ ما يجب تجنبه

#### 🚫 لا تفعل
- ❌ **لا تحاول معالجة ملفات أكبر من 500 MB**
- ❌ **لا تستخدم ملفات محمية بكلمة مرور** (قم بإزالة الحماية أولاً)
- ❌ **لا تغلق التطبيق أثناء المعالجة**
- ❌ **لا تملأ القرص بالكامل** (اترك مساحة حرة)

---

## 🔍 كيفية التعامل مع الأخطاء

### عند ظهور خطأ:

#### 1️⃣ اقرأ رسالة الخطأ
الرسائل مصممة لتكون واضحة ومفهومة:
- 🔒 = ملف محمي
- 📂 = ملف غير موجود
- 💾 = مساحة غير كافية
- ⚠️ = ملف تالف

#### 2️⃣ تحقق من الملف
- هل الملف موجود؟
- هل حجمه مناسب؟
- هل النوع صحيح؟
- هل هو سليم وغير تالف؟

#### 3️⃣ راجع السجل (للمستخدمين المتقدمين)
الموقع: `%AppData%\Shark PDF\logs\error-log.txt`

```powershell
# لفتح مجلد السجلات:
explorer "%AppData%\Shark PDF\logs"
```

#### 4️⃣ أعد المحاولة
- أعد تشغيل التطبيق
- جرب ملفاً آخر
- تحقق من النظام

---

## 🎯 حلول للمشاكل الشائعة

### المشكلة: "الملف كبير جداً"
**الحل:**
- استخدم أداة تقسيم PDF لتقسيم الملف
- قلل جودة الصور داخل PDF قبل المعالجة
- عالج جزءاً من الصفحات في كل مرة

---

### المشكلة: "الملف محمي بكلمة مرور"
**الحل:**
- استخدم أداة إزالة كلمة المرور أولاً
- افتح الملف في Adobe Reader وأزل الحماية
- احفظ نسخة غير محمية

---

### المشكلة: "مساحة التخزين ممتلئة"
**الحل:**
```powershell
# تنظيف الملفات المؤقتة:
cleanmgr

# أو حذف ملفات غير ضرورية:
explorer %TEMP%
```

---

### المشكلة: "الملف تالف"
**الحل:**
- حاول فتح الملف في برنامج آخر للتحقق
- قد تحتاج لإصلاح الملف باستخدام أداة متخصصة
- حاول مع ملف آخر

---

### المشكلة: "انتهت مهلة العملية"
**الحل:**
- الملف قد يكون كبير جداً
- جرب ملفاً أصغر
- أعد تشغيل الحاسوب لتحرير الموارد

---

## 📊 مؤشرات الأمان

### 🟢 آمن للاستخدام
- الملف أقل من 500 MB
- النوع مدعوم (PDF أو صورة)
- لا توجد حماية بكلمة مرور
- مساحة كافية على القرص

### 🟡 استخدم بحذر
- الملف بين 400-500 MB (قريب من الحد)
- عدد كبير من الملفات (أكثر من 50)
- مساحة القرص أقل من 1 GB

### 🔴 لا تستخدم
- الملف أكبر من 500 MB
- نوع ملف غير مدعوم
- ملف محمي بكلمة مرور
- القرص ممتلئ تقريباً

---

## 🔐 حماية بياناتك

### قبل المعالجة
1. ✅ **احتفظ بنسخة احتياطية** من الملفات الأصلية
2. ✅ **تأكد من أن الملفات سليمة**
3. ✅ **اختبر مع ملف صغير أولاً**

### أثناء المعالجة
1. ✅ **لا تغلق التطبيق**
2. ✅ **لا تعدل الملفات الأصلية**
3. ✅ **راقب شريط التقدم**

### بعد المعالجة
1. ✅ **تحقق من النتيجة**
2. ✅ **احفظ في مكان آمن**
3. ✅ **يمكنك حذف الملفات الأصلية بعد التأكد**

---

## 🧹 صيانة دورية

### يومياً
- لا حاجة لشيء! التطبيق ينظف نفسه تلقائياً

### أسبوعياً
- راجع ملف السجل إذا واجهت مشاكل متكررة

### شهرياً
```powershell
# حذف السجلات القديمة (اختياري):
del "%AppData%\Shark PDF\logs\error-log.txt"
```

---

## 📞 احصل على المساعدة

### خطوات الإبلاغ عن مشكلة:

1. **انسخ رسالة الخطأ** من التطبيق
2. **افتح ملف السجل**:
   ```powershell
   notepad "%AppData%\Shark PDF\logs\error-log.txt"
   ```
3. **انسخ آخر مدخل** في السجل
4. **أرسل تقريراً** يتضمن:
   - وصف المشكلة
   - رسالة الخطأ
   - محتوى السجل
   - خطوات إعادة إنتاج المشكلة

---

## ⚡ نصائح للأداء الأفضل

### 🚀 سرعة أعلى
- استخدم ملفات أصغر حجماً
- أغلق البرامج الأخرى
- اختر جودة مناسبة (لا تختر الأعلى دائماً)

### 💾 استهلاك أقل للموارد
- عالج ملفات قليلة في كل مرة
- نظف الملفات المؤقتة بانتظام
- أعد تشغيل التطبيق بعد عمليات كثيرة

---

## ✨ أفضل الممارسات

### للاستخدام اليومي:
1. ✅ ابدأ بجودة **متوسطة** ثم عدّل حسب الحاجة
2. ✅ استخدم **الوضع الفردي** لملفات كثيرة
3. ✅ **احفظ في مجلد منفصل** للتنظيم
4. ✅ **سمِّ الملفات بوضوح**

### للملفات المهمة:
1. ✅ **اختبر مع نسخة أولاً**
2. ✅ **احتفظ بالأصل دائماً**
3. ✅ **تحقق من النتيجة قبل الحذف**
4. ✅ **استخدم النسخ الاحتياطي السحابي**

---

## 🎓 تعلم المزيد

- 📚 **SECURITY_FEATURES.md**: تفاصيل تقنية شاملة
- 📝 **CHANGELOG.md**: سجل التحديثات
- 💡 **اقرأ رسائل الخطأ**: مصممة لتوجيهك

---

**تذكر:** التطبيق مصمم لحمايتك! 🛡️

جميع رسائل الخطأ والتحذيرات موجودة لمساعدتك في استخدام آمن وفعال.

**Developer**: Yasir Sagheer
**Version**: 1.2.0
**Last Update**: November 9, 2025

</div>

---

<div dir="ltr">

## Tips for Safe Application Usage

### ✅ What You Should Do

#### 📏 File Size
- ✅ Use files smaller than **500 MB**
- ✅ For very large files, split them first
- ✅ Check available disk space

#### 📄 File Types
- ✅ **For compression and merging**: use only `.pdf` files
- ✅ **For conversion**: use `.png`, `.jpg`, `.jpeg` only
- ✅ Make sure files are not corrupted

#### 💾 Saving
- ✅ Choose save location with sufficient space
- ✅ Don't save over original files
- ✅ Keep backup copies of important files

---

### ❌ What You Should Avoid

#### 🚫 Don't Do This
- ❌ **Don't try to process files larger than 500 MB**
- ❌ **Don't use files protected with password** (remove protection first)
- ❌ **Don't close the application during processing**
- ❌ **Don't fill the disk completely** (leave free space)

---

## 🔍 How to Handle Errors

### When an Error Appears:

#### 1️⃣ Read the Error Message
Messages are designed to be clear and understandable:
- 🔒 = File is protected
- 📂 = File not found
- 💾 = Insufficient space
- ⚠️ = File is corrupted

#### 2️⃣ Check the File
- Is the file present?
- Is its size appropriate?
- Is the type correct?
- Is it intact and not corrupted?

#### 3️⃣ Review the Log (For Advanced Users)
Location: `%AppData%\Shark PDF\logs\error-log.txt`

```powershell
# To open logs folder:
explorer "%AppData%\Shark PDF\logs"
```

#### 4️⃣ Try Again
- Restart the application
- Try another file
- Check your system

---

## 🎯 Solutions for Common Problems

### Problem: "File is Too Large"
**Solution:**
- Use a PDF splitting tool to split the file
- Reduce image quality inside PDF before processing
- Process a portion of pages at a time

---

### Problem: "File is Password Protected"
**Solution:**
- Use a password removal tool first
- Open the file in Adobe Reader and remove protection
- Save an unprotected copy

---

### Problem: "Storage is Full"
**Solution:**
```powershell
# Clean temporary files:
cleanmgr

# Or delete unnecessary files:
explorer %TEMP%
```

---

### Problem: "File is Corrupted"
**Solution:**
- Try opening the file in another program to verify
- You may need to repair the file using a specialized tool
- Try with another file

---

### Problem: "Operation Timeout Exceeded"
**Solution:**
- The file may be too large
- Try a smaller file
- Restart your computer to free up resources

---

## 📊 Security Indicators

### 🟢 Safe to Use
- File is less than 500 MB
- Type is supported (PDF or image)
- No password protection
- Sufficient disk space

### 🟡 Use with Caution
- File is between 400-500 MB (close to limit)
- Large number of files (more than 50)
- Disk space less than 1 GB

### 🔴 Don't Use
- File larger than 500 MB
- Unsupported file type
- File protected with password
- Disk almost full

---

## 🔐 Protecting Your Data

### Before Processing
1. ✅ **Keep backup copies** of original files
2. ✅ **Make sure files are intact**
3. ✅ **Test with small file first**

### During Processing
1. ✅ **Don't close the application**
2. ✅ **Don't modify original files**
3. ✅ **Monitor the progress bar**

### After Processing
1. ✅ **Verify the result**
2. ✅ **Save to safe location**
3. ✅ **You can delete originals after verification**

---

## 🧹 Regular Maintenance

### Daily
- Nothing needed! Application cleans itself automatically

### Weekly
- Review log file if you encounter recurring problems

### Monthly
```powershell
# Delete old logs (optional):
del "%AppData%\Shark PDF\logs\error-log.txt"
```

---

## 📞 Get Help

### Steps to Report a Problem:

1. **Copy the error message** from the application
2. **Open the log file**:
   ```powershell
   notepad "%AppData%\Shark PDF\logs\error-log.txt"
   ```
3. **Copy the latest entry** in the log
4. **Send a report** including:
   - Problem description
   - Error message
   - Log content
   - Steps to reproduce the problem

---

## ⚡ Tips for Better Performance

### 🚀 Higher Speed
- Use smaller file sizes
- Close other programs
- Choose appropriate quality (don't always choose highest)

### 💾 Lower Resource Consumption
- Process few files at a time
- Clean temporary files regularly
- Restart the application after many operations

---

## ✨ Best Practices

### For Daily Use:
1. ✅ Start with **medium quality** then adjust as needed
2. ✅ Use **individual mode** for many files
3. ✅ **Save in separate folder** for organization
4. ✅ **Name files clearly**

### For Important Files:
1. ✅ **Test with copy first**
2. ✅ **Always keep the original**
3. ✅ **Verify result before deleting**
4. ✅ **Use cloud backup**

---

## 🎓 Learn More

- 📚 **SECURITY_FEATURES.md**: Comprehensive technical details
- 📝 **CHANGELOG.md**: Update log
- 💡 **Read error messages**: Designed to guide you

---

**Remember:** The application is designed to protect you! 🛡️

All error messages and warnings are here to help you use the application safely and effectively.

**Developer**: Yasir Sagheer
**Version**: 1.2.0
**Last Update**: November 9, 2025

</div>
