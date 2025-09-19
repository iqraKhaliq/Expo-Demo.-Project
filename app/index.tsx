import Button from "@/components/Button";
import { Link } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";

export default function Index() {
  const [loading, setLoading] = useState(false);

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Text>Let's go.</Text>
      <Button text="Login" onPress={() => {
        setLoading(true)
        setTimeout(() => {
          console.log('Login pressed ...')
          setLoading(false)
        }, 2000);
        
      }} loading={loading} />
      <Link href={'/login'}>
        <Text>Login</Text>
      </Link>
      <Link href={'/signup'}>
        <Text>Sign Up</Text>
      </Link>
    </View>
  );
}
