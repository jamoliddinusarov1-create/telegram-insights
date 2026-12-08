@echo off
cd /d "%~dp0"
echo == Frontend build ==
cd frontend
call npm install
call npm run build
cd ..
echo == Frontendni backendga kochirish ==
rmdir /s /q backend\static 2>nul
xcopy /e /i /y frontend\dist backend\static
echo == Backend muhiti ==
cd backend
python -m venv venv
call venv\Scripts\activate
pip install -r requirements.txt
echo.
echo Tayyor! start.bat ni ishga tushiring.
pause
