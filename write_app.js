const fs = require("fs");
const path = "C:/Users/93537/Documents/Codex/2026-07-05/ps-c-users-93537-desktop-node-2/ProcrastiTodo/App.js";
const content = `import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet, AppState, Animated,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { loadTasks, saveTasks } from "./src/storage";
import { isOverdue } from "./src/utils/dateUtils";
import TaskCard from "./src/components/TaskCard";
import AddTaskModal from "./src/components/AddTaskModal";
import StatsView from "./src/components/StatsView";
import { colors, shadows } from "./src/theme";

const CHECK_INTERVAL = 30000;
const BANNER_DURATION = 4000;

const MOTIVATIONS = [
  "\u2728 \u6218\u80DC\u62D6\u5EF6\uFF0C\u4ECE\u8FD9\u4E00\u4EF6\u5F00\u59CB",
  "\uD83D\uDCAA \u5E72\u5C31\u5B8C\u4E86\uFF01",
  "\uD83C\uDFAF \u4ECA\u65E5\u4E8B\uFF0C\u4ECA\u65E5\u6BD5",
  "\uD83D\uDD25 \u6BCF\u4E00\u4E2A\u5B8C\u6210\u7684\u4EFB\u52A1\uFF0C\u90FD\u662F\u5BF9\u81EA\u5DF1\u7684\u5956\u52B1",
  "\uD83C\uDF1F \u6700\u597D\u7684\u65F6\u95F4\u662F\u73B0\u5728",
  "\u26A1 \u62D6\u5EF6\u75C7\u514B\u661F\u5728\u6B64",
];

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [activeTab, setActiveTab] = useState("tasks");
  const [motivation] = useState(() => MOTIVATIONS[Math.floor(Math.random() * MOTIVATIONS.length)]);
  const [bannerText, setBannerText] = useState("");
  const bannerOpacity = useRef(new Animated.Value(0)).current;
  const bannerTimer = useRef(null);

  const cleanupAndLoad = useCallback(async () => {
    const allTasks = await loadTasks();
    const active = allTasks.filter((t) => t.completed || !isOverdue(t.dueDate));
    const deletedCount = allTasks.length - active.length;
    if (deletedCount > 0) {
      await saveTasks(active);
      showBanner("\\uD83D\\uDCA5 \\u5DF2\\u81EA\\u52A8\\u5220\\u9664 " + deletedCount + " \\u4E2A\\u8FC7\\u671F\\u4EFB\\u52A1");
    }
    setTasks(active);
  }, []);

  useEffect(() => { cleanupAndLoad(); }, [cleanupAndLoad]);

  useEffect(() => {
    const sub = AppState.addEventListener("change", (next) => {
      if (next === "active") cleanupAndLoad();
    });
    return () => sub.remove();
  }, [cleanupAndLoad]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTasks((prev) => {
        const active = prev.filter((t) => t.completed || !isOverdue(t.dueDate));
        const deletedCount = prev.length - active.length;
        if (deletedCount > 0) {
          saveTasks(active);
          showBanner("\\uD83D\\uDCA5 \\u5DF2\\u81EA\\u52A8\\u5220\\u9664 " + deletedCount + " \\u4E2A\\u8FC7\\u671F\\u4EFB\\u52A1");
        }
        return active;
      });
    }, CHECK_INTERVAL);
    return () => clearInterval(timer);
  }, []);

  const showBanner = (text) => {
    if (bannerTimer.current) clearTimeout(bannerTimer.current);
    setBannerText(text);
    Animated.timing(bannerOpacity, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    bannerTimer.current = setTimeout(() => {
      Animated.timing(bannerOpacity, { toValue: 0, duration: 300, useNativeDriver: true }).start(() => setBannerText(""));
    }, BANNER_DURATION);
  };

  const addTask = useCallback(async (newTask) => {
    const updated = [...tasks, newTask];
    setTasks(updated);
    await saveTasks(updated);
  }, [tasks]);

  const toggleTask = useCallback(async (id) => {
    const updated = tasks.map((t) =>
      t.id === id ? { ...t, completed: !t.completed, completedAt: !t.completed ? new Date().toISOString() : t.completedAt } : t
    );
    setTasks(updated);
    await saveTasks(updated);
  }, [tasks]);

  const deleteTask = useCallback(async (id) => {
    const updated = tasks.filter((t) => t.id !== id);
    setTasks(updated);
    await saveTasks(updated);
  }, [tasks]);

  const activeTasks = tasks.filter((t) => !t.completed);
  const completedTasks = tasks.filter((t) => t.completed);
  const sorted = [...activeTasks, ...completedTasks];

  const renderItem = useCallback(
    ({ item }) => <TaskCard task={item} onToggle={toggleTask} onDelete={deleteTask} />,
    [toggleTask, deleteTask]
  );

  const keyExtractor = useCallback((item) => item.id, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Text style={styles.title}>ProcrastiTodo</Text>
        {activeTab === "tasks" && <Text style={styles.subtitle}>{motivation}</Text>}
      </View>
      {bannerText !== "" && (
        <Animated.View style={[styles.banner, { opacity: bannerOpacity }]}>
          <Text style={styles.bannerText}>{bannerText}</Text>
        </Animated.View>
      )}
      {activeTab === "tasks" ? (
        <>
          <View style={styles.stats}>
            <Text style={styles.statsText}>\\u6D3B\\u8DC3 {activeTasks.length} \\u00B7 \\u5DF2\\u5B8C\\u6210 {completedTasks.length}</Text>
          </View>
          {sorted.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>\\uD83C\\uDF89</Text>
              <Text style={styles.emptyTitle}>\\u6CA1\\u6709\\u5F85\\u529E\\u4EFB\\u52A1</Text>
              <Text style={styles.emptyDesc}>\\u70B9\\u51FB\\u4E0B\\u65B9\\u6309\\u94AE\\u6DFB\\u52A0\\u65B0\\u4EFB\\u52A1\\uFF0C\\u5F00\\u59CB\\u6218\\u80DC\\u62D6\\u5EF6\\uFF01</Text>
            </View>
          ) : (
            <FlatList
              data={sorted}
              renderItem={renderItem}
              keyExtractor={keyExtractor}
              contentContainerStyle={styles.list}
              showsVerticalScrollIndicator={false}
            />
          )}
          <TouchableOpacity style={[styles.fab, shadows.fab]} activeOpacity={0.85} onPress={() => setModalVisible(true)}>
            <Text style={styles.fabIcon}>+</Text>
          </TouchableOpacity>
        </>
      ) : (
        <StatsView allTasks={tasks} />
      )}
      <View style={styles.tabBar}>
        <TouchableOpacity style={[styles.tabItem, activeTab === "tasks" && styles.tabItemActive]} onPress={() => setActiveTab("tasks")}>
          <Text style={[styles.tabIcon, activeTab === "tasks" && styles.tabIconActive]}>\\uD83D\\uDCCB</Text>
          <Text style={[styles.tabLabel, activeTab === "tasks" && styles.tabLabelActive]}>\\u4EFB\\u52A1</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tabItem, activeTab === "stats" && styles.tabItemActive]} onPress={() => setActiveTab("stats")}>
          <Text style={[styles.tabIcon, activeTab === "stats" && styles.tabIconActive]}>\\uD83D\\uDCCA</Text>
          <Text style={[styles.tabLabel, activeTab === "stats" && styles.tabLabelActive]}>\\u6570\\u636E</Text>
        </TouchableOpacity>
      </View>
      <AddTaskModal visible={modalVisible} onClose={() => setModalVisible(false)} onAdd={addTask} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  title: { fontSize: 28, fontWeight: "800", color: colors.text },
  subtitle: { fontSize: 14, color: colors.textSecondary, marginTop: 2 },
  banner: { marginHorizontal: 16, marginBottom: 8, paddingVertical: 10, paddingHorizontal: 16, backgroundColor: colors.danger, borderRadius: 12 },
  bannerText: { color: "#fff", fontSize: 14, fontWeight: "600", textAlign: "center" },
  stats: { paddingHorizontal: 20, paddingBottom: 8 },
  statsText: { fontSize: 13, color: colors.textLight },
  list: { paddingTop: 4, paddingBottom: 100 },
  empty: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 40, paddingBottom: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: colors.text, marginBottom: 8 },
  emptyDesc: { fontSize: 14, color: colors.textSecondary, textAlign: "center", lineHeight: 20 },
  fab: { position: "absolute", right: 20, bottom: 80, width: 56, height: 56, borderRadius: 28, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center", zIndex: 10 },
  fabIcon: { fontSize: 28, color: "#fff", lineHeight: 30 },
  tabBar: { flexDirection: "row", backgroundColor: colors.card, borderTopWidth: 1, borderTopColor: colors.border, paddingVertical: 8, paddingBottom: 4 },
  tabItem: { flex: 1, alignItems: "center", paddingVertical: 6 },
  tabItemActive: {},
  tabIcon: { fontSize: 20, opacity: 0.5 },
  tabIconActive: { opacity: 1 },
  tabLabel: { fontSize: 11, color: colors.textLight, marginTop: 2, fontWeight: "600" },
  tabLabelActive: { color: colors.primary },
});
`;
fs.writeFileSync(path, content, "utf8");
console.log("App.js written");