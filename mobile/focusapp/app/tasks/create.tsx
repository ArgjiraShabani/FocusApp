import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,  Alert,
  ScrollView,
  Platform,  StyleSheet,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import API from "../../src/services/api";
import {
  scheduleTaskDeadlineNotification,
  saveTaskNotificationId,
} from "../../src/services/notifications";

export default function CreateTaskScreen() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const createTask = async () => {
    if (!title.trim()) {
      Alert.alert("Missing title", "Please enter a task title");
      return;
    }

    try {
      const res = await API.post("/task/createTask", {
        title: title.trim(),
        description: description.trim(),
        priority,
        dueDate: dueDate ? dueDate.toISOString() : undefined,
      });

      if (dueDate) {
        const notificationId = await scheduleTaskDeadlineNotification(
          title.trim(),
          dueDate
        );

        if (notificationId) {
          await saveTaskNotificationId(res.data._id, notificationId);
        }
      }

      router.back();
    } catch (err: any) {
      console.log("CREATE TASK ERROR:", err.response?.data || err.message);
      Alert.alert("Error", "Could not create task");
    }
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const priorityColor = (item: "low" | "medium" | "high") => {
    if (item === "high") return "#B84A3A";
    if (item === "low") return "#6B7280";
    return "#5F7F5C";
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="#1F2933" />
        </TouchableOpacity>

        <View style={styles.headerText}>
          <Text style={styles.title}>Create Task</Text>
          <Text style={styles.subtitle}>Add a task and set a deadline.</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Task Details</Text>

        <View style={styles.inputWrapper}>
          <Ionicons name="create-outline" size={20} color="#6B7280" />
          <TextInput
            placeholder="Title"
            placeholderTextColor="#9CA3AF"
            value={title}
            onChangeText={setTitle}
            style={styles.input}
          />
        </View>

        <View style={[styles.inputWrapper, styles.descriptionWrapper]}>
          <Ionicons
            name="document-text-outline"
            size={20}
            color="#6B7280"
            style={{ marginTop: 13 }}
          />

          <TextInput
            placeholder="Description"
            placeholderTextColor="#9CA3AF"
            value={description}
            onChangeText={setDescription}
            multiline
            style={[styles.input, styles.descriptionInput]}
          />
        </View>

        <TouchableOpacity
          onPress={() => setShowDatePicker(true)}
          style={styles.inputWrapper}
        >
          <Ionicons name="calendar-outline" size={20} color="#6B7280" />

          <Text style={[styles.dateText, !dueDate && styles.placeholderText]}>
            {dueDate ? dueDate.toDateString() : "Select due date"}
          </Text>
        </TouchableOpacity>

        {showDatePicker && (
          <DateTimePicker
            value={dueDate || today}
            mode="date"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            minimumDate={today}
            onChange={(event, selectedDate) => {
              setShowDatePicker(false);

              if (selectedDate) {
                setDueDate(selectedDate);
              }
            }}
          />
        )}

        <Text style={styles.priorityLabel}>Priority</Text>

        <View style={styles.priorityRow}>
          {(["low", "medium", "high"] as const).map((item) => {
            const active = priority === item;

            return (
              <TouchableOpacity
                key={item}
                onPress={() => setPriority(item)}
                style={[
                  styles.priorityButton,
                  active && {
                    backgroundColor: priorityColor(item),
                    borderColor: priorityColor(item),
                  },
                ]}
              >
                <Text
                  style={[
                    styles.priorityText,
                    active && styles.priorityTextActive,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity onPress={createTask} style={styles.createButton}>
          <Ionicons name="add-circle-outline" size={21} color="#FFFFFF" />
          <Text style={styles.createButtonText}>Create Task</Text>
        </TouchableOpacity>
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
    paddingTop: 54,
    paddingBottom: 34,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
  },

  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#E3EBDD",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  headerText: {
    flex: 1,
  },

  title: {
    fontSize: 30,
    fontWeight: "800",
    color: "#1F2933",
  },

  subtitle: {
    marginTop: 5,
    fontSize: 15,
    color: "#6B7280",
  },

  card: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#D8E0D2",
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#1F2933",
    marginBottom: 14,
  },

  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAF7",
    borderWidth: 1,
    borderColor: "#D8E0D2",
    borderRadius: 14,
    paddingHorizontal: 14,
    marginBottom: 13,
  },

  input: {
    flex: 1,
    paddingVertical: 14,
    marginLeft: 10,
    fontSize: 16,
    color: "#1F2933",
  },

  descriptionWrapper: {
    alignItems: "flex-start",
  },

  descriptionInput: {
    minHeight: 92,
    textAlignVertical: "top",
  },

  dateText: {
    flex: 1,
    paddingVertical: 15,
    marginLeft: 10,
    fontSize: 16,
    color: "#1F2933",
  },

  placeholderText: {
    color: "#9CA3AF",
  },

  priorityLabel: {
    marginTop: 4,
    marginBottom: 10,
    fontSize: 15,
    fontWeight: "800",
    color: "#1F2933",
  },

  priorityRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 18,
  },

  priorityButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",
    backgroundColor: "#F9FAF7",
    borderWidth: 1,
    borderColor: "#D8E0D2",
  },

  priorityText: {
    color: "#1F2933",
    fontWeight: "800",
    textTransform: "capitalize",
  },

  priorityTextActive: {
    color: "#FFFFFF",
  },

  createButton: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: "#5F7F5C",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },

  createButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
});