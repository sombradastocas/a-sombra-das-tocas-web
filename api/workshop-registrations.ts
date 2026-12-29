import type { VercelRequest, VercelResponse } from '@vercel/node';
import crypto from 'node:crypto';

interface RegistrationBody {
    workshopSlug?: string;
    name?: string;
    email?: string;
    phone?: string;
    notes?: string;
    consent?: boolean;
}

function encryptJson(payload: unknown, base64Key: string) {
    const key = Buffer.from(base64Key, 'base64');
    if (key.length !== 32) {
        throw new Error('ENCRYPTION_KEY invalida: precisa de 32 bytes em base64');
    }

    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const plaintext = Buffer.from(JSON.stringify(payload), 'utf8');

    const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
    const tag = cipher.getAuthTag();

    return {
        v: 1,
        alg: 'AES-256-GCM',
        iv: iv.toString('base64'),
        tag: tag.toString('base64'),
        data: ciphertext.toString('base64'),
    };
}

function isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function splitName(fullName: string): { name: string; email?: string } {
    return { name: fullName };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const body = (req.body ?? {}) as RegistrationBody;
    const workshopSlug = String(body.workshopSlug ?? '').trim();
    const name = String(body.name ?? '').trim();
    const email = String(body.email ?? '').trim();
    const phone = String(body.phone ?? '').trim();
    const notes = String(body.notes ?? '').trim();
    const consent = Boolean(body.consent);

    if (!workshopSlug || name.length < 2 || !isValidEmail(email) || !consent) {
        return res.status(400).json({ error: 'Dados de inscrição inválidos' });
    }

    const encryptionKey = process.env.ENCRYPTION_KEY;
    const brevoApiKey = process.env.BREVO_API_KEY;
    const mailFrom = process.env.MAIL_FROM; // ex.: inscricoes@sombradastocas.pt
    const mailFromName = process.env.MAIL_FROM_NAME ?? 'A Sombra das Tocas';
    const mailTo = process.env.MAIL_TO;     // ex.: organizacao@sombradastocas.pt

    if (!encryptionKey || !brevoApiKey || !mailFrom || !mailTo) {
        return res.status(500).json({ error: 'Configuração de servidor incompleta' });
    }

    const record = {
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        workshopSlug,
        name,
        email,
        phone,
        notes,
        consent,
    };

    try {
        const encrypted = encryptJson(record, encryptionKey);
        const attachmentBase64 = Buffer.from(
            JSON.stringify(encrypted, null, 2),
            'utf8'
        ).toString('base64');

        const brevoRes = await fetch('https://api.brevo.com/v3/smtp/email', {
            method: 'POST',
            headers: {
                'api-key': brevoApiKey,
                'Content-Type': 'application/json',
                Accept: 'application/json',
            },
            body: JSON.stringify({
                sender: {
                    name: mailFromName,
                    email: mailFrom,
                },
                to: [
                    {
                        email: mailTo,
                    },
                ],
                replyTo: {
                    email,
                    ...splitName(name),
                },
                subject: `Nova inscrição: ${workshopSlug} (${record.id.slice(0, 8)})`,
                textContent: [
                    `Workshop: ${workshopSlug}`,
                    `ID: ${record.id}`,
                    `Data: ${record.createdAt}`,
                    `Anexo encriptado: inscricao-${record.id}.enc.json`,
                ].join('\n'),
                attachment: [
                    {
                        name: `inscricao-${record.id}.enc.json`,
                        content: attachmentBase64,
                    },
                ],
            }),
        });

        if (!brevoRes.ok) {
            const errText = await brevoRes.text();
            console.error('Falha Brevo:', brevoRes.status, errText);
            return res.status(502).json({ error: 'Falha ao enviar e-mail de inscrição' });
        }

        return res.status(201).json({ ok: true, id: record.id });
    } catch (err) {
        console.error('Erro ao processar inscrição:', err);
        return res.status(500).json({ error: 'Erro interno ao registar inscrição' });
    }
}
