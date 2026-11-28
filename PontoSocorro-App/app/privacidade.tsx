import { AppHeader } from '@/components/AppHeader'
import { router } from 'expo-router'
import {
    Alert,
    Linking,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native'

const URL_DOCUMENTO =
    'https://drive.google.com/file/d/1VDyeELQEaGv7EVdoHSHhIOjQ09yzWBB6/view?usp=sharing'

const secoes = [
    {
        titulo: 'Sobre a Política de Privacidade',
        texto:
            'O Ponto Socorro é um projeto acadêmico que orienta usuários na busca por unidades de saúde, considerando respostas a um questionário e informações de localização. Suas orientações não substituem avaliação médica nem atendimento de emergência.',
    },
    {
        titulo: '1. Quais dados coletamos?',
        texto:
            'O sistema coleta informações fornecidas no cadastro, como nome completo, CPF, Cartão Nacional de Saúde (CNS), endereço residencial e senha de acesso. Também utiliza respostas ao questionário sobre sintomas e sinais de risco. Mediante permissão do dispositivo, pode acessar a localização geográfica do usuário.',
    },
    {
        titulo: '2. Para que utilizamos os dados?',
        texto:
            'Os dados cadastrais são utilizados para identificação e acesso à conta. O endereço e a localização permitem encontrar unidades de saúde próximas e calcular rotas. As respostas ao questionário auxiliam na orientação sobre o tipo de unidade de saúde a procurar.',
    },
    {
        titulo: '3. Consentimento e localização',
        texto:
            'A Política descreve o consentimento do usuário para o tratamento de dados pessoais e a possibilidade de revogá-lo. O acesso à localização depende da permissão concedida no dispositivo. Caso ela seja desativada, algumas funcionalidades de localização e rotas poderão ficar indisponíveis.',
    },
    {
        titulo: '4. Direitos do usuário',
        texto:
            'Conforme a Lei Geral de Proteção de Dados (LGPD), o usuário pode solicitar confirmação do tratamento, acesso, correção, anonimização, bloqueio ou eliminação de dados nas hipóteses legais, além de informações sobre o tratamento e revogação do consentimento quando aplicável.',
    },
    {
        titulo: '5. Armazenamento dos dados',
        texto:
            'Segundo a Política, os dados são mantidos pelo período necessário às finalidades do serviço, respeitadas as hipóteses legais de conservação. O documento informa que os dados de cadastro e endereço são armazenados no banco de dados do Ponto Socorro, hospedado no servidor Lince do CEFET-MG.',
    },
    {
        titulo: '6. Segurança das informações',
        texto:
            'O documento descreve medidas de controle de acesso e proteção das informações pessoais. Também informa que as senhas são protegidas por hash bcrypt antes do armazenamento. Nenhum sistema conectado à internet está completamente livre de riscos.',
    },
    {
        titulo: '7. Compartilhamento com terceiros',
        texto:
            'Algumas funcionalidades utilizam serviços externos. O Geoapify pode receber endereços para obter coordenadas e coordenadas de origem e destino para calcular trajetos. Ao abrir rotas no Google Maps, as informações incluídas no link são encaminhadas a esse serviço. Esses fornecedores possuem políticas próprias.',
    },
    {
        titulo: '8. Cookies e navegação',
        texto:
            'A Política informa o uso de cookies para o funcionamento e a experiência de navegação no site, incluindo categorias essenciais e analíticas. O gerenciamento de cookies pode ser realizado nas configurações do navegador.',
    },
    {
        titulo: '9. Alterações da Política',
        texto:
            'A Política poderá ser atualizada em razão de mudanças no sistema ou na legislação. O documento prevê a disponibilização das versões atualizadas para consulta, com indicação da data de atualização.',
    },
    {
        titulo: '10. Responsabilidade',
        texto:
            'O Ponto Socorro declara compromisso com a proteção dos dados pessoais. O usuário deve manter suas credenciais em sigilo, fornecer informações corretas e confirmar com as unidades os serviços e horários de atendimento.',
    },
]

export default function Privacidade() {
    async function abrirDocumento() {
        try {
            await Linking.openURL(URL_DOCUMENTO)
        } catch {
            Alert.alert(
                'Não foi possível abrir',
                'Verifique sua conexão e tente novamente.'
            )
        }
    }

    return (
        <View style={styles.tela}>
            <AppHeader voltar />

            <ScrollView
                contentContainerStyle={styles.conteudo}
                showsVerticalScrollIndicator={false}
            >
                <Text style={styles.titulo}>
                    Política de Privacidade
                </Text>

                <Text style={styles.subtitulo}>
                    Ponto Socorro
                </Text>

                <Text style={styles.versao}>
                    Versão 00.00.01 • Vigência: 30/09/2026
                </Text>

                <View style={styles.card}>
                    {secoes.map((secao) => (
                        <View
                            key={secao.titulo}
                            style={styles.bloco}
                        >
                            <Text style={styles.secaoTitulo}>
                                {secao.titulo}
                            </Text>

                            <Text style={styles.texto}>
                                {secao.texto}
                            </Text>
                        </View>
                    ))}

                    <View style={styles.bloco}>
                        <Text style={styles.secaoTitulo}>
                            11. Contato e proteção de dados
                        </Text>

                        <Text style={styles.texto}>
                            Para solicitações relacionadas aos
                            seus dados pessoais:
                        </Text>

                        <Text style={styles.email}>
                            pontosocorro2026@gmail.com
                        </Text>

                        <Text style={styles.texto}>
                            {'\n'}Encarregada de Proteção de Dados
                            indicada no documento:
                            {'\n'}Yasmin Aparecida de Paiva Valentim
                        </Text>

                        <Text style={styles.email}>
                            yasminvalentim0102@gmail.com
                        </Text>
                    </View>
                </View>

                <Text style={styles.aviso}>
                    Este é um resumo informativo da Política
                    de Privacidade. Consulte o documento
                    integral antes de aceitar.
                </Text>

                <TouchableOpacity
                    style={styles.botao}
                    onPress={abrirDocumento}
                    accessibilityRole="button"
                >
                    <Text style={styles.botaoTexto}>
                        Ler documento completo
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.botaoVoltar}
                    onPress={() => router.back()}
                    accessibilityRole="button"
                >
                    <Text style={styles.textoVoltar}>
                        Voltar ao cadastro
                    </Text>
                </TouchableOpacity>
            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    tela: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },

    conteudo: {
        flexGrow: 1,
        width: '100%',
        maxWidth: 480,
        alignSelf: 'center',
        paddingHorizontal: 20,
        paddingTop: 24,
        paddingBottom: 40,
    },

    titulo: {
        fontSize: 24,
        fontWeight: '700',
        color: '#17365D',
        textAlign: 'center',
    },

    subtitulo: {
        fontSize: 17,
        fontWeight: '600',
        color: '#2E73A0',
        textAlign: 'center',
        marginTop: 6,
    },

    versao: {
        fontSize: 12,
        color: '#777777',
        textAlign: 'center',
        marginTop: 8,
        marginBottom: 24,
    },

    card: {
        backgroundColor: '#F7FAFC',
        borderWidth: 1,
        borderColor: '#DCE5ED',
        borderRadius: 18,
        padding: 20,
    },

    bloco: {
        marginBottom: 18,
    },

    secaoTitulo: {
        fontSize: 16,
        fontWeight: '700',
        color: '#17365D',
        marginBottom: 8,
    },

    texto: {
        fontSize: 14,
        color: '#333333',
        lineHeight: 23,
    },

    email: {
        fontSize: 14,
        fontWeight: '600',
        color: '#2E73A0',
        marginTop: 8,
    },

    aviso: {
        fontSize: 13,
        color: '#555555',
        textAlign: 'center',
        lineHeight: 20,
        marginTop: 20,
    },

    botao: {
        backgroundColor: '#2E73A0',
        borderRadius: 25,
        paddingVertical: 16,
        alignItems: 'center',
        marginTop: 20,
    },

    botaoTexto: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
    },

    botaoVoltar: {
        paddingVertical: 16,
        alignItems: 'center',
        marginTop: 8,
    },

    textoVoltar: {
        color: '#2E73A0',
        fontSize: 15,
        fontWeight: '600',
    },
})
