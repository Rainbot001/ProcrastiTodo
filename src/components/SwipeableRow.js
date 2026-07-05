 import React, { useRef } from "react";
 import { View, Text, Animated, PanResponder, StyleSheet, TouchableOpacity } from "react-native";
 import { colors } from "../theme";
 var H = null; try { H = require("expo-haptics"); } catch(e) {}
 var BW = 80;
 var SNAP = 40;
 export default function({ onDelete, onPin, children, style, isPinned, deleteOnly }) {
   var dx = useRef(new Animated.Value(0)).current;
   var open = useRef(false);
   var side = useRef(null);
   var close = function(cb) {
     open.current = false; side.current = null;
     Animated.spring(dx, { toValue: 0, useNativeDriver: true, stiffness: 300, damping: 25, mass: 0.3, restSpeedThreshold: 0.5, restDisplacementThreshold: 0.01 }).start(cb);
   };
   var snapL = function() {
     open.current = true; side.current = "left";
     Animated.spring(dx, { toValue: BW, useNativeDriver: true, stiffness: 300, damping: 25, mass: 0.3, restSpeedThreshold: 0.5, restDisplacementThreshold: 0.01 }).start();
   };
   var snapR = function() {
     open.current = true; side.current = "right";
     Animated.spring(dx, { toValue: -BW, useNativeDriver: true, stiffness: 300, damping: 25, mass: 0.3, restSpeedThreshold: 0.5, restDisplacementThreshold: 0.01 }).start();
   };
   var pan = useRef(PanResponder.create({
     onStartShouldSetPanResponder: function() { return true; },
     onMoveShouldSetPanResponder: function(_, g) { return Math.abs(g.dx) > 3 && Math.abs(g.dx) > Math.abs(g.dy); },
     onPanResponderGrant: function() {
       if (open.current && side.current === "left") dx.setValue(BW);
       else if (open.current && side.current === "right") dx.setValue(-BW);
       else dx.setValue(0);
     },
     onPanResponderMove: function(_, g) {
       var b = 0;
       if (open.current && side.current === "left") b = BW;
       else if (open.current && side.current === "right") b = -BW;
       var raw = b + g.dx;
       if (deleteOnly) {
         if (raw > 0) dx.setValue(0);
         else if (raw < -BW) dx.setValue(-BW + (raw + BW) * 0.05);
         else dx.setValue(raw);
       } else {
         if (raw > BW) dx.setValue(BW + (raw - BW) * 0.05);
         else if (raw < -BW) dx.setValue(-BW + (raw + BW) * 0.05);
         else dx.setValue(raw);
       }
     },
     onPanResponderRelease: function(_, g) {
       var b = 0;
       if (open.current && side.current === "left") b = BW;
       else if (open.current && side.current === "right") b = -BW;
       var raw = b + g.dx;
       if (deleteOnly) {
         if (raw < -SNAP && !open.current) { snapR(); if (H) H.impactAsync(H.ImpactFeedbackStyle.Light).catch(function(){}); }
         else if (raw > -BW + 30 && open.current && side.current === "right") close();
         else if (open.current) snapR();
         else close();
       } else {
         if (raw > SNAP && !open.current) { snapL(); if (H) H.impactAsync(H.ImpactFeedbackStyle.Light).catch(function(){}); }
         else if (raw < -SNAP && !open.current) { snapR(); if (H) H.impactAsync(H.ImpactFeedbackStyle.Light).catch(function(){}); }
         else if (raw > BW - 30 && open.current && side.current === "left") close();
         else if (raw < -BW + 30 && open.current && side.current === "right") close();
         else if (open.current) side.current === "left" ? snapL() : snapR();
         else close();
       }
     },
   })).current;
   var doDelete = function() {
     if (H) H.notificationAsync(H.NotificationFeedbackType.Success).catch(function(){});
     Animated.timing(dx, { toValue: -500, duration: 200, useNativeDriver: true }).start(function() {
       onDelete && onDelete(); dx.setValue(0); open.current = false; side.current = null;
     });
   };
   var doPin = function() {
     if (H) H.notificationAsync(H.NotificationFeedbackType.Success).catch(function(){});
     Animated.spring(dx, { toValue: 0, useNativeDriver: true, stiffness: 300, damping: 25, mass: 0.3 }).start(function() {
       onPin && onPin();
     });
     open.current = false; side.current = null;
   };
   var pO = dx.interpolate({ inputRange: [0, BW], outputRange: [0, 1], extrapolate: "clamp" });
   var pS = dx.interpolate({ inputRange: [BW*0.5, BW], outputRange: [1, 1.1], extrapolate: "clamp" });
   var dO = dx.interpolate({ inputRange: [-BW, 0], outputRange: [1, 0], extrapolate: "clamp" });
   var dS = dx.interpolate({ inputRange: [-BW, -BW*0.5], outputRange: [1.1, 1], extrapolate: "clamp" });
   return (
     <View style={[{ borderRadius: 16, backgroundColor: colors.card }, style]}>
       <View style={s.clip}>
         {!deleteOnly && (<TouchableOpacity style={[s.btn, s.btnPin, { left: 0 }]} onPress={doPin} activeOpacity={0.85}>
           <Animated.View style={[s.btnInner, { opacity: pO, transform: [{ scale: pS }] }]}>
             <Text style={s.icon}>{isPinned ? "\uD83D\uDCCC" : "\uD83D\uDCCD"}</Text>
             <Text style={s.txt}>{isPinned ? "\u53D6\u6D88\u7F6E\u9876" : "\u7F6E\u9876"}</Text>
           </Animated.View>
         </TouchableOpacity>)}
         <TouchableOpacity style={[s.btn, s.btnDel, { right: 0 }]} onPress={doDelete} activeOpacity={0.85}>
           <Animated.View style={[s.btnInner, { opacity: dO, transform: [{ scale: dS }] }]}>
             <Text style={s.icon}>{"\uD83D\uDDD1\uFE0F"}</Text>
             <Text style={s.txt}>{"\u5220\u9664"}</Text>
           </Animated.View>
         </TouchableOpacity>
         <Animated.View style={{ backgroundColor: colors.card, transform: [{ translateX: dx }] }} {...pan.panHandlers}>
           {children}
         </Animated.View>
       </View>
     </View>
   );
 }
 var s = StyleSheet.create({
   clip: { borderRadius: 16, overflow: "hidden", backgroundColor: colors.card },
   btn: { position: "absolute", top: 0, bottom: 0, width: BW, justifyContent: "center", alignItems: "center" },
   btnPin: { backgroundColor: "#F59E0B" },
   btnDel: { backgroundColor: colors.danger },
   btnInner: { alignItems: "center" },
   icon: { fontSize: 22 },
   txt: { color: "#fff", fontSize: 12, fontWeight: "700", marginTop: 2 },
 });
