import { TextInput, StyleSheet, TextInputProps } from "react-native"

export function Input({ ...rest}: TextInputProps) {
    return <TextInput style={styles.input} {...rest} />
}

const styles = StyleSheet.create({
    input: {
        width: "100%",
        height: 48, 
        borderColor: "#FFFFFF",
        borderRadius: 8,
        fontSize: 16,
        paddingLeft: 12,
    },
})