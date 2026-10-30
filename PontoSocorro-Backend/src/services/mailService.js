const nodemailer = require('nodemailer')

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
})

function escapar(texto) {
    return String(texto).replace(/[&<>"']/g, (c) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]))
}

async function enviarEmailRedefinicao(destino, nome, link) {
    const primeiroNome = escapar(String(nome).split(' ')[0])

    await transporter.sendMail({
        from: process.env.MAIL_FROM || process.env.SMTP_USER,
        to: destino,
        subject: 'Ponto Socorro - Redefinição de senha',
        text:
            `Olá, ${String(nome).split(' ')[0]}!\n\n` +
            `Recebemos um pedido para redefinir a sua senha. ` +
            `Acesse o link abaixo (válido por 1 hora):\n\n${link}\n\n` +
            `Se você não fez esse pedido, ignore este e-mail.`,
        html:
            `<p>Olá, ${primeiroNome}!</p>` +
            `<p>Recebemos um pedido para redefinir a sua senha. O link abaixo vale por 1 hora:</p>` +
            `<p><a href="${link}">Redefinir minha senha</a></p>` +
            `<p>Se você não fez esse pedido, ignore este e-mail.</p>`
    })
}

module.exports = { enviarEmailRedefinicao }