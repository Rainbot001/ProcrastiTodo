import React, { useRef } from "react";
import { View, Text, Animated, PanResponder, StyleSheet, TouchableOpacity } from "react-native";
import { colors } from "../theme";

var BW = 80;
var SNAP = -45;

export default function({ onDelete, children, style }) {
  var dx = useRef(new Animated.Value(0)).current;
  var open = useRef(false);

  var close = (cb) => {
    open.current = false;
    Animated.spring(dx, {
      toValue: 0, useNativeDriver: true,
      stiffness: 400, damping: 38, mass: 0.35,
    }).start(cb);
  };

  var snapOpen = () => {
    open.current = true;
    Animated.spring(dx, {
      toValue: -BW, useNativeDriver: true,
      stiffness: 350, damping: 30, mass: 0.25,
    }).start();
  };

  var pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => false,
    onMoveShouldSetPanResponder: (_, g) =>
      Math.abs(g.dx) > 6 && Math.abs(g.dx) > Math.abs(g.dy) * 2,
    onPanResponderGrant: () => {
      dx.setValue(open.current ? -BW : 0);
    },
    onPanResponderMove: (_, g) => {
      var raw = (open.current ? -BW : 0) + g.dx;
      if (raw < -BW) {
        dx.setValue(-BW + (raw + BW) * 0.08);
      } else if (raw > 0) {
        dx.setValue(raw * 0.12);
      } else {
        dx.setValue(raw);
      }
    },
    onPanResponderRelease: (_, g) => {
      var raw = (open.current ? -BW : 0) + g.dx;
      var vx = g.vx;
      if (vx < -0.3 && !open.current) snapOpen();
      else if (vx > 0.3 && open.current) close();
      else if (raw < SNAP && !open.current) snapOpen();
      else if (raw > -BW + 30 && open.current) close();
      else if (open.current) snapOpen();
      else close();
    },
  })).current;

  var doDelete = () => {
    Animated.timing(dx, {
      toValue: -500, duration: 260, useNativeDriver: true,
    }).start(() => {
      onDelete && onDelete();
      dx.setValue(0);
      open.current = false;
    });
  };

  return (
    <View style={[{ borderRadius: 16, backgroundColor: colors.card }, style]}>
      <View style={s.clip}>
        <TouchableOpacity style={s.btn} onPress={doDelete} activeOpacity={0.85}>
          <Text style={s.txt}>删除</Text>
        </TouchableOpacity>
        <Animated.View style={{ backgroundColor: colors.card, transform: [{ translateX: dx }] }} {...pan.panHandlers}>
          {children}
        </Animated.View>
      </View>
    </View>
  );
}

var s = StyleSheet.create({
  clip: { borderRadius: 16, overflow: 'hidden', backgroundColor: colors.card },
  btn: {
    position: 'absolute', right: 0, width: BW, top: 0, bottom: 0,
    backgroundColor: colors.danger,
    justifyContent: 'center', alignItems: 'center',
  },
  
  txt: { color: '#fff', fontSize: 15, fontWeight: '700' },
});

