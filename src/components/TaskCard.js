 import React, { useState, useEffect, useRef } from 'react';
 import { View, Text, TouchableOpacity, StyleSheet, Animated, Image } from 'react-native';
 import { colors, shadows } from '../theme';
 import { formatCountdown, formatDate } from '../utils/dateUtils';
 import SwipeableRow from './SwipeableRow';
 var H = null; try { H = require("expo-haptics"); } catch(e) {}
 var URGENT = 4*60*60*1000;
 var DOWN = '\u25BC'; var RIGHT = '\u25B6'; var CHECK = '\u2713';
 export default React.memo(function({ task, onToggle, onDelete, onPin, onUnpin }) {
   var [timeLeft, setTimeLeft] = useState(formatCountdown(task.dueDate));
   var [expanded, setExpanded] = useState(false);
   var [showCompleted, setShowCompleted] = useState(false);
   var scaleAnim = useRef(new Animated.Value(1)).current;
   var fadeAnim = useRef(new Animated.Value(1)).current;
   useEffect(function() {
     var t = setInterval(function() { setTimeLeft(formatCountdown(task.dueDate)); }, 60000);
     return function() { clearInterval(t); };
   }, [task.dueDate]);
   var isUrgent = !task.completed && new Date(task.dueDate)-new Date() < URGENT && new Date(task.dueDate)-new Date() > 0;
   var hasNote = task.note || task.imageUri;
   var handleToggle = function() {
     if (task.completed) return;
     if (H) H.notificationAsync(H.NotificationFeedbackType.Success).catch(function(){});
     Animated.sequence([
       Animated.timing(scaleAnim, { toValue: 0.95, duration: 80, useNativeDriver: true }),
       Animated.timing(scaleAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
     ]).start(function() {
       setShowCompleted(true);
       setTimeout(function() {
         Animated.parallel([
           Animated.timing(scaleAnim, { toValue: 0.85, duration: 200, useNativeDriver: true }),
           Animated.timing(fadeAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
         ]).start(function() { onToggle(task.id); });
       }, 1000);
     });
   };
   return (
     <SwipeableRow onDelete={function(){ onDelete(task.id); }} onPin={function(){ task.pinned ? (onUnpin && onUnpin(task.id)) : (onPin && onPin(task.id)); }} isPinned={task.pinned} style={[shadows.card, { marginHorizontal: 16, marginBottom: 12 }]}>
       <Animated.View style={[s.card, shadows.card, { transform: [{ scale: scaleAnim }], opacity: fadeAnim }, showCompleted && s.cardCompleted]}>
         <TouchableOpacity onPress={handleToggle} style={s.chkArea} activeOpacity={0.7}>
           <View style={[s.chk, (task.completed || showCompleted) && s.chkDone]}>
             {(task.completed || showCompleted) && <Text style={s.cm}>{CHECK}</Text>}
           </View>
         </TouchableOpacity>
         <TouchableOpacity style={s.body} onPress={function() { hasNote && setExpanded(!expanded); }} activeOpacity={hasNote ? 0.7 : 1}>
           <View style={s.titleRow}>
             {task.pinned && <Text style={s.pinBadge}>{"\uD83D\uDCCC"}</Text>}
             <Text style={[s.title, (task.completed || showCompleted) && s.titleDone]} numberOfLines={expanded ? 1 : 2}>{task.title}</Text>
             {hasNote && <Text style={s.noteDot}>{expanded ? DOWN : RIGHT}</Text>}
           </View>
           {showCompleted && <Text style={s.completedLabel}>{"\u2705 \u5DF2\u5B8C\u6210"}</Text>}
           {expanded && hasNote && (
             <View style={s.nc}>
               {task.note ? <Text style={s.nt} numberOfLines={3}>{task.note}</Text> : null}
               {task.imageUri ? <Image source={{uri: task.imageUri}} style={s.ni} /> : null}
             </View>
           )}
           {!task.completed && !showCompleted && <Text style={[s.cd, isUrgent && s.cdU]}>{timeLeft}</Text>}
           <Text style={s.dd}>{"\u622A\u6B62 "}{formatDate(task.dueDate)}</Text>
         </TouchableOpacity>
       </Animated.View>
     </SwipeableRow>
   );
 });
 var s = StyleSheet.create({
   card:{flexDirection:'row',alignItems:'center',backgroundColor:colors.card,padding:16,borderWidth:1,borderColor:colors.border},
   cardCompleted:{backgroundColor:'#F0FDF4',borderColor:'#BBF7D0'},
   chkArea:{paddingRight:12},
   chk:{width:26,height:26,borderRadius:13,borderWidth:2,borderColor:colors.primary,alignItems:'center',justifyContent:'center'},
   chkDone:{backgroundColor:colors.success,borderColor:colors.success},
   cm:{color:'#fff',fontSize:14,fontWeight:'bold'},
   body:{flex:1},
   titleRow:{flexDirection:'row',alignItems:'center'},
   title:{fontSize:16,fontWeight:'600',color:colors.text,marginBottom:4,flex:1},
   titleDone:{textDecorationLine:'line-through',color:colors.textLight},
   pinBadge:{fontSize:14,marginRight:4},
   completedLabel:{fontSize:13,color:'#10B981',fontWeight:'700',marginBottom:4},
   noteDot:{fontSize:12,color:colors.textLight,marginLeft:6},
   nc:{backgroundColor:colors.background,borderRadius:8,padding:10,marginBottom:6,marginTop:2},
   nt:{fontSize:13,color:colors.textSecondary,lineHeight:18},
   ni:{width:'100%',height:120,borderRadius:6,marginTop:6,backgroundColor:colors.border},
   cd:{fontSize:13,color:colors.secondary,fontWeight:'500',marginBottom:2},
   cdU:{color:colors.danger,fontWeight:'700'},
   dd:{fontSize:12,color:colors.textSecondary},
 });
