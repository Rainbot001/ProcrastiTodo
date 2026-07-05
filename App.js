import React, { useState, useEffect, useCallback, useRef } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, AppState, Animated } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { loadTasks, saveTasks, loadDeletedTasks, loadAbandonedTasks, addDeletedTask, addAbandonedTask, saveAbandonedTasks, saveDeletedTasks } from "./src/storage";
import { isOverdue } from "./src/utils/dateUtils";
import TaskCard from "./src/components/TaskCard";
import AddTaskModal from "./src/components/AddTaskModal";
import StatsView from "./src/components/StatsView";
import { colors, shadows } from "./src/theme";

var CI = 30000, BD = 4000;
var M = ["✨ 战胜拖延，从这一件开始","💪 干就完了！","🎯 今日事，今日毕","🔥 每一个完成的任务，都是对自己的奖励","🌟 最好的时间是现在","⚡ 拖延症克星在此"];

export default function App() {
  var [tasks, setTasks] = useState([]);
  var [deletedTasks, setDeleted] = useState([]);
  var [abandonedTasks, setAbandoned] = useState([]);
  var [modalVisible, setModalVisible] = useState(false);
  var [activeTab, setActiveTab] = useState("tasks");
  var [motivation] = useState(() => M[Math.floor(Math.random()*M.length)]);
  var [bannerText, setBannerText] = useState("");
  var bannerOpacity = useRef(new Animated.Value(0)).current;
  var bannerTimer = useRef(null);

  var showBanner = (t) => {
    if (bannerTimer.current) clearTimeout(bannerTimer.current);
    setBannerText(t);
    Animated.timing(bannerOpacity,{toValue:1,duration:300,useNativeDriver:true}).start();
    bannerTimer.current = setTimeout(() => Animated.timing(bannerOpacity,{toValue:0,duration:300,useNativeDriver:true}).start(()=>setBannerText("")), BD);
  };

  var removeOverdue = useCallback(async (all) => {
    var overdue = all.filter(t => !t.completed && isOverdue(t.dueDate));
    var active = all.filter(t => t.completed || !isOverdue(t.dueDate));
    if (overdue.length > 0) {
      for (var t of overdue) await addDeletedTask(t);
      setDeleted(await loadDeletedTasks());
      await saveTasks(active);
      showBanner("💥 已自动删除 "+overdue.length+" 个过期任务");
    }
    return active;
  }, []);

  var loadAll = useCallback(async () => {
    var active = await removeOverdue(await loadTasks());
    setTasks(active);
    setDeleted(await loadDeletedTasks());
    setAbandoned(await loadAbandonedTasks());
  }, [removeOverdue]);

  useEffect(() => { loadAll(); }, [loadAll]);
  useEffect(() => {
    var sub = AppState.addEventListener("change", n => { if (n === "active") loadAll(); });
    return () => sub.remove();
  }, [loadAll]);
  useEffect(() => {
    var t = setInterval(async () => {
      var active = await removeOverdue(await loadTasks());
      setTasks(active);
    }, CI);
    return () => clearInterval(t);
  }, [removeOverdue]);

  var addTask = useCallback(async (n) => { var u = [...tasks, n]; setTasks(u); await saveTasks(u); }, [tasks]);
  var handleDeleteDeleted = useCallback(async (id) => {
    var list = deletedTasks.filter(t => t.id !== id);
    await saveDeletedTasks(list);
    setDeleted(list);
  }, [deletedTasks]);

  var handleDeleteAbandoned = useCallback(async (id) => {
    var list = abandonedTasks.filter(t => t.id !== id);
    await saveAbandonedTasks(list);
    setAbandoned(list);
  }, [abandonedTasks]);
  // Stats page: always remove task entirely (user explicitly wants to delete)
  var handleStatsRemove = useCallback(async (id) => {
    var u = tasks.filter(t => t.id !== id);
    setTasks(u); await saveTasks(u);
  }, [tasks]);

  var toggleTask = useCallback(async (id) => {
    var u = tasks.map(t => t.id === id ? {...t, completed: !t.completed, completedAt: !t.completed ? new Date().toISOString() : t.completedAt} : t);
    setTasks(u); await saveTasks(u);
  }, [tasks]);
  // Manually delete: save as abandoned instead of just removing
  var deleteTask = useCallback(async (id) => {
    var task = tasks.find(t => t.id === id);
    if (task) {
      if (task.completed) {
        // Completed: keep in list as hidden so it counts in stats
        var u = tasks.map(t => t.id === id ? { ...t, hidden: true } : t);
        setTasks(u); await saveTasks(u);
      } else {
        // Uncompleted: save as abandoned
        await addAbandonedTask(task);
        setAbandoned(await loadAbandonedTasks());
        var u = tasks.filter(t => t.id !== id);
        setTasks(u); await saveTasks(u);
      }
    }
  }, [tasks]);

  var activeTasks = tasks.filter(t => !t.completed && !t.hidden);
  var completedTasks = tasks.filter(t => t.completed && !t.hidden);
  var sorted = [...activeTasks, ...completedTasks];

  var renderItem = useCallback(({item}) => <TaskCard task={item} onToggle={toggleTask} onDelete={deleteTask} />, [toggleTask, deleteTask]);
  var keyExtractor = useCallback((item) => item.id, []);

  return (
    <SafeAreaView style={s.container}>
      <StatusBar style="dark" />
      <View style={s.header}>
        <Text style={s.title}>ProcrastiTodo</Text>
        {activeTab === "tasks" && <Text style={s.subtitle}>{motivation}</Text>}
      </View>
      {bannerText !== "" && <Animated.View style={[s.banner,{opacity:bannerOpacity}]}><Text style={s.bannerText}>{bannerText}</Text></Animated.View>}
      {activeTab === "tasks" ? (
        <>
          <View style={s.stats}><Text style={s.statsText}>活跃 {activeTasks.length} · 已完成 {completedTasks.length}</Text></View>
          {sorted.length === 0 ? (
            <View style={s.empty}><Text style={s.emptyIcon}>🎉</Text><Text style={s.emptyTitle}>没有待办任务</Text><Text style={s.emptyDesc}>点击下方按钮添加新任务，开始战胜拖延！</Text></View>
          ) : (
            <FlatList data={sorted} renderItem={renderItem} keyExtractor={keyExtractor} contentContainerStyle={s.list} showsVerticalScrollIndicator={false} />
          )}
          <TouchableOpacity style={[s.fab, shadows.fab]} activeOpacity={0.85} onPress={()=>setModalVisible(true)}><Text style={s.fabIcon}>+</Text></TouchableOpacity>
        </>
      ) : (<StatsView allTasks={tasks} deletedTasks={deletedTasks} abandonedTasks={abandonedTasks} onDeleteTask={deleteTask} onDeleteDeleted={handleDeleteDeleted} onDeleteAbandoned={handleDeleteAbandoned} onRemoveTask={handleStatsRemove} />)}
      <View style={s.tabBar}>
        <TouchableOpacity style={[s.tabItem, activeTab === "tasks" && s.tabItemActive]} onPress={()=>setActiveTab("tasks")}><Text style={[s.tabIcon, activeTab === "tasks" && s.tabIconActive]}>📋</Text><Text style={[s.tabLabel, activeTab === "tasks" && s.tabLabelActive]}>任务</Text></TouchableOpacity>
        <TouchableOpacity style={[s.tabItem, activeTab === "stats" && s.tabItemActive]} onPress={()=>setActiveTab("stats")}><Text style={[s.tabIcon, activeTab === "stats" && s.tabIconActive]}>📊</Text><Text style={[s.tabLabel, activeTab === "stats" && s.tabLabelActive]}>数据</Text></TouchableOpacity>
      </View>
      <AddTaskModal visible={modalVisible} onClose={()=>setModalVisible(false)} onAdd={addTask} />
    </SafeAreaView>
  );
}

var s = StyleSheet.create({
  container:{flex:1,backgroundColor:colors.Background},
  header:{paddingHorizontal:20,paddingTop:12,paddingBottom:8},
  title:{fontSize:28,fontWeight:"800",color:colors.text},
  subtitle:{fontSize:14,color:colors.textSecondary,marginTop:2},
  banner:{marginHorizontal:16,marginBottom:8,paddingVertical:10,paddingHorizontal:16,backgroundColor:colors.danger,borderRadius:12},
  bannerText:{color:"#fff",fontSize:14,fontWeight:"600",textAlign:"center"},
  stats:{paddingHorizontal:20,paddingBottom:8},
  statsText:{fontSize:13,color:colors.textLight},
  list:{paddingTop:4,paddingBottom:100},
  empty:{flex:1,justifyContent:"center",alignItems:"center",paddingHorizontal:40,paddingBottom:80},
  emptyIcon:{fontSize:48,marginBottom:16},
  emptyTitle:{fontSize:18,fontWeight:"700",color:colors.text,marginBottom:8},
  emptyDesc:{fontSize:14,color:colors.textSecondary,textAlign:"center",lineHeight:20},
  fab:{position:"absolute",right:20,bottom:80,width:56,height:56,borderRadius:28,backgroundColor:colors.primary,alignItems:"center",justifyContent:"center",zIndex:10},
  fabIcon:{fontSize:28,color:"#fff",lineHeight:30},
  tabBar:{flexDirection:"row",backgroundColor:colors.card,borderTopWidth:1,borderTopColor:colors.border,paddingVertical:8,paddingBottom:4},
  tabItem:{flex:1,alignItems:"center",paddingVertical:6},
  tabItemActive:{},
  tabIcon:{fontSize:20,opacity:0.5},
  tabIconActive:{opacity:1},
  tabLabel:{fontSize:11,color:colors.textLight,marginTop:2,fontWeight:"600"},
  tabLabelActive:{color:colors.primary},
});