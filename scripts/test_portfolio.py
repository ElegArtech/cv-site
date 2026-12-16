"""Contrats de publication du portfolio et de ses liens avec le CV."""
from html.parser import HTMLParser
from pathlib import Path
import re
import unittest
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parents[1]


class Portfolio(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.assets = []

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag == 'a' and 'href' in values:
            self.links.append(values['href'])
        if tag in {'img', 'script', 'iframe'}:
            self.assets.append(values.get('src', ''))
        if tag == 'link' and values.get('rel') in {'stylesheet', 'preload'}:
            self.assets.append(values['href'])


class PortfolioTest(unittest.TestCase):
    def setUp(self):
        self.page = Portfolio()
        self.page.feed((ROOT / 'portfolio/index.html').read_text(encoding='utf-8'))

    def test_return_links_target_interactive_nodes(self):
        cv = (ROOT / 'index.html').read_text(encoding='utf-8')
        nodes = set(re.findall(r"\{id:'([^']+)', type:", cv))
        links = {a[4:] for a in self.page.links if a.startswith('../#')}
        self.assertIn('r-cr-ca', links)
        self.assertFalse(links - nodes, links - nodes)

    def test_downloads(self):
        for name in ('cv', 'portfolio'):
            path = f'assets/{name}-alexandre-berge.pdf'
            self.assertIn('../' + path, self.page.links)
            with (ROOT / path).open('rb') as pdf:
                self.assertEqual(pdf.read(5), b'%PDF-')

    def test_no_remote_resources(self):
        for url in self.page.assets:
            parsed = urlsplit(url)
            self.assertFalse(parsed.scheme or parsed.netloc, url)

    def test_published_directories(self):
        workflow = (ROOT / '.github/workflows/site.yml').read_text(encoding='utf-8')
        archive = next(line for line in workflow.splitlines() if 'git archive HEAD' in line)
        for directory in ('portfolio', 'assets', 'fonts', 'codicillus', 'rationarium'):
            self.assertIn(directory, archive.split())


if __name__ == '__main__':
    unittest.main()
