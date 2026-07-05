import React, { useRef, useState, useCallback, useEffect } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { colors } from "../theme";

var H = null; try { H = require("expo-haptics"); } catch(e) {}
var IH = 36, VI = 5;

export default React.memo(function({ values, selectedValue, onValueChange, label }) {
  var ref = useRef(null);
  var li = useRef(0);
  var ready = useRef(false);
  var [ci, setCi] = useState(() => Math.max(values.indexOf(selectedValue), 0));

  // Sync scroll position to selectedValue on mount and changes
  useEffect(() => {
    var idx = Math.max(values.indexOf(selectedValue), 0);
    li.current = idx;
    setCi(idx);
    ref.current?.scrollTo({ y: idx * IH, animated: false });
    // Mark ready after first sync (use requestAnimationFrame to let scroll settle)
    requestAnimationFrame(() => { ready.current = true; });
  }, [selectedValue]);

  var os = useCallback((e) => {
    if (!ready.current) return;
    var y = e.nativeEvent.contentOffset.y;
    var idx = Math.round(y / IH);
    var clamped = Math.max(0, Math.min(idx, values.length - 1));
    if (clamped !== li.current) {
      li.current = clamped;
      setCi(clamped);
      onValueChange(values[clamped]);
      if (H) H.impactAsync(H.ImpactFeedbackStyle.Light).catch(()=>{});
    }
  }, [values, onValueChange]);

  var pad = IH * Math.floor(VI / 2);

  return (
    <View style={s.wrapper}>
      <Text style={s.label}>{label}</Text>
      <View style={s.container}>
        <View style={s.indicator} pointerEvents="none" />
        <ScrollView ref={ref} showsVerticalScrollIndicator={false}
          snapToInterval={IH} snapToAlignment="center"
          decelerationRate="fast"
          onScroll={os} scrollEventThrottle={16}>
          <View style={{paddingTop:pad,paddingBottom:pad}}>
            {values.map((val,i) => {
              var dist = Math.abs(i - ci);
              var op = dist===0 ? 1 : dist===1 ? 0.6 : 0.2;
              var sc = dist===0 ? 1.05 : dist===1 ? 0.9 : 0.75;
              return (
                <View key={i} style={s.item}>
                  <Text style={[s.txt,{opacity:op,transform:[{scale:sc}]},dist===0&&s.sel]}>
                    {typeof val === "number" ? String(val).padStart(2,"0") : val}
                  </Text>
                </View>
              );
            })}
          </View>
        </ScrollView>
      </View>
    </View>
  );
});

var s = StyleSheet.create({
  wrapper:{alignItems:"center"},
  label:{fontSize:11,color:colors.textSecondary,marginBottom:2,fontWeight:"600"},
  container:{height:IH*VI,overflow:"hidden",width:56},
  indicator:{position:"absolute",top:IH*2,left:2,right:2,height:IH,backgroundColor:colors.border,borderRadius:8,zIndex:-1},
  item:{height:IH,justifyContent:"center",alignItems:"center"},
  txt:{fontSize:17,fontWeight:"600",color:colors.text},
  sel:{fontWeight:"800",color:colors.primary},
});