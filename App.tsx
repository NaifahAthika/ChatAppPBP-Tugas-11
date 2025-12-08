import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { auth } from "./firebaseConfig";
import ChatRoom from "./ChatRoom";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
} from "firebase/auth";

export default function App() {
  const BUTTON_COLOR = "#e14389";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsub();
  }, []);

  const handleRegister = async () => {
    setError(null);
    // basic client-side validation
    const hasUsername = !!email.trim();
    const hasPassword = !!password;
    if (!hasUsername && !hasPassword) {
      setError("Masukkan Username dan Password terlebih dahulu.");
      return;
    }
    if (!hasUsername) {
      setError("Masukkan Username terlebih dahulu.");
      return;
    }
    if (!hasPassword) {
      setError("Masukkan Password terlebih dahulu.");
      return;
    }
    const isSixDigits = /^\d{6}$/.test(password);
    if (!isSixDigits) {
      setError("Password harus 6 digit angka.");
      return;
    }

    setLoading(true);
    try {
      await createUserWithEmailAndPassword(auth, email.trim(), password);
      console.log("Registered and signed in");
    } catch (err: any) {
      console.log("Register error", err);
      // Map common Firebase auth errors to friendly messages
      const code = err.code || "";
      if (code === "auth/email-already-in-use") setError("Email sudah terdaftar.");
      else if (code === "auth/invalid-email") setError("Email tidak valid.");
      else if (code === "auth/weak-password") setError("Password terlalu lemah (minimal 6 karakter).");
      else setError(err.message || "Register gagal");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    setError(null);
    const hasUsername = !!email.trim();
    const hasPassword = !!password;
    if (!hasUsername && !hasPassword) {
      setError("Masukkan Username dan Password terlebih dahulu.");
      return;
    }
    if (!hasUsername) {
      setError("Masukkan Username terlebih dahulu.");
      return;
    }
    if (!hasPassword) {
      setError("Masukkan Password terlebih dahulu.");
      return;
    }
    const isSixDigits = /^\d{6}$/.test(password);
    if (!isSixDigits) {
      setError("Password harus 6 digit angka.");
      return;
    }

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      console.log("Login success");
    } catch (err: any) {
      console.log("Login error", err);
      const code = err.code || "";
      if (code === "auth/user-not-found") setError("Pengguna tidak ditemukan. Silakan register terlebih dahulu.");
      else if (code === "auth/wrong-password") setError("Password salah.");
      else if (code === "auth/invalid-email") setError("Email tidak valid.");
      else setError(err.message || "Login gagal");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      console.log("Signed out");
    } catch (err) {
      console.log("Sign out error", err);
    }
  };

  if (user) {
    return <ChatRoom user={user} onLogout={handleLogout} buttonColor={BUTTON_COLOR} />;
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1 }}
    >
      <SafeAreaView style={styles.container}>
        <Text style={styles.title}>ChatApp</Text>

        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Username"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />

          <TextInput
            style={styles.input}
            placeholder="Password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          {loading ? (
            <ActivityIndicator style={{ marginTop: 12 }} />
          ) : (
            <View style={{ width: "100%" }}>
              <Button title="Login" onPress={handleLogin} color={BUTTON_COLOR} />
              <View style={{ height: 10 }} />
              <TouchableOpacity style={styles.outlineButton} onPress={handleRegister}>
                <Text style={styles.outlineText}>REGISTER</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    padding: 16,
  },
  title: {
    fontSize: 22,
    marginTop: 20,
    fontWeight: "700",
  },
  info: {
    marginTop: 12,
    fontSize: 16,
  },
  form: {
    width: "100%",
    marginTop: 30,
    alignItems: "center",
  },
  input: {
    width: "100%",
    padding: 12,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    marginBottom: 12,
  },
  error: {
    color: "#b00020",
    marginBottom: 8,
  },
  outlineButton: {
    marginTop: 6,
    padding: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#e14389",
    alignItems: "center",
    backgroundColor: "#e14389",
  },
  outlineText: {
    color: "#fff",
    fontWeight: "600",
  },
});
