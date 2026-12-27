#!/usr/bin/env python3
"""GitHub Pages用の静的な共有ページとOGP画像を生成する。"""
from html import escape
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / 'public'
BASE = 'https://hideokamoto.github.io/learn-rdf'
FONT_BOLD = '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
FONT_REGULAR = '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'

STAGES = {
    'tut': ('チュートリアル', '文をつないで、質問に答える', 'tutorial'),
    's1': ('ステージ1', '手を動かして確認する', 'stage1'),
    's2': ('ステージ2', '予想して、裏切られる', 'stage2'),
    's3': ('ステージ3', '書かれていないものを扱う', 'stage3'),
    's4': ('ステージ4', '意味のルールを足す', 'stage4'),
}


def results():
    yield 'tut', '', '全6ステップ完了'
    yield 's1', '', '全6項目クリア'
    for hits in range(7):
        yield 's2', str(hits), f'予想的中 {hits}/6'
    for stage in ('s3', 's4'):
        for q1 in range(8):
            for q3 in range(8):
                yield stage, f'{q1}-{q3}', f'1問目 {q1}/7・3問目一発 {q3}/7'


def write_share(stage, score_path, score):
    name, title, fragment = STAGES[stage]
    directory = PUBLIC / 'share' / stage / score_path if score_path else PUBLIC / 'share' / stage
    directory.mkdir(parents=True, exist_ok=True)
    write_image(directory / 'og.png', score, f'{name} {title}')
    url = f'{BASE}/share/{stage}/{score_path + "/" if score_path else ""}'
    play_url = f'{BASE}/#{fragment}'
    html = share_html(score, name, title, url, play_url)
    (directory / 'index.html').write_text(html, encoding='utf-8')


def write_image(path, score, subtitle):
    score_size = 64 if len(score) <= 12 else 48 if len(score) <= 20 else 38
    subprocess.run(
        [
            'convert',
            '-size', '1200x630',
            'gradient:#071c32-#177a64',
            '-font', FONT_BOLD,
            '-fill', '#a7f3d0',
            '-pointsize', '34',
            '-annotate', '+70+112',
            'RDFチュートリアル',
            '-fill', 'white',
            '-pointsize', str(score_size),
            '-annotate', '+70+255',
            score,
            '-fill', '#d9e9e4',
            '-pointsize', '34',
            '-annotate', '+70+345',
            subtitle,
            '-font', FONT_REGULAR,
            '-pointsize', '28',
            '-fill', '#a7f3d0',
            '-annotate', '+70+548',
            'この結果に挑戦',
            '-fill', '#c8d7df',
            '-gravity', 'SouthEast',
            '-annotate', '+70+60',
            'hideokamoto.github.io/learn-rdf',
            'PNG32:' + str(path),
        ],
        check=True,
    )


def share_html(score, name, title, url, play_url):
    heading = f'{score} | {name}'
    description = f'RDFチュートリアルの{name}「{title}」の結果。'
    image = url + 'og.png'
    return f'''<!doctype html>
<html lang="ja">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{escape(heading)}</title>
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="RDFチュートリアル" />
    <meta property="og:locale" content="ja_JP" />
    <meta property="og:title" content="{escape(heading)}" />
    <meta property="og:description" content="{escape(description)}" />
    <meta property="og:url" content="{escape(url)}" />
    <meta property="og:image" content="{escape(image)}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="{escape(heading)}" />
    <meta name="twitter:description" content="{escape(description)}" />
    <meta name="twitter:image" content="{escape(image)}" />
    <style>
      body {{ margin: 0; font-family: sans-serif; color: white; background: linear-gradient(135deg, #071c32, #177a64); }}
      main {{ box-sizing: border-box; min-height: 100vh; padding: 64px 24px; text-align: center; }}
      .kicker {{ color: #a7f3d0; font-weight: 700; letter-spacing: .16em; }}
      h1 {{ max-width: 960px; margin: 88px auto 24px; font-size: clamp(36px, 7vw, 64px); line-height: 1.15; }}
      .description {{ color: #d9e9e4; font-size: 20px; }}
      a {{ display: inline-block; margin-top: 48px; padding: 14px 28px; border-radius: 999px; color: #071c32; background: #a7f3d0; font-weight: 800; text-decoration: none; }}
    </style>
  </head>
  <body>
    <main>
      <p class="kicker">RDFチュートリアル</p>
      <h1>{escape(score)}</h1>
      <p class="description">{escape(name)}「{escape(title)}」</p>
      <a href="{escape(play_url)}">この結果に挑戦</a>
    </main>
  </body>
</html>
'''


def main():
    for item in results():
        write_share(*item)
    write_image(PUBLIC / 'og-image.png', 'RDFを手を動かして学ぶ', 'チュートリアルからステージ4まで')


if __name__ == '__main__':
    main()
