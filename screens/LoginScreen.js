// screens/LoginScreen.js
import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, KeyboardAvoidingView, Platform, ScrollView, Modal, Image } from "react-native";
import { useSQLiteContext } from "expo-sqlite";

export default function LoginScreen({ navigation }) {
  const [form, setForm] = useState({ username: "", password: "" });
  const [aboutVisible, setAboutVisible] = useState(false);
  const db = useSQLiteContext();

  const handleLogin = async () => {
    if (!form.username || !form.password) {
      Alert.alert("Error", "All fields are required");
      return;
    }

    try {
      const user = await db.getFirstAsync(
        "SELECT id, username FROM users WHERE username = ? AND password = ?",
        [form.username.trim(), form.password]
      );
      if (user) {
        navigation.replace("Dashboard", { currentUser: user });
      } else {
        Alert.alert("Error", "Invalid username or password");
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Something went wrong");
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 100}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.welcome}>Welcome to My Webpage</Text>
        <Text style={styles.title}>Login</Text>

        <TextInput
          style={styles.input}
          placeholder="Username"
          autoCapitalize="none"
          value={form.username}
          onChangeText={(t) => setForm({ ...form, username: t })}
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          secureTextEntry
          value={form.password}
          onChangeText={(t) => setForm({ ...form, password: t })}
        />

        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>Login</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate("Signup")}>
          <Text style={styles.link}>Don't have an account? Sign Up</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.aboutButton} onPress={() => setAboutVisible(true)}>
          <Text style={styles.aboutButtonText}>About Me</Text>
        </TouchableOpacity>

        <Modal visible={aboutVisible} animationType="slide" transparent={true}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>

              <Text style={styles.modalTitle}>About Me</Text>
              <Image
                source={require("../assets/Miko.jpg")}
                style={styles.modalImage}
              />

              <Text style={styles.modalLabel}>Author/Submitted by:</Text>
              <Text style={styles.modalValue}>Miko R. Ore</Text>

              <Text style={styles.modalLabel}>Submitted To:</Text>
              <Text style={styles.modalValue}>Jay Ian Camelotes</Text>

              <Text style={styles.modalLabel}>Short Bio:</Text>
              <Text style={styles.modalValue}>BORN to EXPRESS not to IMPRESS</Text>

              <Text style={styles.modalLabel}>Address:</Text>
              <Text style={styles.modalValue}>Purok-1 Poblacion Trinidad Bohol</Text>

              <TouchableOpacity onPress={() => setAboutVisible(false)} style={styles.modalClose}>
                <Text style={styles.modalCloseText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: "center", alignItems: "center", padding: 20, backgroundColor: "#000000" },
  title: { fontSize: 32, fontWeight: "bold", marginBottom: 30, color: "#FFD700" },
  input: { width: "100%", borderWidth: 1, borderColor: "#333333", borderRadius: 25, paddingHorizontal: 20, paddingVertical: 12, fontSize: 16, marginBottom: 15, backgroundColor: "#000000", color: "#FFD700" },
  button: { backgroundColor: "#FFD700", width: "100%", paddingVertical: 14, borderRadius: 25, alignItems: "center", marginTop: 10 },
  buttonText: { color: "#000000", fontWeight: "bold", fontSize: 16 },
  link: { color: "#FFD700", marginTop: 20, fontSize: 14 },
  welcome: { fontSize: 18, color: "#FFD700", marginBottom: 8, fontWeight: "600" },
  aboutButton: { backgroundColor: "#FFD700", width: "60%", paddingVertical: 12, borderRadius: 20, alignItems: "center", marginTop: 18 },
  aboutButtonText: { color: "#000", fontWeight: "700" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", alignItems: "center", padding: 20 },
  modalContent: { width: "100%", maxWidth: 420, backgroundColor: "#fff", borderRadius: 12, padding: 20 },
  modalTitle: { fontSize: 20, fontWeight: "700", marginBottom: 12, color: "#000" },
  modalLabel: { marginTop: 8, fontWeight: "700", color: "#333" },
  modalValue: { marginBottom: 6, color: "#333" },
  modalClose: { marginTop: 12, backgroundColor: "#000", paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8, alignSelf: "center" },
  modalCloseText: { color: "#FFD700", fontWeight: "600" },
  modalImage: { width: 120, height: 120, borderRadius: 60, alignSelf: "center", marginBottom: 8 },
});
