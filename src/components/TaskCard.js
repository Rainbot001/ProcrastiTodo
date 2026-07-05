import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, Image } from 'react-native';
import { colors, shadows } from '../theme';
import { formatCountdown, formatDate } from '../utils/dateUtils';
import SwipeableRow from './SwipeableRow';

var URGENT = 4*60*60*1000;
var DOWN = '▼';
var RIGHT = '▶';
var CHECK = '✓';

export default React.memo(function({ task, onToggle, onDelete }) {
  var [timeLeft, setTimeLeft] = useState(formatCountdown(task.dueDate));
  var [expanded, setExpanded] = useState(false);
  var scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    var t = setInterval(() => setTimeLeft(formatCountdown(task.dueDate)), 60000);
    return () => clearInterval(t);
  }, [task.dueDate]);

  var isUrgent = !task.completed && new Date(task.dueDate)-new Date() < URGENT && new Date(task.dueDate)-new Date() > 0;
  var hasNote = task.note || task.imageUri;

  var handleToggle = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.95, duration: 80, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();
    onToggle(task.id);
  };

  return (
    <SwipeableRow onDelete={() => onDelete(task.id)} style={[shadows.card, {marginHorizontal:16,marginBottom:12}]}>
      <Animated.View style={[s.card, shadows.card, { transform: [{ scale: scaleAnim }] }]}>
        <TouchableOpacity onPress={handleToggle} style={s.chkArea} activeOpacity={0.7}>
          <View style={[s.chk, task.completed && s.chkDone]}>
            {task.completed && <Text style={s.cm}>{CHECK}</Text>}
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={s.body} onPress={() => hasNote && setExpanded(!expanded)} activeOpacity={hasNote ? 0.7 : 1}>
          <View style={s.titleRow}>
            <Text style={[s.title, task.completed && s.titleDone]} numberOfLines={expanded ? 1 : 2}>{task.title}</Text>
            {hasNote && <Text style={s.noteDot}>{expanded ? DOWN : RIGHT}</Text>}
          </View>
          {expanded && hasNote && (
            <View style={s.nc}>
              {task.note ? <Text style={s.nt} numberOfLines={3}>{task.note}</Text> : null}
              {task.imageUri ? <Image source={{uri: task.imageUri}} style={s.ni} /> : null}
            </View>
          )}
          {!task.completed && <Text style={[s.cd, isUrgent && s.cdU]}>{timeLeft}</Text>}
          <Text style={s.dd}>{'截止'} {formatDate(task.dueDate)}</Text>
        </TouchableOpacity>
      </Animated.View>
    </SwipeableRow>
  );
});

var s = StyleSheet.create({
  card:{flexDirection:'row',alignItems:'center',backgroundColor:colors.card,padding:16,borderWidth:1,borderColor:colors.border},
  chkArea:{paddingRight:12},
  chk:{width:26,height:26,borderRadius:13,borderWidth:2,borderColor:colors.primary,alignItems:'center',justifyContent:'center'},
  chkDone:{backgroundColor:colors.success,borderColor:colors.success},
  cm:{color:'#fff',fontSize:14,fontWeight:'bold'},
  body:{flex:1},
  titleRow:{flexDirection:'row',alignItems:'center'},
  title:{fontSize:16,fontWeight:'600',color:colors.text,marginBottom:4,flex:1},
  titleDone:{textDecorationLine:'line-through',color:colors.textLight},
  noteDot:{fontSize:12,color:colors.textLight,marginLeft:6},
  nc:{backgroundColor:colors.background,borderRadius:8,padding:10,marginBottom:6,marginTop:2},
  nt:{fontSize:13,color:colors.textSecondary,lineHeight:18},
  ni:{width:'100%',height:120,borderRadius:6,marginTop:6,backgroundColor:colors.border},
  cd:{fontSize:13,color:colors.secondary,fontWeight:'500',marginBottom:2},
  cdU:{color:colors.danger,fontWeight:'700'},
  dd:{fontSize:12,color:colors.textSecondary},
});