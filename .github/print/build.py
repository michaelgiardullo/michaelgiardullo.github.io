"""Render each localized homepage into a two-sheet, clickable A4 portfolio."""
from pathlib import Path
from urllib.parse import urlsplit
import os
import shutil
import qrcode
from playwright.sync_api import sync_playwright
from pypdf import PdfReader

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
ORIGIN = "https://michaelgiardullo.github.io"


def matrix(url):
    qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, border=4)
    qr.add_data(url, optimize=0)
    qr.make(fit=True)
    return qr.get_matrix()


def render(browser, lang, theme):
    page = browser.new_page(viewport={"width": 1200, "height": 1100}, device_scale_factor=3)

    # Use public URLs for links, but load only the files in the current checkout.
    def local(route):
        u = urlsplit(route.request.url)
        path = (ROOT / (u.path.strip("/") or "index.html")).resolve()
        if u.netloc == urlsplit(ORIGIN).netloc and path.is_relative_to(ROOT) and path.is_file():
            route.fulfill(path=path)
        else:
            route.abort()

    page.route("**/*", local)
    page.goto(f"{ORIGIN}/?lang={lang}")
    assert page.locator("html").get_attribute("lang") == lang
    if theme == "light":
        page.locator(".theme").click()
    suffix = "-Light" if theme == "light" else ""
    output = ROOT / f"Michael-Giardullo-{lang.upper()}{suffix}.pdf"
    assert page.locator(".pdf-download").evaluate("a => a.href") == f"{ORIGIN}/{output.name}"
    page.add_style_tag(path=HERE / "print.css")
    urls = page.evaluate((HERE / "layout.js").read_text())
    codes = {url: matrix(url) for url in set(urls)}
    sizes = page.evaluate((HERE / "finish.js").read_text(), codes)
    print(f"{lang} {theme}: type sizes in points {sizes}")
    page.pdf(path=output, print_background=True, prefer_css_page_size=True,
             display_header_footer=False, tagged=True)
    page.close()
    doc = PdfReader(output)
    assert len(doc.pages) == 2, f"{lang} needs a layout adjustment"
    links = {a.get_object().get("/A", {}).get("/URI")
             for sheet in doc.pages for a in sheet.get("/Annots", [])}
    assert set(urls) <= links, f"Missing PDF links: {set(urls) - links}"
    print(f"{output.name}: 2 pages, {len(urls)} codes, {len(codes)} destinations")


if __name__ == "__main__":
    with sync_playwright() as playwright:
        chrome = os.getenv("CHROME_PATH") or shutil.which("google-chrome")
        browser = playwright.chromium.launch(executable_path=chrome, args=["--disable-gpu"])
        for language in ("en", "ja"):
            for theme in ("dark", "light"):
                render(browser, language, theme)
        browser.close()
