const express = require('express')
const { register, login, esqueciSenha, redefinirSenha } = require('../controllers/authController')

const router = express.Router()

router.post('/register', register)
router.post('/login', login)
router.post('/esqueci-senha', esqueciSenha)
router.post('/redefinir-senha', redefinirSenha)

module.exports = router