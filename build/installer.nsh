!include "nsDialogs.nsh"
!include "LogicLib.nsh"

Var Dialog
Var LanguageDroplist  
Var AppLanguage

!macro customInit
  StrCpy $AppLanguage "ar"
!macroend

Page custom LanguageSelectionPage LanguageSelectionPageLeave

Function LanguageSelectionPage
  nsDialogs::Create 1018
  Pop $Dialog
  
  # العنوان بالعربي والإنجليزي
  nsDialogs::CreateControl STATIC ${WS_VISIBLE}|${WS_CHILD}|${SS_CENTER} 0 0 10u 300u 20u "Language Selection | اختيار اللغة"
  Pop $0
  
  # نص توضيحي بالإنجليزي
  nsDialogs::CreateControl STATIC ${WS_VISIBLE}|${WS_CHILD}|${SS_LEFT} 0 10u 35u 280u 20u "Please select your preferred language for the application:"
  Pop $0
  
  # نص توضيحي بالعربي
  nsDialogs::CreateControl STATIC ${WS_VISIBLE}|${WS_CHILD}|${SS_RIGHT} 0 10u 55u 280u 20u "الرجاء اختيار اللغة المفضلة للتطبيق:"
  Pop $0
  
  # تسمية القائمة بالعربي والإنجليزي
  nsDialogs::CreateControl STATIC ${WS_VISIBLE}|${WS_CHILD}|${SS_CENTER} 0 10u 80u 280u 15u "Language | اللغة"
  Pop $0

  # القائمة المنسدلة
  nsDialogs::CreateControl COMBOBOX ${WS_VISIBLE}|${WS_CHILD}|${WS_TABSTOP}|${CBS_DROPDOWNLIST} 0 90u 100u 120u 60u ""
  Pop $LanguageDroplist
  
  SendMessage $LanguageDroplist ${CB_ADDSTRING} 0 "STR:العربية (Arabic)"
  SendMessage $LanguageDroplist ${CB_ADDSTRING} 0 "STR:English (الإنجليزية)"
  SendMessage $LanguageDroplist ${CB_SETCURSEL} 0 0

  nsDialogs::Show
FunctionEnd

Function LanguageSelectionPageLeave
  SendMessage $LanguageDroplist ${CB_GETCURSEL} 0 0 $0
  ${If} $0 == 1
    StrCpy $AppLanguage "en"
  ${Else}
    StrCpy $AppLanguage "ar"
  ${EndIf}
FunctionEnd

!macro customInstall
  CreateDirectory "$APPDATA\Shark PDF"
  FileOpen $0 "$APPDATA\Shark PDF\settings.json" w
  FileWrite $0 '{"language":"$AppLanguage","firstRun":false}'
  FileClose $0
  ExecWait '"$INSTDIR\resources\libs\vc_redist.x64.exe" /install /passive /norestart'
!macroend