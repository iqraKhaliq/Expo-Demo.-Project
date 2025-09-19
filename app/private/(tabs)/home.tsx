import Button from "@/components/Button";
import ImagePreview from "@/components/ImagePreview";
import { useState } from "react";
import { Text, View } from "react-native";
import * as ImagePicker from 'expo-image-picker';
import PlayAudio from "@/components/PlayAudio";
import AudioPlayer from "@/components/PlayAudio";


export default function Home() {
  const [image, setImage] = useState(null);

  const onPressImage = async() => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 1,
    })

    console.log('res->>>', JSON.stringify(res, null, 2));
    setImage(res?.assets?.[0]?.uri ?? '');
    
  }

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Text>Home.</Text>
      <Text>Play waveform audio from your phone</Text>
      <AudioPlayer fileSource="https://www.learningcontainer.com/wp-content/uploads/2020/02/Kalimba.mp3" />
      <Text>Pick an image from your phone</Text>
      {image && <ImagePreview imageSource={image} />}
      <Button text={'Pick image'} onPress={() => onPressImage()} />
    </View>
  );
}
