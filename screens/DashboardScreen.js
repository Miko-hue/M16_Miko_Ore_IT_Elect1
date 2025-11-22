// screens/DashboardScreen.js
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

const Dashboard = ({ navigation, route = {} }) => {
  const currentUser = route?.params?.currentUser || null;

  // If no user data, redirect to login
  if (!currentUser) {
    return (
      <View style={styles.container}>
        <Text style={{ color: "#FFD700", marginBottom: 20 }}>
          Session expired. Please login again.
        </Text>
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={() => navigation.replace("Login")}
        >
          <Text style={styles.logoutText}>Go to Login</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.welcome}>Welcome, {currentUser.username}!</Text>
      <View style={styles.optionsContainer}>
        <TouchableOpacity
          style={styles.optionButton}
          onPress={() => navigation.navigate("ProfileScreen", { currentUser })}
        >
          <Text style={styles.optionText}>👤 Profile</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.optionButton}
          onPress={() => navigation.navigate("ChatScreen", { currentUser })}
        >
          <Text style={styles.optionText}>💬 Messenger</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.optionButton}
          onPress={() => navigation.navigate("Komento", { currentUser })}
        >
          <Text style={styles.optionText}>💭 Comment</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={() => navigation.replace("Login")}
        >
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#000000",
  },
  welcome: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#FFD700",
  },
  logoutButton: {
    backgroundColor: "#FFD700",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
    marginTop: 12,
    width: "80%",
    alignItems: "center",
  },
  logoutText: { color: "#000000", fontWeight: "bold" },
  optionsContainer: {
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    width: "80%",
  },
  optionButton: {
    backgroundColor: "#FFD700",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 25,
    marginVertical: 8,
    width: "100%",
    alignItems: "center",
  },
  optionText: { color: "#000000", fontWeight: "bold", fontSize: 16 },
});

export default Dashboard;