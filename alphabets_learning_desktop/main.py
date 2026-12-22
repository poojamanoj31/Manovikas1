import sys
from pathlib import Path
from PySide6.QtCore import QUrl
from PySide6.QtWidgets import QApplication, QMainWindow
from PySide6.QtWebEngineWidgets import QWebEngineView
from PySide6.QtWebEngineCore import QWebEngineSettings, QWebEnginePage, QWebEngineProfile

ROOT = Path(__file__).resolve().parent


class DebugPage(QWebEnginePage):
    """Prints the app's console messages (picture OK / NOT FOUND) in the terminal."""
    def javaScriptConsoleMessage(self, level, message, line, source):
        print(message)


class AlphabetLearningApp(QMainWindow):
    def __init__(self):
        super().__init__()
        self.setWindowTitle("Let's Learn English and Malayalam Alphabets")
        self.resize(1280, 800)
        self.setMinimumSize(900, 600)

        # Always load the newest files (no cache)
        QWebEngineProfile.defaultProfile().setHttpCacheType(QWebEngineProfile.HttpCacheType.NoCache)

        view = QWebEngineView(self)
        view.setPage(DebugPage(view))
        view.settings().setAttribute(QWebEngineSettings.WebAttribute.PlaybackRequiresUserGesture, False)
        view.setUrl(QUrl.fromLocalFile(str(ROOT / "index.html")))
        self.setCentralWidget(view)


if __name__ == "__main__":
    print("App folder:", ROOT)
    app = QApplication(sys.argv)
    window = AlphabetLearningApp()
    window.show()
    sys.exit(app.exec())
