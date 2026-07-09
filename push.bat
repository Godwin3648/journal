@echo off
echo ==============================================
echo   UPLOADING AURA TRADING JOURNAL TO GITHUB
echo ==============================================
echo.

:: Initialize git repository
git init

:: Add all files according to .gitignore
git add .

:: Make the initial commit
git commit -m "Initial commit: AI Trading Journal Web App"

:: Rename the branch to main
git branch -M main

:: Add the remote GitHub repository
git remote remove origin 2>nul
git remote add origin https://github.com/Godwin3648/journal.git

echo.
echo Pushing to GitHub (You may be prompted to log in/authenticate)...
echo.
git push -u origin main

echo.
echo ==============================================
echo   UPLOAD OPERATION COMPLETE!
echo ==============================================
pause
