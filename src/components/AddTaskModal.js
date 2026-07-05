 import React, { useState, useEffect, useMemo } from "react";
 import { View, Text, TextInput, TouchableOpacity, StyleSheet, Modal, ScrollView, Image, Alert } from "react-native";
 import { colors, shadows } from "../theme";
 import WheelPicker from "./WheelPicker";
 import * as ImagePicker from "expo-image-picker";
 function nowDate() { var d=new Date(); d.setSeconds(0,0); return d; }
 function isToday(d) { var n=new Date(); return d.getFullYear()===n.getFullYear()&&d.getMonth()===n.getMonth()&&d.getDate()===n.getDate(); }
 export default function({ visible, onClose, onAdd }) {
   var [title,setTitle]=useState(""); var [note,setNote]=useState(""); var [imageUri,setImageUri]=useState(null); var [dueDate,setDueDate]=useState(nowDate);
   useEffect(function(){if(visible){setTitle("");setNote("");setImageUri(null);setDueDate(nowDate());}},[visible]);
   var h=function(){if(!title.trim())return;onAdd({id:Date.now()+Math.random().toString(36).slice(2,6),title:title.trim(),note:note.trim(),imageUri,dueDate:dueDate.toISOString(),completed:false,createdAt:new Date().toISOString()});onClose();};
   var pick=async function(){try{var perm=await ImagePicker.requestMediaLibraryPermissionsAsync();if(!perm.granted){Alert.alert("\u6743\u9650","\u9700\u8981\u76F8\u518C\u6743\u9650");return;}var r=await ImagePicker.launchImageLibraryAsync({mediaTypes:ImagePicker.MediaTypeOptions.Images,quality:0.8});if(!r.canceled)setImageUri(r.assets[0].uri);}catch(e){Alert.alert("\u9519\u8BEF",e.message);}};
   var shoot=async function(){try{var perm=await ImagePicker.requestCameraPermissionsAsync();if(!perm.granted){Alert.alert("\u6743\u9650","\u9700\u8981\u76F8\u673A\u6743\u9650");return;}var r=await ImagePicker.launchCameraAsync({quality:0.8});if(!r.canceled)setImageUri(r.assets[0].uri);}catch(e){Alert.alert("\u9519\u8BEF",e.message);}};
   var y=dueDate.getFullYear(),mo=dueDate.getMonth()+1,dd=dueDate.getDate(),hh=dueDate.getHours(),mm=dueDate.getMinutes();
   var now=useMemo(function(){return new Date();},[]); var today=isToday(dueDate);
   var guard=function(x){if(x.getTime()>Date.now()-30000)setDueDate(x);};
   var setYear=function(v){var x=new Date(dueDate);x.setFullYear(v);guard(x);};
   var setMonth=function(v){var x=new Date(dueDate);x.setMonth(v-1);guard(x);};
   var setDay=function(v){var x=new Date(dueDate);x.setDate(v);guard(x);};
   var setHour=function(v){var x=new Date(dueDate);x.setHours(v);guard(x);};
   var setMinute=function(v){var x=new Date(dueDate);x.setMinutes(v);guard(x);};
   var nowY=new Date().getFullYear();var years=Array.from({length:10},function(_,i){return nowY+i;});
   var curM=new Date().getMonth()+1;var months=today&&y===nowY?Array.from({length:12-curM+1},function(_,i){return curM+i;}):Array.from({length:12},function(_,i){return i+1;});
   var maxD=new Date(y,mo,0).getDate();var curD=new Date().getDate();var days=today&&y===nowY&&mo===curM?Array.from({length:maxD-curD+1},function(_,i){return curD+i;}):Array.from({length:maxD},function(_,i){return i+1;});
   var hours=useMemo(function(){if(!today)return Array.from({length:24},function(_,i){return i;});var cur=new Date().getHours();return Array.from({length:24-cur},function(_,i){return cur+i;});},[today]);
   var minutes=useMemo(function(){if(!today)return Array.from({length:60},function(_,i){return i;});if(hh>new Date().getHours())return Array.from({length:60},function(_,i){return i;});var cur=new Date().getMinutes();var list=Array.from({length:60-cur},function(_,i){return cur+i;});if(list.length===0)list=[cur];return list;},[today,hh]);
   return(
     <Modal visible={visible} animationType="slide" transparent>
       <View style={st.overlay}><View style={[st.modal,shadows.card]}><ScrollView showsVerticalScrollIndicator={false}>
         <Text style={st.header}>{"\u26A1 \u65B0\u5EFA\u4EFB\u52A1"}</Text>
         <Text style={st.label}>{"\u4EFB\u52A1\u5185\u5BB9"}</Text>
         <TextInput style={st.input} placeholder={"\u8F93\u5165\u4F60\u8981\u505A\u7684\u4E8B\u60C5..."} placeholderTextColor={colors.textLight} value={title} onChangeText={setTitle} autoFocus multiline />
         <Text style={st.label}>{"\u5907\u6CE8"}</Text>
         <TextInput style={[st.input,{minHeight:60}]} placeholder={"\u6DFB\u52A0\u5907\u6CE8\u6587\u5B57..."} placeholderTextColor={colors.textLight} value={note} onChangeText={setNote} multiline />
         <View style={st.imgRow}>
           <TouchableOpacity style={st.imgBtn} onPress={pick}><Text style={st.imgBtnTxt}>{"\uD83D\uDDBC \u76F8\u518C"}</Text></TouchableOpacity>
           <TouchableOpacity style={st.imgBtn} onPress={shoot}><Text style={st.imgBtnTxt}>{"\uD83D\uDCF7 \u62CD\u7167"}</Text></TouchableOpacity>
         </View>
         {imageUri&&(<View style={st.prevRow}><Image source={{uri:imageUri}} style={st.prev}/><TouchableOpacity onPress={function(){setImageUri(null);}}><Text style={st.rmImg}>{"\u2715 \u5220\u9664\u56FE\u7247"}</Text></TouchableOpacity></View>)}
         <Text style={st.label}>{"\u622A\u6B62\u65E5\u671F"}</Text>
         <View style={st.dateContainer}>
           <View style={st.dateRow}>
             <WheelPicker values={years} selectedValue={y} onValueChange={setYear} label={"\u5E74"} />
             <Text style={st.sep}>/</Text>
             <WheelPicker values={months} selectedValue={mo} onValueChange={setMonth} label={"\u6708"} />
             <Text style={st.sep}>/</Text>
             <WheelPicker values={days} selectedValue={dd} onValueChange={setDay} label={"\u65E5"} />
           </View>
           <View style={st.timeRow}>
             <WheelPicker values={hours} selectedValue={hh} onValueChange={setHour} label={"\u65F6"} />
             <Text style={st.sep}>:</Text>
             <WheelPicker values={minutes} selectedValue={mm} onValueChange={setMinute} label={"\u5206"} />
           </View>
         </View>
         <View style={st.btns}>
           <TouchableOpacity style={st.cl} onPress={onClose}><Text style={st.clTxt}>{"\u53D6\u6D88"}</Text></TouchableOpacity>
           <TouchableOpacity style={[st.ok,!title.trim()&&st.okD]} onPress={h} disabled={!title.trim()}><Text style={st.okTxt}>{"\u6DFB\u52A0\u4EFB\u52A1"}</Text></TouchableOpacity>
         </View>
       </ScrollView></View></View>
     </Modal>
   );
 }
 var st=StyleSheet.create({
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
