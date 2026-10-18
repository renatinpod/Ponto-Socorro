require('dotenv').config()
const bcrypt = require('bcrypt')
const pool = require('../src/config/db')

async function main() {
    const senha = process.env.MUNICIPIO_SENHA_INICIAL
    if (!senha || senha.length < 8) {
        console.error('Defina MUNICIPIO_SENHA_INICIAL no .env (mínimo 8 caracteres).')
        process.exit(1)
    }

    const hash = await bcrypt.hash(senha, 10)

    await pool.query(
        `INSERT INTO Municipio (Codigo_IBGE, Nome, UF, CEP_Principal, Senha)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE Nome = VALUES(Nome), UF = VALUES(UF),
             CEP_Principal = VALUES(CEP_Principal), Senha = VALUES(Senha)`,
        ['3138401', 'Leopoldina', 'MG', '36700000', hash]
    )

    const [resultado] = await pool.query(
        `UPDATE Estabelecimento_de_saude es
         JOIN Endereco e ON e.idEndereco = es.idEndereco
         JOIN Municipio m ON m.Nome = e.Municipio
         SET es.idMunicipio = m.idMunicipio
         WHERE es.idMunicipio IS NULL`
    )

    console.log(`Município pronto. Unidades vinculadas agora: ${resultado.affectedRows}`)
    await pool.end()
}

main().catch((erro) => {
    console.error(erro)
    process.exit(1)
})