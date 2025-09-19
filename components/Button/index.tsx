import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextStyle, View } from 'react-native';

interface Props {
    text: string;
    loading?: boolean;
    textStyle?: TextStyle;
    onPress: () => void;
}

export default function Button({ text, textStyle, onPress, loading = false }: Props) {
    return (
        <View style={styles.container}>
            <Pressable onPress={onPress} disabled={loading}>
                {loading ? <ActivityIndicator size={'small'} color={'#ffffff'} /> : <Text style={[styles.textStyle, textStyle]}>{text}</Text>}
            </Pressable>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        width: '90%',
        backgroundColor: '#13488A',
        borderRadius: 9,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
    },
    textStyle: {
        fontSize: 16,
        color: '#ffffff',
        fontWeight: 'bold'
    }
})