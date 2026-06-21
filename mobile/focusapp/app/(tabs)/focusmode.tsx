import { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  TextInput,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import API from "../../src/services/api";
import { scheduleFocusCompleteNotification } from "../../src/services/notifications";

const durationOptions = [15, 25, 45];

export default function FocusModeScreen() {
  const[durationMinutes, setDurationMinutes] = useState(25);
  const [customMinutes, setCustomMinutes] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const[isRunning, setIsRunning] = useState(false);
  const [startedAt, setStartedAt] = useState<Date | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;

    if (isRunning && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    }

    if (isRunning && secondsLeft === 0) {
      setIsRunning(false);
      saveFocusSession();
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, secondsLeft]);

  const selectDuration = (minutes: number) => {
    if (isRunning) return;

    setDurationMinutes(minutes);
    setSecondsLeft(minutes * 60);
    setCustomMinutes("");
  };

  const applyCustomDuration = () => {
    if (isRunning) return;

    const minutes = Number(customMinutes);

    if (!minutes || minutes <= 0) {
      Alert.alert("Invalid duration", "Please enter a valid number of minutes.");
      return;
    }

    setDurationMinutes(minutes);
    setSecondsLeft(minutes * 60);
  };

  const startTimer = async() => {
    if (!startedAt) {
      setStartedAt(new Date());
       await scheduleFocusCompleteNotification(durationMinutes);
    }

    setIsRunning(true);
  };

  const pauseTimer = () => {
    setIsRunning(false);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setSecondsLeft(durationMinutes * 60);
    setStartedAt(null);
  };

  const saveFocusSession = async () => {
    try {
      setSaving(true);

      await API.post("/focus/createSession", {
        durationMinutes,
        completed: true,
        startedAt: startedAt || new Date(),
        endedAt: new Date(),
      });

      Alert.alert("Focus complete", "Your focus session has been saved.");
      setStartedAt(null);
      setSecondsLeft(durationMinutes * 60);
    } catch (err: any) {
      console.log("SAVE FOCUS ERROR:", err.response?.data || err.message);
      Alert.alert("Error", "Could not save focus session.");
    } finally {
      setSaving(false);
    }
  };

  const formatTime = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;
  };

  const progress = secondsLeft / (durationMinutes * 60 || 1);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Focus Mode</Text>
          <Text style={styles.subtitle}>Choose a duration and stay with it.</Text>
        </View>

        <View style={styles.headerIcon}>
          <Ionicons name="aperture-outline" size={28} color="#5F7F5C" />
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Session Length</Text>

        <View style={styles.durationRow}>
          {durationOptions.map((minutes) => {
            const active = durationMinutes === minutes && !customMinutes;

            return (
              <TouchableOpacity
                key={minutes}
                onPress={() => selectDuration(minutes)}
                disabled={isRunning}
                style={[
                  styles.durationButton,
                  active && styles.durationButtonActive,
                  isRunning && styles.disabledOption,
                ]}
              >
                <Text
                  style={[
                    styles.durationText,
                    active && styles.durationTextActive,
                  ]}
                >
                  {minutes}m
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.customRow}>
          <TextInput
            placeholder="Custom minutes"
            placeholderTextColor="#9CA3AF"
            keyboardType="number-pad"
            value={customMinutes}
            onChangeText={setCustomMinutes}
            editable={!isRunning}
            style={styles.customInput}
          />

          <TouchableOpacity
            onPress={applyCustomDuration}
            disabled={isRunning}
            style={[styles.customButton, isRunning && styles.disabledOption]}
          >
            <Text style={styles.customButtonText}>Set</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.timerCard}>
        <View style={styles.timerCircle}>
          <View
            style={[
              styles.timerInner,
              {
                borderColor: isRunning ? "#5F7F5C" : "#D8E0D2",
              },
            ]}
          >
            <Text style={styles.timerText}>{formatTime(secondsLeft)}</Text>
            <Text style={styles.timerLabel}>
              {isRunning ? "Focusing" : `${durationMinutes} min session`}
            </Text>
          </View>
        </View>

        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${Math.max(0, Math.min(1, progress)) * 100}%` },
            ]}
          />
        </View>

        <View style={styles.buttons}>
          <TouchableOpacity
            onPress={isRunning ? pauseTimer : startTimer}
            disabled={saving}
            style={[
              styles.mainButton,
              isRunning ? styles.pauseButton : styles.startButton,
              saving && styles.buttonDisabled,
            ]}
          >
            <Ionicons
              name={isRunning ? "pause" : "play"}
              size={24}
              color="#FFFFFF"
            />
            <Text style={styles.mainButtonText}>
              {isRunning ? "Pause" : "Start"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={resetTimer}
            disabled={saving}
            style={[styles.resetButton, saving && styles.buttonDisabled]}
          >
            <Ionicons name="refresh" size={22} color="#1F2933" />
            <Text style={styles.resetButtonText}>Reset</Text>
          </TouchableOpacity>
        </View>
      </View>

      {saving && <Text style={styles.savingText}>Saving session...</Text>}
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
    paddingTop: 56,
    paddingBottom: 34,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 22,
  },

  title: {
    fontSize: 30,
    fontWeight: "800",
    color: "#1F2933",
  },

  subtitle: {
    marginTop: 6,
    fontSize: 15,
    color: "#6B7280",
  },

  headerIcon: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "#E3EBDD",
    alignItems: "center",
    justifyContent: "center",
  },

  card: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#D8E0D2",
    marginBottom: 16,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#1F2933",
    marginBottom: 14,
  },

  durationRow: {
    flexDirection: "row",
    gap: 10,
  },

  durationButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: "#E3EBDD",
    alignItems: "center",
  },

  durationButtonActive: {
    backgroundColor: "#5F7F5C",
  },

  durationText: {
    fontSize: 16,
    fontWeight: "800",
    color: "#4F6F52",
  },

  durationTextActive: {
    color: "#FFFFFF",
  },

  disabledOption: {
    opacity: 0.55,
  },

  customRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
  },

  customInput: {
    flex: 1,
    backgroundColor: "#F9FAF7",
    borderWidth: 1,
    borderColor: "#D8E0D2",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 16,
    color: "#1F2933",
  },

  customButton: {
    backgroundColor: "#1F2933",
    paddingHorizontal: 20,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },

  customButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
  },

  timerCard: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#D8E0D2",
    alignItems: "center",
  },

  timerCircle: {
    width: 236,
    height: 236,
    borderRadius: 118,
    backgroundColor: "#E3EBDD",
    alignItems: "center",
    justifyContent: "center",
  },

  timerInner: {
    width: 204,
    height: 204,
    borderRadius: 102,
    borderWidth: 8,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  timerText: {
    fontSize: 46,
    fontWeight: "900",
    color: "#1F2933",
  },

  timerLabel: {
    marginTop: 8,
    color: "#6B7280",
    fontWeight: "700",
  },

  progressTrack: {
    width: "100%",
    height: 8,
    borderRadius: 999,
    backgroundColor: "#E3EBDD",
    marginTop: 24,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    borderRadius: 999,
    backgroundColor: "#5F7F5C",
  },

  buttons: {
    width: "100%",
    marginTop: 24,
    gap: 12,
  },

  mainButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
    borderRadius: 14,
    gap: 8,
  },

  startButton: {
    backgroundColor: "#5F7F5C",
  },

  pauseButton: {
    backgroundColor: "#9A7B4F",
  },

  mainButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
  },

  resetButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: 15,
    borderRadius: 14,
    backgroundColor: "#E3EBDD",
    gap: 8,
  },

  resetButtonText: {
    color: "#1F2933",
    fontSize: 16,
    fontWeight: "800",
  },

  buttonDisabled: {
    opacity: 0.65,
  },

  savingText: {
    marginTop: 14,
    color: "#6B7280",
    textAlign: "center",
  },
});