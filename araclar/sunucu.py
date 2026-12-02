#!/usr/bin/env python3
"""Sesli Kitaplık — yerel sunucu (Pardus/Linux/macOS). baslat.sh bunu çalıştırır.
Uygulamayı http://localhost:8765/ adresinde açar; pencere açık kaldıkça çalışır."""
import http.server
import os
import socket
import sys
import webbrowser
from functools import partial

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class Isleyici(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      '.mjs': 'text/javascript', '.js': 'text/javascript', '.wasm': 'application/wasm',
                      '.onnx': 'application/octet-stream', '.webmanifest': 'application/manifest+json',
                      '.json': 'application/json', '.woff2': 'font/woff2', '.opus': 'audio/ogg', '.m4a': 'audio/mp4'}

    def end_headers(self):
        self.send_header('Cross-Origin-Opener-Policy', 'same-origin')
        self.send_header('Cross-Origin-Embedder-Policy', 'require-corp')
        self.send_header('Cross-Origin-Resource-Policy', 'cross-origin')
        self.send_header('X-Sesli-Kitaplik', '1')
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def log_message(self, *a):
        pass


def bos_port(bas=8765):
    for p in range(bas, bas + 20):
        with socket.socket() as s:
            try:
                s.bind(('127.0.0.1', p))
                return p
            except OSError:
                continue
    sys.exit('Boş port bulunamadı')


if __name__ == '__main__':
    port = bos_port()
    sunucu = http.server.ThreadingHTTPServer(('127.0.0.1', port), partial(Isleyici, directory=KOK))
    adres = f'http://localhost:{port}/'
    print(f'\n  Sesli Kitaplık çalışıyor: {adres}\n  Bu pencereyi kapatmayın; kapatınca uygulama durur.\n')
    try:
        webbrowser.open(adres)
    except Exception:
        pass
    try:
        sunucu.serve_forever()
    except KeyboardInterrupt:
        pass
