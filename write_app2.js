var fs = require("fs");
var p = "C:/Users/93537/Documents/Codex/2026-07-05/ps-c-users-93537-desktop-node-2/ProcrastiTodo/App.js";
var m = [
  "✨ 战胜拖延，从这一件开始",
  "💪 干就完了！",
  "🎯 今日事，今日毕",
  "🔥 每一个完成的任务，都是对自己的奖励",
  "🌟 最好的时间是现在",
  "⚡ 拖延症克星在此"
];
var content = 'import React, { useState, useEffect, useCallback, useRef } from "react";\n' +
  'import {\n  View, Text, FlatList, TouchableOpacity, StyleSheet, AppState, Animated,\n} from "react-native";\n' +
  'import { StatusBar } from "expo-status-bar";\n' +
  'import { SafeAreaView } from "react-native-safe-area-context";\n' +
  'import { loadTasks, saveTasks } from "./src/storage";\n' +
  'import { isOverdue } from "./src/utils/dateUtils";\n' +
  'import TaskCard from "./src/components/TaskCard";\n' +
  'import AddTaskModal from "./src/components/AddTaskModal";\n' +
  'import StatsView from "./src/components/StatsView";\n' +
  'import { colors, shadows } from "./src/theme";\n\n' +
  'const CHECK_INTERVAL = 30000;\n' +
  'const BANNER_DURATION = 4000;\n\n' +
  'const MOTIVATIONS = ' + JSON.stringify(m, null, 2) + ';\n\n';
console.log("Writing file...");
console.log("MOTIVATIONS:", m[0]);
// Write the whole file
var full = content;
// ... rest of the file
fs.writeFileSync(p, full, "utf8");
console.log("Partial write done");