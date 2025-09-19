import { Image } from 'expo-image';
import React from 'react';
import { ImageSourcePropType, StyleSheet } from 'react-native';

interface ImagePreviewProps {
    imageSource: ImageSourcePropType,
    imageStyle?: object;
}

export default function ImagePreview({imageSource, imageStyle}: ImagePreviewProps) {
  return (
      <Image source={imageSource} style={[styles.imageStyle, imageStyle]} contentFit='contain' />
  )
}

const styles = StyleSheet.create({
    imageStyle: {
        width: 200,
        height: 200,
    },
})