LET'S LEARN ENGLISH AND MALAYALAM ALPHABETS — DESKTOP APP

This package opens the existing Level 1 app inside its own Windows application
window (not a normal browser tab). The lesson files and pictures are local.
After PySide6 has been installed, the app can be used without internet.

IMPORTANT:
- This ZIP is the desktop-app source project, not a prebuilt EXE.
- First setup requires Python and PySide6. Installing PySide6 normally needs
  an internet connection. After installation, lessons run offline.
- For a fully installable EXE, package this project on Windows using PyInstaller.

RUN:
1. Extract this ZIP.
2. Make sure Python 3.10+ is installed on Windows.
3. Double-click RUN_WINDOWS.bat.
   It installs PySide6 (first time only) and launches the app window.
4. On later runs, you can double-click RUN_WINDOWS.bat again. If already
   installed, it will launch without downloading PySide6 again.

WHAT'S NEW
- Malayalam now asks first: Swaraksharangal (15) or Vyanjanaksharangal (36).
- "Learn and Listen" first shows ALL letters of the chosen set. Touch a
  letter to open it; the arrows then continue through the set in order.
  The back arrow in a lesson returns to the all-letters screen.
- Malayalam voice for letters and words (see MALAYALAM VOICE below).
- Letters with no common starting word show the letter card only.

FEMALE VOICES (recommended)
Double-click MAKE_VOICES.bat once (needs internet while it runs). It creates
female voice recordings for every letter and word:
  English   : en-US-JennyNeural
  Malayalam : ml-IN-SobhanaNeural
and saves them in assets/audio/. The app then plays them offline and no voice
needs to be installed on the school computers. To use other voices, edit the
VOICE_EN / VOICE_ML lines at the top of make_voices.py. Teacher recordings
with the same file names replace the generated ones.

WRONG PRONUNCIATION
See the top of make_voices.py: add a spelling fix in SAY, then run
  py make_voices.py --only <id>

ANIMATION
Built in: the picture floats gently, bounces when touched or spoken, and the
letter pops when spoken. For a real animated picture of an object, put a
small animated file with the SAME NAME as the picture but in an animations
folder, as .webp or .gif:
  assets/english/animations/apple.gif
  assets/malayalam/animations/aana.webp
It is shown instead of the still picture; objects without one keep the still.

VOICE SETTINGS
Tap the gear (bottom-left) to choose the English and Malayalam voice and test
it. By default the app picks a female voice when one is installed.

MALAYALAM VOICE
The app speaks using the voice installed on the computer. Windows needs a
Malayalam voice for this:
  Settings > Time & language > Language & region > add Malayalam, and
  install its "Text-to-speech" feature. Restart the app afterwards.
If no Malayalam voice exists, the app shows a message when it is needed.
Better and fully offline: use teacher recordings. Put mp3 files here and
they are played instead of the computer voice (id names are in data.js):
  assets/audio/malayalam/<id>-letter.mp3   e.g. a-letter.mp3, ka-letter.mp3
  assets/audio/malayalam/<id>-word.mp3     e.g. a-word.mp3,   ka-word.mp3
  assets/audio/english/<id>-letter.mp3     e.g. a-letter.mp3
  assets/audio/english/<id>-word.mp3       e.g. a-word.mp3
Missing files simply fall back to the computer voice.

PICTURES:
Copy your own images into:
  assets/english/
  assets/malayalam/

English examples:
  assets/english/apple.png
  assets/english/ball.png

Keep filenames exactly as referenced in data.js. The app will use emoji
fallbacks for pictures that have not been added yet.

OFFLINE USE:
Once Python and PySide6 are installed, disconnect from the internet and run
the app again. All HTML, CSS, JavaScript and picture assets are loaded locally.

OPTIONAL EXE BUILD (Windows):
Open Command Prompt in this folder and run:
  py -m pip install pyinstaller
  py -m PyInstaller --noconfirm --windowed --onedir --name AlphabetLearning --add-data "index.html;." --add-data "style.css;." --add-data "app.js;." --add-data "data.js;." --add-data "assets;assets" main.py

Note: For distribution, test the packaged folder on the target Windows PC.
