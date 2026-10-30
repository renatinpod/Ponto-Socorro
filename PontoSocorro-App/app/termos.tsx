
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

export default function Termos() {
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
                    Termos de Uso
                </Text>

                <Text style={styles.subtitulo}>
                    Ponto Socorro
                </Text>

                <Text style={styles.versao}>
                    Versão 00.00.01 • Vigência: 30/09/2026
                </Text>

                <View style={styles.card}>
                    <Text style={styles.secao}>
                        Sobre o Ponto Socorro
                    </Text>

                    <Text style={styles.texto}>
                        O Ponto Socorro é um projeto acadêmico
                        que orienta usuários do SUS na busca por
                        unidades de saúde, considerando suas
                        respostas a um questionário de sintomas
                        e sua localização.
                    </Text>

                    <Text style={styles.secao}>
                        Orientações de saúde
                    </Text>

                    <Text style={styles.texto}>
                        As informações apresentadas pelo
                        aplicativo têm caráter informativo
                        e não substituem avaliação médica
                        ou atendimento de urgência e emergência.
                    </Text>

                    <Text style={styles.secao}>
                        Cadastro e utilização
                    </Text>

                    <Text style={styles.texto}>
                        O usuário deve fornecer informações
                        verdadeiras e atualizadas, manter sua
                        senha em sigilo e utilizar os serviços
                        de maneira responsável.
                    </Text>

                    <Text style={styles.secao}>
                        Dados pessoais
                    </Text>

                    <Text style={styles.texto}>
                        O tratamento de dados pessoais é
                        abordado na Política de Privacidade
                        do Ponto Socorro, conforme a
                        legislação brasileira aplicável.
                    </Text>

                    <Text style={styles.secao}>
                        Serviços de terceiros
                    </Text>

                    <Text style={styles.texto}>
                        O aplicativo pode utilizar serviços
                        externos, como ferramentas de mapas,
                        que possuem seus próprios termos
                        e políticas de privacidade.
                    </Text>

                    <Text style={styles.secao}>
                        Contato
                    </Text>

                    <Text style={styles.texto}>
                        Para dúvidas, sugestões ou relatos
                        de problemas:
                    </Text>

                    <Text style={styles.email}>
                        pontosocorro2026@gmail.com
                    </Text>
                </View>

                <Text style={styles.aviso}>
                    Este é um resumo informativo. Consulte
                    o documento completo antes de aceitar
                    os Termos de Uso.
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

    secao: {
        fontSize: 16,
        fontWeight: '700',
        color: '#17365D',
        marginTop: 16,
        marginBottom: 8,
    },

    texto: {
        fontSize: 14,
        color: '#333333',
        lineHeight: 23,
        textAlign: 'left',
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
