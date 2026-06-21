import { useCallback, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import API from "../../src/services/api";

type Task = {
  _id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority?: "low" | "medium" | "high";
  dueDate?: string;
};

export default function TasksScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await API.get("/task/getAll");
      setTasks(res.data);
    } catch (err) {
      console.log(err);
      Alert.alert("Error", "Could not load tasks");
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchTasks();
    }, [])
  );

  const toggleTask = async (task: Task) => {
    try {
      await API.put(`/task/updatetask/${task._id}`, {
        completed: !task.completed,
      });

      setTasks((prev) =>
        prev.map((item) =>
          item._id === task._id
            ? { ...item, completed: !item.completed }
            : item
        )
      );
    } catch (err) {
      console.log(err);
      Alert.alert("Error", "Could not update task");
    }
  };

  const deleteTask = (task: Task) => {
    Alert.alert("Delete task", "Are you sure you want to delete this task?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await API.delete(`/task/deleteTask/${task._id}`);
            setTasks((prev) => prev.filter((item) => item._id !== task._id));
          } catch (err) {
            console.log(err);
            Alert.alert("Error", "Could not delete task");
          }
        },
      },
    ]);
  };

  const priorityColor = (priority?: string) => {
    if (priority === "high") return "#B84A3A";
    if (priority === "low") return "#6B7280";
    return "#5F7F5C";
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>My Tasks</Text>
          <Text style={styles.subtitle}>{tasks.length} tasks total</Text>
        </View>

        <TouchableOpacity
          onPress={() => router.push("/tasks/create")}
          style={styles.addButton}
        >
          <Ionicons name="add" size={28} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color="#5F7F5C" />
        </View>
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(item) => item._id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={tasks.length === 0 ? styles.emptyList : styles.list}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <View style={styles.emptyIcon}>
                <Ionicons name="checkbox-outline" size={32} color="#5F7F5C" />
              </View>

              <Text style={styles.emptyTitle}>No tasks yet</Text>
              <Text style={styles.emptyText}>Tap + to create your first task.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={[styles.taskCard, item.completed && styles.taskCardDone]}>
              <TouchableOpacity onPress={() => toggleTask(item)} style={styles.checkButton}>
                <Ionicons
                  name={item.completed ? "checkmark-circle" : "ellipse-outline"}
                  size={30}
                  color={item.completed ? "#5F7F5C" : "#9CA3AF"}
                />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() =>
                  router.push({
                    pathname: "/tasks/edit",
                    params: { id: item._id },
                  })
                }
                style={styles.taskContent}
              >
                <Text
                  style={[
                    styles.taskTitle,
                    item.completed && styles.taskTitleDone,
                  ]}
                >
                  {item.title}
                </Text>

                {!!item.description && (
                  <Text style={styles.taskDescription} numberOfLines={2}>
                    {item.description}
                  </Text>
                )}

                <View style={styles.metaRow}>
                  <View
                    style={[
                      styles.priorityChip,
                      { backgroundColor: `${priorityColor(item.priority)}22` },
                    ]}
                  >
                    <Text
                      style={[
                        styles.priorityText,
                        { color: priorityColor(item.priority) },
                      ]}
                    >
                      {item.priority || "medium"}
                    </Text>
                  </View>

                  {!!item.dueDate && (
                    <Text style={styles.dueDate}>
                      {item.dueDate.slice(0, 10)}
                    </Text>
                  )}
                </View>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => deleteTask(item)} style={styles.deleteButton}>
                <Ionicons name="trash-outline" size={23} color="#B84A3A" />
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F8F4",
    padding: 20,
  },

  header: {
    marginTop: 50,
    marginBottom: 22,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  title: {
    fontSize: 30,
    fontWeight: "800",
    color: "#1F2933",
  },

  subtitle: {
    color: "#6B7280",
    marginTop: 5,
    fontSize: 15,
  },

  addButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#5F7F5C",
    alignItems: "center",
    justifyContent: "center",
  },

  loadingBox: {
    flex: 1,
    justifyContent: "center",
  },

  list: {
    paddingBottom: 24,
  },

  emptyList: {
    flexGrow: 1,
    justifyContent: "center",
    paddingBottom: 80,
  },

  emptyBox: {
    alignItems: "center",
  },

  emptyIcon: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: "#E3EBDD",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },

  emptyTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#1F2933",
  },

  emptyText: {
    color: "#6B7280",
    marginTop: 6,
    fontSize: 15,
  },

  taskCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#D8E0D2",
  },

  taskCardDone: {
    backgroundColor: "#F9FAF7",
  },

  checkButton: {
    paddingRight: 10,
  },

  taskContent: {
    flex: 1,
  },

  taskTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#1F2933",
  },

  taskTitleDone: {
    color: "#6B7280",
    textDecorationLine: "line-through",
  },

  taskDescription: {
    color: "#6B7280",
    marginTop: 4,
    lineHeight: 20,
  },

  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 10,
  },

  priorityChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },

  priorityText: {
    fontSize: 12,
    fontWeight: "800",
    textTransform: "capitalize",
  },

  dueDate: {
    color: "#6B7280",
    fontSize: 13,
    fontWeight: "600",
  },

  deleteButton: {
    paddingLeft: 12,
    paddingVertical: 8,
  },
});