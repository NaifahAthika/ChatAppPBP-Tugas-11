import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from "react-native";
import {
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  DocumentData,
} from "firebase/firestore";
import { db } from "./firebaseConfig";
import AsyncStorage from "@react-native-async-storage/async-storage";

type Props = {
  user: any;
  onLogout: () => void;
  buttonColor?: string;
};

const PENDING_KEY = "CHAT_PENDING_MESSAGES";
const HISTORY_KEY = "CHAT_HISTORY_CACHE";
const HISTORY_LIMIT = 200; // limit cached messages to avoid unbounded storage

export default function ChatRoom({ user, onLogout, buttonColor = "#e14389" }: Props) {
  const [text, setText] = useState("");
  const [messages, setMessages] = useState<Array<any>>([]);
  const [pending, setPending] = useState<Array<any>>([]);
  const [loadedHistory, setLoadedHistory] = useState(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    const q = query(collection(db, "chat_room"), orderBy("createdAt", "asc"));
    const unsub = onSnapshot(
      q,
      async (snapshot) => {
        if (!mountedRef.current) return;
        const items: any[] = snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as DocumentData) }));
        setMessages(items);
        // cache history locally for offline view
        try {
          const trimmed = items.slice(-HISTORY_LIMIT);
          await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed));
        } catch (err) {
          console.log("AsyncStorage cache history error", err);
        }
      },
      (err) => {
        console.log("onSnapshot error", err);
      }
    );

    // load pending from storage and try flush
    (async () => {
      const raw = await AsyncStorage.getItem(PENDING_KEY);
      const list = raw ? JSON.parse(raw) : [];
      setPending(list);
      if (list.length) {
        flushPending(list);
      }
      // load cached history for offline/initial render
      try {
        const cachedRaw = await AsyncStorage.getItem(HISTORY_KEY);
        const cached = cachedRaw ? JSON.parse(cachedRaw) : [];
        if (cached.length && mountedRef.current) {
          setMessages(cached);
        }
      } catch (err) {
        console.log("AsyncStorage load history error", err);
      } finally {
        setLoadedHistory(true);
      }
    })();

    // periodic flush attempt
    const t = setInterval(async () => {
      const raw = await AsyncStorage.getItem(PENDING_KEY);
      const list = raw ? JSON.parse(raw) : [];
      if (list.length) await flushPending(list);
    }, 10000);

    return () => {
      mountedRef.current = false;
      unsub();
      clearInterval(t);
    };
  }, []);

  const flushPending = async (list: Array<any>) => {
    if (!list || !list.length) return;
    const remaining: any[] = [];
    for (const item of list) {
      try {
        await addDoc(collection(db, "chat_room"), {
          text: item.text,
          uid: item.uid,
          email: item.email,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        console.log("flushPending failed for item", item, err);
        remaining.push(item);
      }
    }
    try {
      await AsyncStorage.setItem(PENDING_KEY, JSON.stringify(remaining));
      setPending(remaining);
    } catch (e) {
      console.log("AsyncStorage setItem error", e);
    }
  };

  const handleSend = async () => {
    if (!text.trim()) return;
    const payload = {
      text: text.trim(),
      uid: user.uid,
      email: user.email,
      createdAt: serverTimestamp(),
    };

    setText("");

    // attempt to send to Firestore; if fails, store locally in pending
    try {
      await addDoc(collection(db, "chat_room"), payload);
    } catch (err) {
      console.log("Send failed, saving to pending", err);
      const curr = [...pending, { text: payload.text, uid: payload.uid, email: payload.email, ts: Date.now() }];
      try {
        await AsyncStorage.setItem(PENDING_KEY, JSON.stringify(curr));
        setPending(curr);
      } catch (e) {
        console.log("AsyncStorage save failed", e);
      }
    }
  };

  const renderItem = ({ item }: { item: any }) => {
    const isMe = item.uid === user.uid;
    const pendingItem = pending.find((p) => p.text === item.text && p.uid === item.uid) || null;
    return (
      <View style={[styles.msgContainer, isMe ? styles.msgRight : styles.msgLeft]}>
        <Text style={styles.msgAuthor}>{item.email || "Unknown"}</Text>
        <Text style={styles.msgText}>{item.text}</Text>
        {pendingItem ? <Text style={styles.pending}>pending</Text> : null}
      </View>
    );
  };

  const allMessages = [...messages, ...pending.map((p) => ({ id: `pending-${p.ts}`, text: p.text, uid: p.uid, email: p.email, pending: true }))];

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Room Chat</Text>
          <Button title="logout" onPress={onLogout} color={buttonColor} />
        </View>

        <FlatList
          data={allMessages}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 12 }}
          inverted={false}
        />

        <View style={styles.composer}>
          <TextInput
            style={styles.input}
            placeholder="Tulis pesan..."
            value={text}
            onChangeText={setText}
          />
          <TouchableOpacity style={[styles.sendBtn, { backgroundColor: buttonColor }]} onPress={handleSend}>
            <Text style={styles.sendText}>Kirim</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  title: { fontSize: 18, fontWeight: "700" },
  composer: {
    padding: 8,
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    borderColor: "#eee",
  },
  input: {
    flex: 1,
    padding: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 6,
    marginRight: 8,
  },
  sendBtn: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 6,
  },
  sendText: { color: "#fff", fontWeight: "700" },
  msgContainer: {
    marginBottom: 10,
    padding: 10,
    borderRadius: 8,
    maxWidth: "85%",
  },
  msgLeft: {
    alignSelf: "flex-start",
    backgroundColor: "#f1f1f1",
  },
  msgRight: {
    alignSelf: "flex-end",
    backgroundColor: "#eaf7ff",
  },
  msgAuthor: { fontSize: 12, color: "#666", marginBottom: 4 },
  msgText: { fontSize: 16 },
  pending: { fontSize: 12, color: "#b00020", marginTop: 6 },
});
