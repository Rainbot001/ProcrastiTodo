import React, { useState, useEffect, useMemo } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Modal, ScrollView, Image, Alert } from "react-native";
import { colors, shadows } from "../theme";
import WheelPicker from "./WheelPicker";
import * as ImagePicker from "expo-image-picker";

function nowDate() { var d=new Date(); d.setSeconds(0,0); return d; }
function isToday(d) { var n=new Date(); return d.getFullYear()===n.getFullYear()&&d.getMonth()===n.getMonth()&&d.getDate()===n.getDate(); }

export default function({ visible, onClose, onAdd }) {
  var [title, setTitle] = useState("");
  var [note, setNote] = useState("");
  var [imageUri, setImageUri] = useState(null);
  var [dueDate, setDueDate] = useState(nowDate);

  useEffect(() => { if (visible) { setTitle(""); setNote(""); setImageUri(null); setDueDate(nowDate()); } }, [visible]);

  var h = () => {
    if (!title.trim()) return;
    onAdd({ id:Date.now()+Math.random().toString(36).slice(2,6), title:title.trim(), note:note.trim(), imageUri, dueDate:dueDate.toISOString(), completed:false, createdAt:new Date().toISOString() });
    onClose();
  };

  var pick = async () => {
    try {
      var perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) { Alert.alert("权限","需要相册权限"); return; }
      var r = await ImagePicker.launchImageLibraryAsync({ mediaTypes:ImagePicker.MediaTypeOptions.Images, quality:0.8 });
      if (!r.canceled) setImageUri(r.assets[0].uri);
    } catch(e) { Alert.alert("错误",e.message); }
  };
  var shoot = async () => {
    try {
      var perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) { Alert.alert("权限","需要相机权限"); return; }
      var r = await ImagePicker.launchCameraAsync({ quality:0.8 });
      if (!r.canceled) setImageUri(r.assets[0].uri);
    } catch(e) { Alert.alert("错误",e.message); }
  };

  var y = dueDate.getFullYear(), mo = dueDate.getMonth()+1, dd = dueDate.getDate(), hh = dueDate.getHours(), mm = dueDate.getMinutes();
  var now = useMemo(() => new Date(), []);
  var today = isToday(dueDate);

  // Only allow future times (with 30s buffer)
  var guard = (x) => { if (x.getTime() > Date.now() - 30000) setDueDate(x); };
  var setYear = (v) => { var x=new Date(dueDate); x.setFullYear(v); guard(x); };
  var setMonth = (v) => { var x=new Date(dueDate); x.setMonth(v-1); guard(x); };
  var setDay = (v) => { var x=new Date(dueDate); x.setDate(v); guard(x); };
  var setHour = (v) => { var x=new Date(dueDate); x.setHours(v); guard(x); };
  var setMinute = (v) => { var x=new Date(dueDate); x.setMinutes(v); guard(x); };

  var nowY = new Date().getFullYear(); var years = Array.from({length:10},(_,i)=>nowY+i);
  var curM = new Date().getMonth()+1; var months = today && y===nowY ? Array.from({length:12-curM+1},(_,i)=>curM+i) : Array.from({length:12},(_,i)=>i+1);
  var maxD = new Date(y,mo,0).getDate(); var curD = new Date().getDate(); var days = today && y===nowY && mo===curM ? Array.from({length:maxD-curD+1},(_,i)=>curD+i) : Array.from({length:maxD},(_,i)=>i+1);

  // Filter hours/minutes: only show future times when today is selected
  var hours = useMemo(() => {
    if (!today) return Array.from({length:24},(_,i)=>i);
    var cur = new Date().getHours();
    return Array.from({length:24-cur},(_,i)=>cur+i);
  }, [today]);

  var minutes = useMemo(() => {
    if (!today) return Array.from({length:60},(_,i)=>i);
    if (hh > new Date().getHours()) return Array.from({length:60},(_,i)=>i);
    var cur = new Date().getMinutes();
    var list = Array.from({length:60-cur},(_,i)=>cur+i);
    // Ensure minutes have at least 1 value
    if (list.length === 0) list = [cur];
    return list;
  }, [today, hh]);

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={st.overlay}>
        <View style={[st.modal, shadows.card]}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={st.header}>{'⚡ 新建任务'}</Text>

            <Text style={st.label}>{'任务内容'}</Text>
            <TextInput style={st.input} placeholder={'输入你要做的事情...'} placeholderTextColor={colors.textLight} value={title} onChangeText={setTitle} autoFocus multiline />

            <Text style={st.label}>{'备注'}</Text>
            <TextInput style={[st.input,{minHeight:60}]} placeholder={'添加备注文字...'} placeholderTextColor={colors.textLight} value={note} onChangeText={setNote} multiline />

            <View style={st.imgRow}>
              <TouchableOpacity style={st.imgBtn} onPress={pick}><Text style={st.imgBtnTxt}>{'🖼 相册'}</Text></TouchableOpacity>
              <TouchableOpacity style={st.imgBtn} onPress={shoot}><Text style={st.imgBtnTxt}>{'📷 拍照'}</Text></TouchableOpacity>
            </View>
            {imageUri && (
              <View style={st.prevRow}>
                <Image source={{uri:imageUri}} style={st.prev} />
                <TouchableOpacity onPress={()=>setImageUri(null)}><Text style={st.rmImg}>{'✕ 删除图片'}</Text></TouchableOpacity>
              </View>
            )}

            <Text style={st.label}>{'截止日期'}</Text>
            <View style={st.dateContainer}>
              <View style={st.dateRow}>
                <WheelPicker values={years} selectedValue={y} onValueChange={setYear} label={'年'} />
                <Text style={st.sep}>/</Text>
                <WheelPicker values={months} selectedValue={mo} onValueChange={setMonth} label={'月'} />
                <Text style={st.sep}>/</Text>
                <WheelPicker values={days} selectedValue={dd} onValueChange={setDay} label={'日'} />
              </View>
              <View style={st.timeRow}>
                <WheelPicker values={hours} selectedValue={hh} onValueChange={setHour} label={'时'} />
                <Text style={st.sep}>:</Text>
                <WheelPicker values={minutes} selectedValue={mm} onValueChange={setMinute} label={'分'} />
              </View>
            </View>

            <View style={st.btns}>
              <TouchableOpacity style={st.cl} onPress={onClose}><Text style={st.clTxt}>{'取消'}</Text></TouchableOpacity>
              <TouchableOpacity style={[st.ok, !title.trim()&&st.okD]} onPress={h} disabled={!title.trim()}><Text style={st.okTxt}>{'添加任务'}</Text></TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

var st = StyleSheet.create({
  overlay:{flex:1,justifyContent:"flex-end",backgroundColor:colors.overlay},
  modal:{backgroundColor:colors.card,borderTopLeftRadius:24,borderTopRightRadius:24,paddingHorizontal:24,paddingTop:20,paddingBottom:40,maxHeight:"90%"},
  header:{fontSize:20,fontWeight:"700",color:colors.text,marginBottom:20,textAlign:"center"},
  label:{fontSize:14,fontWeight:"600",color:colors.textSecondary,marginBottom:8},
  input:{borderWidth:1,borderColor:colors.border,borderRadius:12,paddingHorizontal:14,paddingVertical:12,fontSize:16,color:colors.text,backgroundColor:colors.background,minHeight:48,marginBottom:16},
  imgRow:{flexDirection:"row",gap:10,marginBottom:12},
  imgBtn:{flex:1,paddingVertical:10,borderRadius:10,borderWidth:1,borderColor:colors.border,alignItems:"center",backgroundColor:colors.background},
  imgBtnTxt:{fontSize:14,color:colors.text,fontWeight:"600"},
  prevRow:{flexDirection:"row",alignItems:"center",gap:12,marginBottom:16},
  prev:{width:60,height:60,borderRadius:8,backgroundColor:colors.border},
  rmImg:{fontSize:13,color:colors.danger,fontWeight:"600"},
  dateContainer:{alignItems:"center",marginBottom:12},
  dateRow:{flexDirection:"row",alignItems:"center",justifyContent:"center",marginBottom:4},
  timeRow:{flexDirection:"row",alignItems:"center",justifyContent:"center"},
  sep:{fontSize:20,fontWeight:"700",color:colors.textSecondary,marginHorizontal:2,marginTop:14},
  btns:{flexDirection:"row",gap:12,marginTop:8},
  cl:{flex:1,paddingVertical:14,borderRadius:12,borderWidth:1,borderColor:colors.border,alignItems:"center"},
  clTxt:{fontSize:16,color:colors.textSecondary,fontWeight:"600"},
  ok:{flex:2,paddingVertical:14,borderRadius:12,backgroundColor:colors.primary,alignItems:"center"},
  okD:{opacity:0.5},
  okTxt:{fontSize:16,color:"#fff",fontWeight:"700"},
});