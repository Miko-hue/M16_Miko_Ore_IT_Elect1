import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

export default function WelcomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Welcome to My Webpage</Text>

      <TouchableOpacity
        style={styles.continueButton}
        onPress={() => navigation.navigate("Login")}
      >
        <Text style={styles.continueText}>Continue</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#000000", padding: 20 },
  text: { color: "#FFD700", fontSize: 28, fontWeight: "700", marginBottom: 24, textAlign: "center" },
  continueButton: { backgroundColor: "#FFD700", paddingVertical: 12, paddingHorizontal: 28, borderRadius: 24 },
  continueText: { color: "#000", fontWeight: "700" },
});
