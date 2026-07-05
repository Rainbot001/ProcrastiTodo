const fs = require('fs');
const content = `import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, Modal, ScrollView,
} from "react-native";
import { colors, shadows } from "../theme";

export default function AddTaskModal({ visible, onClose, onAdd }) {
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(23, 59, 0, 0);
    return d;
  });

  const reset = () => {
    setTitle("");
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(23, 59, 0, 0);
    setDueDate(d);
  };

  const handleAdd = () => {
    if (!title.trim()) return;
    onAdd({
      id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
      title: title.trim(),
      dueDate: dueDate.toISOString(),
      completed: false,
      createdAt: new Date().toISOString(),
    });
    reset();
    onClose();
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const adjustDate = (field, delta) => {
    const d = new Date(dueDate);
    switch (field) {
      case "year":   d.setFullYear(d.getFullYear() + delta); break;
      case "month":  d.setMonth(d.getMonth() + delta); break;
      case "day":    d.setDate(d.getDate() + delta); break;
      case "hour":   d.setHours(d.getHours() + delta); break;
      case "minute": d.setMinutes(d.getMinutes() + delta); break;
    }
    if (d < new Date()) return;
    setDueDate(d);
  };

  const pad = (n) => String(n).padStart(2, "0");

  const DateInput = ({ label, value, field, width }) => (
    <View style={[styles.dateCol, { width }]}>
      <Text style={styles.dateLabel}>{label}</Text>
      <TouchableOpacity onPress={() => adjustDate(field, 1)} style={styles.arrowBtn}>
        <Text style={styles.arrowText}>\u25B2</Text>
      </TouchableOpacity>
      <View style={styles.dateValueBox}>
        <Text style={styles.dateValue}>{value}</Text>
      </View>
      <TouchableOpacity onPress={() => adjustDate(field, -1)} style={styles.arrowBtn}>
        <Text style={styles.arrowText}>\u25BC</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={[styles.modal, shadows.card]}>
          <ScrollView showsVerticalScrollIndicator={false}>
          <Text style={styles.header}>\u26A1 \u65B0\u5EFA\u4EFB\u52A1</Text>

          <Text style={styles.label}>\u4EFB\u52A1\u5185\u5BB9</Text>
          <TextInput
            style={styles.input}
            placeholder="\u8F93\u5165\u4F60\u8981\u505A\u7684\u4E8B\u60C5..."
            placeholderTextColor={colors.textLight}
            value={title}
            onChangeText={setTitle}
            autoFocus
            multiline
          />

          <Text style={styles.label}>\u622A\u6B62\u65E5\u671F</Text>
          <View style={styles.datePickerRow}>
            <DateInput label="\u5E74" value={dueDate.getFullYear()} field="year" width={70} />
            <Text style={styles.dateSep}>/</Text>
            <DateInput label="\u6708" value={pad(dueDate.getMonth() + 1)} field="month" width={60} />
            <Text style={styles.dateSep}>/</Text>
            <DateInput label="\u65E5" value={pad(dueDate.getDate())} field="day" width={60} />
          </View>

          <View style={styles.timePickerRow}>
            <DateInput label="\u65F6" value={pad(dueDate.getHours())} field="hour" width={60} />
            <Text style={styles.dateSep}>:</Text>
            <DateInput label="\u5206" value={pad(dueDate.getMinutes())} field="minute" width={60} />
            <View style={{ flex: 1 }} />
            <TouchableOpacity
              style={styles.todayBtn}
              onPress={() => {
                const d = new Date();
                d.setMinutes(d.getMinutes() + 30);
                setDueDate(d);
              }}
            >
              <Text style={styles.todayBtnText}>30\u5206\u949F\u540E</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.buttons}>
            <TouchableOpacity style={styles.cancelBtn} onPress={handleClose}>
              <Text style={styles.cancelText}>\u53D6\u6D88</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.addBtn, !title.trim() && styles.addBtnDisabled]}
              onPress={handleAdd}
              disabled={!title.trim()}
            >
              <Text style={styles.addBtnText}>\u6DFB\u52A0\u4EFB\u52A1</Text>
            </TouchableOpacity>
          </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: colors.overlay,
  },
  modal: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 40,
  },
  header: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 20,
    textAlign: "center",
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textSecondary,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.background,
    minHeight: 48,
    marginBottom: 16,
  },
  datePickerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  timePickerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  dateCol: {
    alignItems: "center",
  },
  dateLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  arrowBtn: {
    padding: 4,
  },
  arrowText: {
    fontSize: 10,
    color: colors.primary,
    fontWeight: "700",
  },
  dateValueBox: {
    backgroundColor: colors.background,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: colors.border,
    minWidth: 40,
    alignItems: "center",
  },
  dateValue: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  dateSep: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: "700",
    marginHorizontal: 4,
    marginTop: 32,
  },
  todayBtn: {
    backgroundColor: colors.secondaryLight,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  todayBtnText: {
    fontSize: 13,
    color: "#fff",
    fontWeight: "600",
  },
  buttons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
  },
  cancelText: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: "600",
  },
  addBtn: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: "center",
  },
  addBtnDisabled: {
    opacity: 0.5,
  },
  addBtnText: {
    fontSize: 16,
    color: "#fff",
    fontWeight: "700",
  },
});
`;

fs.writeFileSync(
  "C:/Users/93537/Documents/Codex/2026-07-05/ps-c-users-93537-desktop-node-2/ProcrastiTodo/src/components/AddTaskModal.js",
  content,
  "utf8"
);
console.log("Written successfully");