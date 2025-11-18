# Language System Documentation / دليل نظام اللغات

## Overview / نظرة عامة

This document explains the multi-language support system implemented in the PDF Tools application.
يشرح هذا المستند نظام دعم اللغات المتعددة المُطبق في تطبيق Shark PDF.

## Features / المميزات

### Arabic (العربية)
- ✅ دعم كامل للغة العربية (اللغة الافتراضية)
- ✅ اتجاه النص من اليمين لليسار (RTL)
- ✅ خط Cairo المُحسّن للعربية
- ✅ جميع واجهات التطبيق مترجمة بالكامل

### English
- ✅ Full English language support
- ✅ Left-to-right text direction (LTR)
- ✅ System fonts optimized for English
- ✅ All application interfaces fully translated

## How to Use / كيفية الاستخدام

### Changing Language / تغيير اللغة

1. **Open Settings / فتح الإعدادات**
   - Click the settings button (⚙️) in the sidebar
   - انقر على زر الإعدادات (⚙️) في الشريط الجانبي

2. **Select Language / اختر اللغة**
   - In the settings modal, find the "Language" section with the 🌐 icon
   - في نافذة الإعدادات، ابحث عن قسم "اللغة" برمز 🌐
   
3. **Choose Your Preference / اختر تفضيلاتك**
   - Select "العربية" for Arabic
   - Select "English" for English
   - اختر "العربية" للغة العربية
   - اختر "English" للغة الإنجليزية

4. **Save Changes / حفظ التغييرات**
   - Click "Save Changes" button
   - انقر على زر "حفظ التغييرات"
   - The language will be applied immediately and saved for future sessions
   - سيتم تطبيق اللغة فوراً وحفظها للجلسات المستقبلية

## Technical Details / التفاصيل التقنية

### Files Modified / الملفات المُعدلة

1. **translations.js** - New file containing all translations
   - ملف جديد يحتوي على جميع الترجمات

2. **index.html** - Added language section in settings
   - إضافة قسم اللغة في الإعدادات

3. **renderer.js** - Language switching logic
   - منطق تبديل اللغة

4. **style.css** - RTL/LTR support
   - دعم RTL/LTR

### How It Works / كيف يعمل

1. **Translation Storage / تخزين الترجمات**
   - All translations are stored in `translations.js`
   - جميع الترجمات مُخزنة في `translations.js`

2. **Language Detection / كشف اللغة**
   - The app loads the saved language preference from localStorage
   - يحمل التطبيق تفضيل اللغة المحفوظ من localStorage

3. **Dynamic Updates / التحديثات الديناميكية**
   - When language changes, all UI elements update automatically
   - عند تغيير اللغة، تتحدث جميع عناصر الواجهة تلقائياً

4. **Direction Support / دعم الاتجاه**
   - HTML `dir` attribute changes between `rtl` and `ltr`
   - خاصية `dir` في HTML تتغير بين `rtl` و `ltr`

## Adding New Translations / إضافة ترجمات جديدة

To add new translatable text:
لإضافة نص قابل للترجمة:

1. **Add to translations.js:**
   ```javascript
   ar: {
       yourKey: "النص بالعربية"
   },
   en: {
       yourKey: "English Text"
   }
   ```

2. **Use in HTML with data-i18n attribute:**
   ```html
   <span data-i18n="yourKey">النص بالعربية</span>
   ```

3. **Or use in JavaScript with t() function:**
   ```javascript
   const text = t('yourKey');
   ```

## Window Size Support / دعم أحجام النوافذ

The language switching works seamlessly in both window modes:
يعمل تبديل اللغة بسلاسة في كلا وضعي النافذة:

- ✅ **Compact Mode / الوضع الصغير** - All text properly scaled
- ✅ **Large Mode / الوضع الكبير** - Full text visibility

## Notes / ملاحظات

- Language preference is saved automatically
  تُحفظ تفضيلات اللغة تلقائياً
  
- The app remembers your language choice between sessions
  يتذكر التطبيق اختيارك للغة بين الجلسات
  
- Changing language doesn't affect your files or settings
  تغيير اللغة لا يؤثر على ملفاتك أو إعداداتك
  
- Both RTL and LTR layouts are fully supported
  كلا من تخطيطات RTL و LTR مدعومة بالكامل

## Future Enhancements / تحسينات مستقبلية

Potential features to add:
مميزات محتملة للإضافة:

- [ ] More languages (French, Spanish, etc.)
- [ ] Auto-detect system language
- [ ] Export/import custom translations
- [ ] Translation editor UI

---

For support or questions, please refer to the main README.md file.
للدعم أو الأسئلة، يرجى الرجوع إلى ملف README.md الرئيسي.
