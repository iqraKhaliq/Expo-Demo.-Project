import { Link, Stack } from 'expo-router'
import React from 'react'
import { View } from 'react-native'

export default function NotFoundScreen(){
    return (
        <>
            <Stack.Screen options={{title: 'Oppss!! Not found'}}  />
            <View style={{ backgroundColor: 'white', flex: 1 }}>
                <Link href={'/'} style={{color:'red'}}>
                    Page not found. Go back!!!
                </Link>
            </View>
        </>
    )
}
