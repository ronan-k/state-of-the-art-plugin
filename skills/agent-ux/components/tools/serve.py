import http.server, sys, functools
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()
    def log_message(self, *a): pass
class S(http.server.ThreadingHTTPServer):
    # A gallery page opens a hundred preview frames at once. The default listen backlog (5) made the
    # kernel reset the connections that did not fit: ERR_CONNECTION_RESET on a module import.
    request_queue_size = 256
    daemon_threads = True
S(('127.0.0.1', int(sys.argv[1])), functools.partial(H, directory=sys.argv[2])).serve_forever()
