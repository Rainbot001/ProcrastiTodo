 import React, { useRef } from "react";
 import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from "react-native";
 import SwipeableRow from "./SwipeableRow";
 import ViewShot from "react-native-view-shot";
 import * as Sharing from "expo-sharing";
 import * as Print from "expo-print";
 import { colors, shadows } from "../theme";
 
 export default function(props) {
   var allTasks = props.allTasks || [];
   var deletedTasks = props.deletedTasks || [];
   var abandonedTasks = props.abandonedTasks || [];
   var onDeleteDeleted = props.onDeleteDeleted || function(){};
   var onDeleteAbandoned = props.onDeleteAbandoned || function(){};
   var onRemoveTask = props.onRemoveTask || function(){};
   var completed = allTasks.filter(function(t) { return t.completed || t.hidden; });
   var abandoned = abandonedTasks;
   var expired = deletedTasks;
   var total = completed.length + abandoned.length + expired.length;
   var rate = total > 0 ? Math.round(completed.length / total * 100) : 0;
   var shotRef = useRef(null);
 
   var handleExportPdf = async function() {
     try {
       var html = "<html><head><meta charset='utf-8'><style>body{font-family:sans-serif;padding:20px}h1{color:#FF6B35}.stat{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #eee}</style></head><body><h1>ProcrastiTodo Report</h1><p>"+new Date().toLocaleDateString("zh-CN")+"</p><div class='stat'><span>Done</span><span>"+completed.length+"</span></div><div class='stat'><span>Abandoned</span><span>"+abandoned.length+"</span></div><div class='stat'><span>Expired</span><span>"+expired.length+"</span></div><p>Rate: "+rate+"%</p></body></html>";
       var result = await Print.printToFileAsync({ html: html });
       await Sharing.shareAsync(result.uri, { mimeType: "application/pdf", dialogTitle: "Export PDF" });
     } catch(e) { Alert.alert("Error", e.message); }
   };
 
   var handleShare = async function() {
     try {
       var uri = await shotRef.current.capture();
       await Sharing.shareAsync(uri, { mimeType: "image/png", dialogTitle: "Share to WeChat" });
     } catch(e) { Alert.alert("Error", e.message); }
   };
 
   var renderSection = function(title, tasks, onDelete, emptyText, color) {
     return React.createElement(View, { style: s.section },
       React.createElement(Text, { style: s.sectionTitle }, title + " (" + tasks.length + ")"),
       tasks.length === 0
         ? React.createElement(Text, { style: s.empty }, emptyText)
         : tasks.map(function(t) {
           return React.createElement(SwipeableRow, { key: t.id, onDelete: function() { onDelete(t.id); }, deleteOnly: true },
             React.createElement(View, { style: [s.task, { borderLeftColor: color }] },
               React.createElement(Text, { style: s.taskTitle, numberOfLines: 1 }, t.title)
             )
           );
         })
     );
   };
 
   return React.createElement(ScrollView, { style: s.container, showsVerticalScrollIndicator: false },
     React.createElement(ViewShot, { ref: shotRef, options: { format: "png", quality: 0.9 } },
       React.createElement(View, { style: s.summaryCard },
         React.createElement(Text, { style: s.bigRate }, rate + "%"),
         React.createElement(Text, { style: s.summaryLabel }, "\u5B8C\u6210\u7387"),
         total > 0 ? React.createElement(View, { style: s.bar },
           completed.length > 0 ? React.createElement(View, { style: [s.barFill, { flex: completed.length, backgroundColor: "#10B981" }] }) : null,
           abandoned.length > 0 ? React.createElement(View, { style: [s.barFill, { flex: abandoned.length, backgroundColor: "#EF4444" }] }) : null,
           expired.length > 0 ? React.createElement(View, { style: [s.barFill, { flex: expired.length, backgroundColor: "#F59E0B" }] }) : null
         ) : null,
         React.createElement(View, { style: s.legend },
           React.createElement(View, { style: s.legendItem }, React.createElement(View, { style: [s.dot, { backgroundColor: "#10B981" }] }), React.createElement(Text, { style: s.legendText }, "\u5DF2\u5B8C\u6210 " + completed.length)),
           React.createElement(View, { style: s.legendItem }, React.createElement(View, { style: [s.dot, { backgroundColor: "#EF4444" }] }), React.createElement(Text, { style: s.legendText }, "\u5DF2\u653E\u5F03 " + abandoned.length)),
           React.createElement(View, { style: s.legendItem }, React.createElement(View, { style: [s.dot, { backgroundColor: "#F59E0B" }] }), React.createElement(Text, { style: s.legendText }, "\u5DF2\u8FC7\u671F " + expired.length))
         )
       )
     ),
     renderSection("\u5DF2\u5B8C\u6210", completed, onRemoveTask, "\u6682\u65E0\u5DF2\u5B8C\u6210\u4EFB\u52A1", "#10B981"),
     renderSection("\u5DF2\u653E\u5F03", abandoned, onDeleteAbandoned, "\u6682\u65E0\u5DF2\u653E\u5F03\u4EFB\u52A1", "#EF4444"),
     renderSection("\u5DF2\u8FC7\u671F", expired, onDeleteDeleted, "\u6682\u65E0\u8FC7\u671F\u4EFB\u52A1", "#F59E0B"),
     React.createElement(View, { style: s.actions },
       React.createElement(TouchableOpacity, { style: [s.btn, { backgroundColor: colors.primary }], onPress: handleExportPdf },
         React.createElement(Text, { style: s.btnText }, "\u5BFC\u51FAPDF")
       ),
       React.createElement(TouchableOpacity, { style: [s.btn, { backgroundColor: "#07C160" }], onPress: handleShare },
         React.createElement(Text, { style: s.btnText }, "\u5FAE\u4FE1\u5206\u4EAB")
       )
     ),
     React.createElement(View, { style: { height: 40 } })
   );
 }
 
 var s = StyleSheet.create({
   container: { flex: 1, paddingHorizontal: 16 },
   summaryCard: { backgroundColor: colors.card, borderRadius: 16, padding: 20, marginBottom: 16, alignItems: "center", ...shadows.card },
   bigRate: { fontSize: 48, fontWeight: "800", color: colors.primary },
   summaryLabel: { fontSize: 14, color: colors.textSecondary, marginBottom: 12 },
   bar: { flexDirection: "row", height: 12, borderRadius: 6, overflow: "hidden", width: "100%", marginBottom: 10, backgroundColor: "#eee" },
   barFill: { height: 12 },
   legend: { flexDirection: "row", gap: 12 },
   legendItem: { flexDirection: "row", alignItems: "center", gap: 4 },
   dot: { width: 8, height: 8, borderRadius: 4 },
   legendText: { fontSize: 11, color: colors.textSecondary },
   section: { marginBottom: 16 },
   sectionTitle: { fontSize: 15, fontWeight: "700", color: colors.text, marginBottom: 8 },
   task: { backgroundColor: colors.card, borderRadius: 12, padding: 14, borderLeftWidth: 3, ...shadows.card },
   taskTitle: { fontSize: 14, fontWeight: "600", color: colors.text },
   empty: { fontSize: 13, color: colors.textLight, textAlign: "center", paddingVertical: 20 },
   actions: { flexDirection: "row", gap: 12, marginBottom: 20 },
   btn: { flex: 1, borderRadius: 14, paddingVertical: 16, alignItems: "center", ...shadows.card },
   btnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
 });
