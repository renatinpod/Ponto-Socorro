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
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]))
}

async function enviarLinkRedefinicao({ destino, saudacao, link }) {
    await transporter.sendMail({
        from: process.env.MAIL_FROM || process.env.SMTP_USER,
        to: destino,
        subject: 'Ponto Socorro - Redefinição de senha',
        text:
            `${saudacao}\n\n` +
            `Recebemos um pedido para redefinir a senha. ` +
            `Acesse o link abaixo (válido por 1 hora):\n\n${link}\n\n` +
            `Se você não fez esse pedido, ignore este e-mail.`,
        html:
            `<p>${escapar(saudacao)}</p>` +
            `<p>Recebemos um pedido para redefinir a senha. O link abaixo vale por 1 hora:</p>` +
            `<p><a href="${link}">Redefinir a senha</a></p>` +
            `<p>Se você não fez esse pedido, ignore este e-mail.</p>`
    })
}

async function enviarEmailRedefinicao(destino, nome, link) {
    const primeiroNome = String(nome).split(' ')[0]
    await enviarLinkRedefinicao({ destino, saudacao: `Olá, ${primeiroNome}!`, link })
}

async function enviarEmailRedefinicaoMunicipio(destino, nomeMunicipio, link) {
    await enviarLinkRedefinicao({
        destino,
        saudacao: `Olá! Pedido de redefinição de senha do acesso do município de ${nomeMunicipio}.`,
        link
    })
}

module.exports = { enviarEmailRedefinicao, enviarEmailRedefinicaoMunicipio }