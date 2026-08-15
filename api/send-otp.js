export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ success: false, error: 'Method not allowed' });
    }

    const resendApiKey = process.env.RESEND_API_KEY;
    const adminEmail = "nahidhasan37679@gmail.com";

    try {
        const { email, code } = req.body;
        const toEmail = (email || '').trim().toLowerCase();

        if (toEmail !== adminEmail) {
            return res.status(200).json({
                success: false,
                error: 'Access Denied: Invalid credentials or unauthorized account.'
            });
        }

        if (!code || String(code).length !== 6) {
            return res.status(400).json({
                success: false,
                error: 'Valid 6-digit code is required.'
            });
        }

        const htmlBody = `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; background-color: #0f111a; color: #ffffff; padding: 40px; border-radius: 16px; max-width: 500px; margin: 0 auto; border: 1px solid rgba(255,255,255,0.1);">
            <div style="text-align: center; margin-bottom: 24px;">
                <h1 style="color: #ff4d6d; margin: 0; font-size: 28px; font-weight: 800;">PixelAura</h1>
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
                PixelAura Serverless Security Engine
            </div>
        </div>
        `;

        const resendRes = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${resendApiKey}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                from: "PixelAura Security <onboarding@resend.dev>",
                to: [toEmail],
                subject: `Your PixelAura Admin Code: ${code}`,
                html: htmlBody
            })
        });

        const resData = await resendRes.json();
        return res.status(200).json({ success: resendRes.ok, data: resData });
    } catch (err) {
        return res.status(500).json({ success: false, error: err.message });
    }
}
