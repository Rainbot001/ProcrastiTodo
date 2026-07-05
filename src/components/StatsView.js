import React, { useMemo, useState, useCallback } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, Alert } from "react-native";
import { colors, shadows } from "../theme";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

var T = [{k:"day",l:"\u65e5"},{k:"month",l:"\u6708"},{k:"year",l:"\u5e74"}];
var CHECK = "\u2713"; var CROSS = "\u2717"; var FLAG = "\u2691"; var CIRC = "\u25cf";

export default function({ allTasks=[], deletedTasks=[], abandonedTasks=[], onDeleteTask, onDeleteDeleted, onDeleteAbandoned, onRemoveTask }) {
  var [tab, setTab] = useState("day");
  var [mode, setMode] = useState("active");
  var [expanded, setExpanded] = useState({});

  var grp = (tasks, unit) => {
    var g = {};
    (tasks||[]).forEach(t => {
      var d = new Date(t.completedAt || t.createdAt || t.dueDate || t.deletedAt || t.abandonedAt);
      var k = unit==="year" ? String(d.getFullYear()) : unit==="month" ? d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0") : d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
      if (!g[k]) g[k] = []; g[k].push(t);
    });
    return Object.entries(g).sort((a,b)=>b[0].localeCompare(a[0]));
  };

  var fmt = (k) => {
    if (tab==="year") return k+"\u5e74";
    var p = k.split("-");
    return tab==="month" ? p[0]+"\u5e74"+p[1]+"\u6708" : p[0]+"\u5e74"+p[1]+"\u6708"+p[2]+"\u65e5";
  };

  // For active mode: completed tasks include hidden ones (deleted after completion)
  var activeStats = useMemo(() => {
    var done = allTasks.filter(t => t.completed);
    var todo = allTasks.filter(t => !t.completed && !t.hidden);
    return { doneG:grp(done,tab), todoG:grp(todo,tab), doneCount:done.length, todoCount:todo.length };
  }, [allTasks, tab]);

  var overdueG = useMemo(() => grp(deletedTasks, tab), [deletedTasks, tab]);
  var abandonedG = useMemo(() => grp(abandonedTasks, tab), [abandonedTasks, tab]);

  var groups = useMemo(() => {
    if (mode === "overdue") return overdueG;
    if (mode === "abandoned") return abandonedG;
    var m = [...activeStats.doneG, ...activeStats.todoG].reduce((acc,[k,t]) => { var e=acc.find(([kk])=>kk===k); if(e) e[1]=[...e[1],...t]; else acc.push([k,t]); return acc; }, []);
    return m.sort((a,b)=>b[0].localeCompare(a[0]));
  }, [activeStats, overdueG, abandonedG, mode]);

  var toggleExpand = useCallback((id) => { setExpanded(p => ({...p, [id]: !p[id]})); }, []);

  var renderGroup = ({item}) => {
    var [key, tasks] = item;
    return (
      <View style={st.group}>
        <View style={st.gh}><Text style={st.gt}>{fmt(key)}</Text></View>
        {tasks.map(t => (
          <View key={t.id} style={[st.card, shadows.card, {marginBottom:8}]}>
            <TouchableOpacity style={[st.card, shadows.card]} onPress={()=>toggleExpand(t.id)} activeOpacity={0.7}>
              <View style={st.cardTop}>
                <Text style={[st.cardTitle, t.completed&&st.done]} numberOfLines={expanded[t.id]?0:1}>{t.title}</Text>
              </View>
              {expanded[t.id] && (
                <View style={st.cardBody}>
                  {t.note ? <Text style={st.note}>{t.note}</Text> : null}
                  {t.imageUri ? <Image source={{uri:t.imageUri}} style={st.img} /> : null}
                  <Text style={st.meta}>{"\u622a\u6b62\uff1a"} {new Date(t.dueDate).toLocaleString('zh-CN')}</Text>
                  {t.completedAt && <Text style={st.meta}>{"\u2713 \u5df2\u5b8c\u6210 "} {new Date(t.completedAt).toLocaleString('zh-CN')}</Text>}
                  {t.deletedAt && <Text style={st.meta}>{"\u2717 \u5df2\u8fc7\u671f "} {new Date(t.deletedAt).toLocaleString('zh-CN')}</Text>}
                  {t.abandonedAt && <Text style={st.meta}>{"\u2691 \u5df2\u653e\u5f03 "} {new Date(t.abandonedAt).toLocaleString('zh-CN')}</Text>}
                </View>
              )}
            </TouchableOpacity>
          </View>
        ))}
      </View>
    );
  };

  var exportPDF = async () => {
    try {
      var all = [...allTasks,...deletedTasks,...abandonedTasks];
      if (all.length === 0) { Alert.alert("\u63d0\u793a","\u6ca1\u6709\u6570\u636e\u53ef\u5bfc\u51fa"); return; }
      var rows = all.map(t => {
        var status = t.completed ? CHECK+" \u5df2\u5b8c\u6210" : t.autoDeleted ? CROSS+" \u5df2\u8fc7\u671f" : t.abandonedAt ? FLAG+" \u5df2\u653e\u5f03" : CIRC+" \u8fdb\u884c\u4e2d";
        var time = new Date(t.dueDate).toLocaleString('zh-CN');
        var noteHtml = t.note ? '<p><strong>\u5907\u6ce8\uff1a</strong>'+t.note+'</p>' : '';
        return '<div style="border:1px solid #ddd;border-radius:8px;padding:12px;margin-bottom:10px"><h3 style="margin:0 0 6px">'+t.title+'</h3><p style="margin:2px 0;color:#666">'+status+' | \u622a\u6b62\uff1a'+time+'</p>'+noteHtml+'</div>';
      }).join('');
      var html = '<html><meta charset="utf-8"><title>\u5bfc\u51fa</title><body>'+
        '<h1 style="color:#FF6B35">ProcrastiTodo \u4efb\u52a1\u6570\u636e</h1>'+
        '<p>\u5bfc\u51fa\u65f6\u95f4\uff1a'+new Date().toLocaleString('zh-CN')+'</p>'+
        '<p>\u603b\u8ba1\uff1a'+all.length+' \u9879\uff08'+(allTasks.filter(t=>t.completed).length)+' \u5df2\u5b8c\u6210\uff0c'+(deletedTasks.length)+' \u5df2\u8fc7\u671f\uff0c'+(abandonedTasks.length)+' \u5df2\u653e\u5f03\uff09</p>'+
        rows+'</body></html>';
      var { uri } = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType:'application/pdf', dialogTitle:'\u5bfc\u51fa\u4efb\u52a1\u6570\u636e' });
      } else { Alert.alert("\u5bfc\u51fa\u6210\u529f","PDF: "+uri); }
    } catch(e) { Alert.alert("\u5bfc\u51fa\u5931\u8d25",e.message); }
  };

  var emptyMsg = mode==="active" ? "\u6682\u65e0\u6570\u636e" : mode==="overdue" ? "\u6682\u65e0\u8fc7\u671f\u8bb0\u5f55" : "\u6682\u65e0\u653e\u5f03\u8bb0\u5f55";
  var emptyIcon = mode==="active" ? "\uD83D\uDCF3" : mode==="overdue" ? "\uD83D\uDECF" : "\u2691";

  return (
    <View style={st.c}>
      <View style={st.sr}>
        <TouchableOpacity style={[st.sc,mode==="active"&&{borderColor:colors.primary}]} onPress={()=>setMode("active")}>
          <Text style={[st.sn,{color:colors.primary}]}>{activeStats.doneCount+activeStats.todoCount}</Text>
          <Text style={st.sl}>{activeStats.doneCount+"/"+(activeStats.doneCount+activeStats.todoCount)}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[st.sc,mode==="overdue"&&{borderColor:colors.danger}]} onPress={()=>setMode("overdue")}>
          <Text style={[st.sn,{color:colors.textLight}]}>{deletedTasks.length}</Text>
          <Text style={[st.sl,mode==="overdue"&&{color:colors.danger}]}>{"\u5df2\u8fc7\u671f"}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[st.sc,mode==="abandoned"&&{borderColor:colors.warning}]} onPress={()=>setMode("abandoned")}>
          <Text style={[st.sn,{color:colors.textLight}]}>{abandonedTasks.length}</Text>
          <Text style={[st.sl,mode==="abandoned"&&{color:colors.warning}]}>{"\u5df2\u653e\u5f03"}</Text>
        </TouchableOpacity>
      </View>

      {mode==="active" && (
        <View style={st.tr}>
          {T.map(t2 => (
            <TouchableOpacity key={t2.k} style={[st.tb, tab===t2.k&&st.tbA]} onPress={()=>setTab(t2.k)}>
              <Text style={[st.tbt, tab===t2.k&&st.tbtA]}>{t2.l}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {groups.length===0 ? (
        <View style={st.em}><Text style={{fontSize:48,marginBottom:12}}>{emptyIcon}</Text><Text style={{fontSize:18,fontWeight:"700",color:colors.text,marginBottom:4}}>{emptyMsg}</Text></View>
      ) : (
        <FlatList data={groups} renderItem={renderGroup} keyExtractor={item=>item[0]} showsVerticalScrollIndicator={false} contentContainerStyle={st.list} />
      )}

      <TouchableOpacity style={st.exportBtn} onPress={exportPDF}>
        <Text style={st.exportText}>{"\uD83D\uDCEB \u5bfc\u51fa PDF"}</Text>
      </TouchableOpacity>
    </View>
  );
}

var st = StyleSheet.create({
  c:{flex:1,paddingHorizontal:16},
  sr:{flexDirection:"row",gap:8,marginBottom:8,paddingTop:8},
  sc:{flex:1,backgroundColor:colors.card,borderRadius:14,padding:14,alignItems:"center",borderWidth:1,borderColor:colors.border},
  sn:{fontSize:24,fontWeight:"800"},
  sl:{fontSize:12,color:colors.textSecondary,marginTop:2,fontWeight:"600"},
  tr:{flexDirection:"row",backgroundColor:colors.border,borderRadius:10,padding:2,marginBottom:12},
  tb:{flex:1,paddingVertical:8,borderRadius:8,alignItems:"center"},
  tbt:{fontSize:14,fontWeight:"600",color:colors.textLight},
  tbtA:{color:colors.primary},
  group:{marginBottom:16},
  gh:{paddingVertical:6,paddingHorizontal:4},
  gt:{fontSize:15,fontWeight:"700",color:colors.text},
  card:{backgroundColor:colors.card,borderWidth:1,borderColor:colors.border,padding:14},
  cardTop:{flexDirection:"row",justifyContent:"space-between",alignItems:"center"},
  cardTitle:{fontSize:15,fontWeight:"600",color:colors.text,flex:1},
  done:{color:colors.textLight,textDecorationLine:"line-through"},
  cardBody:{marginTop:10,borderTopWidth:1,borderTopColor:colors.border,paddingTop:10},
  note:{fontSize:13,color:colors.textSecondary,marginBottom:6,lineHeight:18},
  img:{width:"100%",height:140,borderRadius:8,marginBottom:6,backgroundColor:colors.border},
  meta:{fontSize:11,color:colors.textLight,marginTop:2},
  em:{flex:1,justifyContent:"center",alignItems:"center",paddingBottom:60},
  list:{paddingBottom:60},
  exportBtn:{backgroundColor:colors.secondary,borderRadius:12,paddingVertical:12,alignItems:"center",marginBottom:20},
  exportText:{fontSize:15,color:"#fff",fontWeight:"700"},
});






