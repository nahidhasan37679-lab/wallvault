import http.server
import json
import urllib.request
import urllib.error
import os
import mimetypes
import time
import hashlib

PORT = 8000
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

# Read RESEND_API_KEY from .env or environment variable
RESEND_API_KEY = os.environ.get("RESEND_API_KEY", "")
if not RESEND_API_KEY and os.path.exists(os.path.join(DIRECTORY, ".env")):
    try:
        with open(os.path.join(DIRECTORY, ".env"), "r") as f:
            for line in f:
                if line.startswith("RESEND_API_KEY="):
                    RESEND_API_KEY = line.split("=", 1)[1].strip()
    except:
        pass

AUTHORIZED_ADMIN_EMAIL = "nahidhasan37679@gmail.com"

# Store active OTP codes: { email: { "code": "...", "expires_at": timestamp } }
ACTIVE_OTPS = {}

# File path for storing hashed password securely
PASSWORD_HASH_FILE = os.path.join(DIRECTORY, ".admin_secret.hash")

def get_stored_hash():
    if os.path.exists(PASSWORD_HASH_FILE):
        try:
            with open(PASSWORD_HASH_FILE, "r") as f:
                return f.read().strip()
        except:
            return None
    return None

def set_stored_hash(hash_val):
    try:
        with open(PASSWORD_HASH_FILE, "w") as f:
            f.write(hash_val)
        return True
    except:
        return False

class WallVaultServer(http.server.BaseHTTPRequestHandler):
    def send_cors_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_cors_headers()
        self.end_headers()

    def do_GET(self):
        path = self.path.split('?')[0]
        if path == '/':
            path = '/index.html'
        
        file_path = os.path.join(DIRECTORY, path.lstrip('/'))
        if os.path.isfile(file_path):
            mime_type, _ = mimetypes.guess_type(file_path)
            self.send_response(200)
            self.send_header('Content-Type', mime_type or 'application/octet-stream')
            self.send_cors_headers()
            with open(file_path, 'rb') as f:
                content = f.read()
            self.send_header('Content-Length', str(len(content)))
            self.end_headers()
            self.wfile.write(content)
        else:
            self.send_error(404, "File not found")

    def do_POST(self):
        # 1. Send OTP Endpoint (Strict Admin Whitelist)
        if self.path == '/api/send-otp':
            length = int(self.headers.get('content-length', 0))
            post_data = self.rfile.read(length)
            try:
                data = json.loads(post_data.decode('utf-8'))
                to_email = data.get('email', '').strip().lower()
                code = str(data.get('code', '')).strip()
                password_hash = data.get('password_hash', '').strip()

                # Enforce strict Admin Whitelist
                if to_email != AUTHORIZED_ADMIN_EMAIL:
                    print(f"[BLOCKED] Unauthorized email attempt: {to_email}", flush=True)
                    res_body = json.dumps({
                        'success': False, 
                        'error': 'Access Denied: Invalid credentials or unauthorized account.'
                    }).encode('utf-8')
                    self.send_response(200)
                    self.send_header('Content-Type', 'application/json')
                    self.send_header('Content-Length', str(len(res_body)))
                    self.send_cors_headers()
                    self.end_headers()
                    self.wfile.write(res_body)
                    return

                # Validate / Store password hash
                stored_hash = get_stored_hash()
                if stored_hash:
                    # Verify password hash
                    if password_hash != stored_hash:
                        print(f"[REJECTED] Incorrect password for {to_email}", flush=True)
                        res_body = json.dumps({
                            'success': False, 
                            'error': 'Access Denied: Invalid credentials or unauthorized account.'
                        }).encode('utf-8')
                        self.send_response(200)
                        self.send_header('Content-Type', 'application/json')
                        self.send_header('Content-Length', str(len(res_body)))
                        self.send_cors_headers()
                        self.end_headers()
                        self.wfile.write(res_body)
                        return
                else:
                    # First-time setup: save password hash
                    if password_hash:
                        set_stored_hash(password_hash)
                        print(f"[SETUP] Initialized secure Admin password hash for {to_email}!", flush=True)

                if not to_email or len(code) != 6:
                    res_body = json.dumps({'success': False, 'error': 'Valid email and 6-digit code are required.'}).encode('utf-8')
                    self.send_response(400)
                    self.send_header('Content-Type', 'application/json')
                    self.send_header('Content-Length', str(len(res_body)))
                    self.send_cors_headers()
                    self.end_headers()
                    self.wfile.write(res_body)
                    return

                # Store OTP in server memory for 10 minutes
                ACTIVE_OTPS[to_email] = {
                    "code": code,
                    "expires_at": time.time() + 600
                }

                html_body = f"""
                <div style="font-family: 'Segoe UI', Arial, sans-serif; background-color: #0f111a; color: #ffffff; padding: 40px; border-radius: 16px; max-width: 500px; margin: 0 auto; border: 1px solid rgba(255,255,255,0.1);">
                    <div style="text-align: center; margin-bottom: 24px;">
                        <h1 style="color: #ff4d6d; margin: 0; font-size: 28px; font-weight: 800;">WallVault</h1>
                        <p style="color: #a0aec0; margin: 4px 0 0 0; font-size: 14px;">Admin Security Verification</p>
                    </div>
                    <div style="background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 24px; text-align: center; margin-bottom: 24px;">
                        <p style="margin: 0 0 12px 0; color: #cbd5e1; font-size: 15px;">Your 6-digit 2-Step Verification Code is:</p>
                        <div style="font-size: 38px; font-weight: 900; letter-spacing: 8px; color: #ff9a3c; font-family: monospace; background: rgba(255, 154, 60, 0.1); padding: 12px; border-radius: 8px; border: 1px dashed rgba(255, 154, 60, 0.4); display: inline-block;">
                            {code}
                        </div>
                        <p style="margin: 16px 0 0 0; color: #94a3b8; font-size: 12px;">This code is valid for 10 minutes. Do not share it with anyone.</p>
                    </div>
                    <div style="text-align: center; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 16px; color: #64748b; font-size: 12px;">
                        WallVault Security Engine • Authorized to {to_email}
                    </div>
                </div>
                """

                resend_payload = {
                    "from": "WallVault Security <onboarding@resend.dev>",
                    "to": [to_email],
                    "subject": f"Your WallVault Admin Code: {code}",
                    "html": html_body
                }

                req = urllib.request.Request(
                    "https://api.resend.com/emails",
                    data=json.dumps(resend_payload).encode('utf-8'),
                    headers={
                        "Authorization": f"Bearer {RESEND_API_KEY}",
                        "Content-Type": "application/json",
                        "User-Agent": "WallVault/1.0"
                    }
                )

                try:
                    with urllib.request.urlopen(req) as resp:
                        res_data = resp.read().decode('utf-8')
                        response_obj = {"success": True, "data": json.loads(res_data)}
                        print(f"[SUCCESS] 2FA Email sent to Admin {to_email}! Code: {code}", flush=True)
                except urllib.error.HTTPError as he:
                    err_msg = he.read().decode('utf-8')
                    print(f"[RESEND NOTICE] ({he.code}): {err_msg}", flush=True)
                    response_obj = {"success": False, "error": err_msg}

                resp_bytes = json.dumps(response_obj).encode('utf-8')
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.send_header('Content-Length', str(len(resp_bytes)))
                self.send_cors_headers()
                self.end_headers()
                self.wfile.write(resp_bytes)
                return

            except Exception as e:
                err_bytes = json.dumps({"success": False, "error": str(e)}).encode('utf-8')
                self.send_response(500)
                self.send_header('Content-Type', 'application/json')
                self.send_header('Content-Length', str(len(err_bytes)))
                self.send_cors_headers()
                self.end_headers()
                self.wfile.write(err_bytes)
                return

        # 2. Server-Side Verify OTP Endpoint
        elif self.path == '/api/verify-otp':
            length = int(self.headers.get('content-length', 0))
            post_data = self.rfile.read(length)
            try:
                data = json.loads(post_data.decode('utf-8'))
                email = data.get('email', '').strip().lower()
                entered_code = str(data.get('code', '')).strip()

                if email != AUTHORIZED_ADMIN_EMAIL:
                    res_obj = {"valid": False, "error": "Access Denied: Invalid credentials or unauthorized account."}
                else:
                    stored = ACTIVE_OTPS.get(email)
                    if not stored:
                        res_obj = {"valid": False, "error": "No verification code requested for this email."}
                    elif time.time() > stored.get("expires_at", 0):
                        del ACTIVE_OTPS[email]
                        res_obj = {"valid": False, "error": "Verification code has expired. Please request a new one."}
                    elif stored.get("code") == entered_code:
                        del ACTIVE_OTPS[email]
                        res_obj = {"valid": True, "message": "Code verified successfully!"}
                        print(f"[VERIFIED] Admin access granted to {email}!", flush=True)
                    else:
                        res_obj = {"valid": False, "error": "Incorrect security code. Please check your email and try again."}
                        print(f"[REJECTED] Invalid code attempt for {email}: entered '{entered_code}'", flush=True)

                resp_bytes = json.dumps(res_obj).encode('utf-8')
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.send_header('Content-Length', str(len(resp_bytes)))
                self.send_cors_headers()
                self.end_headers()
                self.wfile.write(resp_bytes)
                return

            except Exception as e:
                err_bytes = json.dumps({"valid": False, "error": str(e)}).encode('utf-8')
                self.send_response(500)
                self.send_header('Content-Type', 'application/json')
                self.send_header('Content-Length', str(len(err_bytes)))
                self.send_cors_headers()
                self.end_headers()
                self.wfile.write(err_bytes)
                return

        self.send_error(404, "Not Found")

if __name__ == '__main__':
    http.server.HTTPServer.allow_reuse_address = True
    server = http.server.HTTPServer(("", PORT), WallVaultServer)
    print(f"[INFO] WallVault Server locked to Admin {AUTHORIZED_ADMIN_EMAIL} at http://localhost:{PORT}", flush=True)
    server.serve_forever()
