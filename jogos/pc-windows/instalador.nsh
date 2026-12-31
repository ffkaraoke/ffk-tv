!macro customInstall
  CreateShortCut "$DESKTOP\TV Directo.lnk" "$INSTDIR\${APP_EXECUTABLE_FILENAME}" "--directo" "$INSTDIR\resources\directo.ico"
  CreateShortCut "$SMPROGRAMS\TV Directo.lnk" "$INSTDIR\${APP_EXECUTABLE_FILENAME}" "--directo" "$INSTDIR\resources\directo.ico"
!macroend
!macro customUnInstall
  Delete "$DESKTOP\TV Directo.lnk"
  Delete "$SMPROGRAMS\TV Directo.lnk"
!macroend
