import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  Platform,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import DateTimePicker from "@react-native-community/datetimepicker";
import API from "../../src/services/api";
import {
  scheduleTaskDeadlineNotification,
  saveTaskNotificationId,
} from "../../src/services/notifications";

export default function UpdateTaskScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    const fetchTask = async () => {
      try {
        const res = await API.get(`/task/getTask/${id}`);

        setTitle(res.data.title);
        setDescription(res.data.description || "");
        setPriority(res.data.priority || "medium");
        setDueDate(res.data.dueDate ? new Date(res.data.dueDate) : null);
        setCompleted(res.data.completed);
      } catch (err: any) {
        console.log("LOAD TASK ERROR:", err.response?.data || err.message);
        Alert.alert("Error", "Could not load task");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchTask();
    }
  }, [id]);

  const updateTask = async () => {
    if (!title.trim()) {
      Alert.alert("Missing title", "Please enter a task title");
      return;
    }

    try {
      await API.put(`/task/updatetask/${id}`, {
        title: title.trim(),
        description: description.trim(),
        priority,
        dueDate: dueDate ? dueDate.toISOString() : undefined,
        completed,
      });

      if (dueDate && id) {
        const notificationId = await scheduleTaskDeadlineNotification(
          title.trim(),
          dueDate
        );

        if (notificationId) {
          await saveTaskNotificationId(id, notificationId);
        }
      }

      router.back();
    } catch (err: any) {
      console.log("UPDATE TASK ERROR:", err.response?.data || err.message);
      Alert.alert("Error", "Could not update task");
    }
  };

  const deleteTask = () => {
    Alert.alert("Delete task", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await API.delete(`/task/deleteTask/${id}`);
            router.back();
          } catch (err: any) {
            console.log("DELETE TASK ERROR:", err.response?.data || err.message);
            Alert.alert("Error", "Could not delete task");
          }
        },
      },
    ]);
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const priorityColor = (item: "low" | "medium" | "high") => {
    if (item === "high") return "#B84A3A";
    if (item === "low") return "#6B7280";
    return "#5F7F5C";
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#5F7F5C" />
      </View>
    );
  }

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
          <Text style={styles.title}>Update Task</Text>
          <Text style={styles.subtitle}>Edit details, deadline, or status.</Text>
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

        <TouchableOpacity
          onPress={() => setCompleted(!completed)}
          style={[
            styles.statusButton,
            completed ? styles.statusCompleted : styles.statusOpen,
          ]}
        >
          <Ionicons
            name={completed ? "checkmark-circle" : "ellipse-outline"}
            size={21}
            color={completed ? "#5F7F5C" : "#6B7280"}
          />

          <Text
            style={[
              styles.statusText,
              completed ? styles.statusTextCompleted : styles.statusTextOpen,
            ]}
          >
            {completed ? "Completed" : "Not Completed"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={updateTask} style={styles.updateButton}>
          <Ionicons name="save-outline" size={21} color="#FFFFFF" />
          <Text style={styles.updateButtonText}>Update Task</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={deleteTask} style={styles.deleteButton}>
          <Ionicons name="trash-outline" size={21} color="#FFFFFF" />
          <Text style={styles.deleteButtonText}>Delete Task</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "#F6F8F4",
  },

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
    marginBottom: 14,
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

  statusButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 14,
    borderRadius: 14,
    marginBottom: 14,
  },

  statusCompleted: {
    backgroundColor: "#E3EBDD",
  },

  statusOpen: {
    backgroundColor: "#F3F4F6",
  },

  statusText: {
    fontWeight: "800",
  },

  statusTextCompleted: {
    color: "#5F7F5C",
  },

  statusTextOpen: {
    color: "#1F2933",
  },

  updateButton: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: "#5F7F5C",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },

  updateButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },

  deleteButton: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: "#B84A3A",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
  },

  deleteButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
});