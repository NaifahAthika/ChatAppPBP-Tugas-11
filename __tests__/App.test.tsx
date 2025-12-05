import React, { useEffect } from "react";
import { SafeAreaView, Text } from "react-native";
import { db } from "../firebaseConfig";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";

export default function App() {
  useEffect(() => {
    const testWrite = async () => {
      try {
        await addDoc(collection(db, "test_connections"), {
          message: "Hello from React Native CLI!",
          createdAt: serverTimestamp(),
        });
        console.log("✔ Firestore write success");
      } catch (error) {
        console.log("❌ Firestore write error:", error);
      }
    };

    testWrite();
  }, []);

  return (
    <SafeAreaView>
      <Text style={{ marginTop: 60, textAlign: "center", fontSize: 18 }}>
        Testing Firestore connection...
      </Text>
    </SafeAreaView>
  );
}
