export async function onRequestPost(context) {
    const { request, env } = context;
    const resendApiKey = env.RESEND_API_KEY;
    const adminEmail = "nahidhasan37679@gmail.com";
    
    try {
        const body = await request.json();
        const toEmail = (body.email || '').trim().toLowerCase();
        const code = String(body.code || '').trim();
        const passwordHash = String(body.password_hash || '').trim();

        // Strict Admin Whitelist
        if (toEmail !== adminEmail) {
            return new Response(JSON.stringify({
                success: false,
                error: 'Access Denied: Invalid credentials or unauthorized account.'
            }), {
                status: 200,
                headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
            });
        }

        if (!code || code.length !== 6) {
            return new Response(JSON.stringify({
                success: false,
                error: 'Valid 6-digit code is required.'
            }), {
                status: 400,
                headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
            });
        }

        // HTML Email Template
        const htmlBody = `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; background-color: #0f111a; color: #ffffff; padding: 40px; border-radius: 16px; max-width: 500px; margin: 0 auto; border: 1px solid rgba(255,255,255,0.1);">
            <div style="text-align: center; margin-bottom: 24px;">
                <h1 style="color: #ff4d6d; margin: 0; font-size: 28px; font-weight: 800;">WallVault</h1>
                <p style="color: #a0aec0; margin: 4px 0 0 0; font-size: 14px;">Admin Security Verification</p>
            </div>
            <div style="background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 24px; text-align: center; margin-bottom: 24px;">
                <p style="margin: 0 0 12px 0; color: #cbd5e1; font-size: 15px;">Your 6-digit 2-Step Verification Code is:</p>
                <div style="font-size: 38px; font-weight: 900; letter-spacing: 8px; color: #ff9a3c; font-family: monospace; background: rgba(255, 154, 60, 0.1); padding: 12px; border-radius: 8px; border: 1px dashed rgba(255, 154, 60, 0.4); display: inline-block;">
                    ${code}
                </div>
                <p style="margin: 16px 0 0 0; color: #94a3b8; font-size: 12px;">This code is valid for 10 minutes. Do not share it with anyone.</p>
            </div>
            <div style="text-align: center; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 16px; color: #64748b; font-size: 12px;">
                WallVault Edge Security Engine • Cloudflare Pages
            </div>
        </div>
        `;

        const resendPayload = {
            from: "WallVault Security <onboarding@resend.dev>",
            to: [toEmail],
            subject: `Your WallVault Admin Code: ${code}`,
            html: htmlBody
        };

        const resendRes = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${resendApiKey}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(resendPayload)
        });

        const resData = await resendRes.json();
        return new Response(JSON.stringify({ success: resendRes.ok, data: resData }), {
            status: 200,
            headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
        });
    } catch (err) {
        return new Response(JSON.stringify({ success: false, error: err.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
        });
    }
}
