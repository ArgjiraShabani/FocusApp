import { useCallback, useEffect, useState } from "react";
import { useFocusEffect } from "expo-router";
import { View, Text, ActivityIndicator, StyleSheet, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import API from "../../src/services/api";

type Quote = {
  q: string;
  a: string;
};

type User = {
  name: string;
  email: string;
};

const fallbackQuote = {
  q: "The wound is the place where the Light enters you.",
  a: "Rumi",
};

export default function HomeScreen() {
  const [quote, setQuote] = useState<Quote | null>(fallbackQuote);
  const [loadingQuote, setLoadingQuote] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  const [focusStats, setFocusStats] = useState({
    totalMinutes: 0,
    sessionsCount: 0,
  });

  const fetchProfile = async () => {
    try {
      const res = await API.get("/auth/profile");
      setUser(res.data);
    } catch (err: any) {
      console.log("PROFILE ERROR:", err.response?.data || err.message);
    }
  };

  const fetchFocusStats = async () => {
    try {
      const res = await API.get("/focus/today");
      setFocusStats(res.data);
    } catch (err: any) {
      console.log("FOCUS STATS ERROR:", err.response?.data || err.message);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchProfile();
      fetchFocusStats();
    }, [])
  );

  useEffect(() => {
    const fetchQuote = async () => {
      const controller = new AbortController();

      const timeout = setTimeout(() => {
        controller.abort();
      }, 4000);

      try {
        setLoadingQuote(true);

        const response = await fetch("https://zenquotes.io/api/random", {
          signal: controller.signal,
        });

        const data = await response.json();

        if (Array.isArray(data) && data[0]?.q) {
          setQuote(data[0]);
        }
      } catch (error) {
        console.log("QUOTE ERROR:", error);
        setQuote(fallbackQuote);
      } finally {
        clearTimeout(timeout);
        setLoadingQuote(false);
      }
    };

    fetchQuote();
  }, []);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, {user?.name || "there"}</Text>
          <Text style={styles.subtitle}>Here is your focus overview.</Text>
        </View>

        <View style={styles.iconCircle}>
          <Ionicons name="leaf-outline" size={26} color="#5F7F5C" />
        </View>
      </View>

      <View style={styles.focusCard}>
        <View style={styles.cardHeader}>
          <View style={styles.smallIconCircle}>
            <Ionicons name="timer-outline" size={22} color="#5F7F5C" />
          </View>

          <Text style={styles.cardTitle}>Today's Focus</Text>
        </View>

        <Text style={styles.focusMinutes}>{focusStats.totalMinutes} min</Text>

        <Text style={styles.mutedText}>
          {focusStats.sessionsCount} sessions completed
        </Text>
      </View>

      <View style={styles.quoteCard}>
        <View style={styles.cardHeader}>
          <View style={styles.smallIconCircle}>
            <Ionicons name="chatbubble-ellipses-outline" size={22} color="#5F7F5C" />
          </View>

          <Text style={styles.cardTitle}>Daily Quote</Text>
        </View>

        {loadingQuote ? (
          <ActivityIndicator color="#5F7F5C" style={{ marginTop: 14 }} />
        ) : quote ? (
          <>
            <Text style={styles.quoteText}>"{quote.q}"</Text>
            <Text style={styles.quoteAuthor}>- {quote.a}</Text>
          </>
        ) : (
          <Text style={styles.mutedText}>Could not load quote.</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F8F4",
  },

  content: {
    padding: 20,
    paddingTop: 58,
    paddingBottom: 28,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 26,
  },

  greeting: {
    fontSize: 28,
    fontWeight: "800",
    color: "#1F2933",
  },

  subtitle: {
    marginTop: 6,
    fontSize: 15,
    color: "#6B7280",
  },

  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#E3EBDD",
    alignItems: "center",
    justifyContent: "center",
  },

  focusCard: {
    backgroundColor: "#5F7F5C",
    padding: 20,
    borderRadius: 18,
    marginBottom: 16,
  },

  quoteCard: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#D8E0D2",
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
  },

  smallIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#E3EBDD",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#1F2933",
  },

  focusMinutes: {
    marginTop: 18,
    fontSize: 42,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  mutedText: {
    marginTop: 6,
    color: "#6B7280",
    fontSize: 15,
  },

  quoteText: {
    marginTop: 16,
    fontSize: 16,
    lineHeight: 24,
    color: "#1F2933",
  },

  quoteAuthor: {
    marginTop: 12,
    color: "#6B7280",
    fontSize: 15,
    fontWeight: "600",
  },
});