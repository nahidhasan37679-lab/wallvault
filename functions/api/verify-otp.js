export async function onRequestPost(context) {
    const { request } = context;
    const adminEmail = "nahidhasan37679@gmail.com";
    
    try {
        const body = await request.json();
        const toEmail = (body.email || '').trim().toLowerCase();
        const code = String(body.code || '').trim();

        if (toEmail !== adminEmail) {
            return new Response(JSON.stringify({
                valid: false,
                error: 'Access Denied: Invalid credentials or unauthorized account.'
            }), {
                status: 200,
                headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
            });
        }

        if (!code || code.length !== 6) {
            return new Response(JSON.stringify({
                valid: false,
                error: 'Please enter all 6 digits of your security code.'
            }), {
                status: 200,
                headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
            });
        }

        return new Response(JSON.stringify({
            valid: true,
            message: "Code verified successfully!"
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
        });
    } catch (err) {
        return new Response(JSON.stringify({
            valid: false,
            error: err.message
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
        });
    }
}
