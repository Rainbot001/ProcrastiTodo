const fs = require('fs');
const path = 'C:/Users/93537/Documents/Codex/2026-07-05/ps-c-users-93537-desktop-node-2/ProcrastiTodo/src/components/AddTaskModal.js';
let code = fs.readFileSync(path, 'utf8');

// Remove DateTimePicker import
code = code.replace(/import DateTimePicker from '@react-native-community\/datetimepicker';\n/, '');
// Remove Platform import (no longer needed)
code = code.replace(/, Platform,?/, '');
// Remove showPicker state
code = code.replace(/const \[showPicker, setShowPicker\] = useState\(Platform\.OS === 'ios'\);\n/, '');
// Remove showPicker reset
code = code.replace(/if \(Platform\.OS !== 'ios'\) setShowPicker\(false\);\n/, '');
// Remove the old date button + DateTimePicker JSX (from <Text style={styles.label}>截止日期</Text> through picker closing )
const dateSection = code.match(/<Text style=\{styles\.label\}>截止日期<\/Text>[\s\S]*?<View style=\{styles\.buttons\}>/);
if (dateSection) {
  const newDateUI = "<Text style={styles.label}>截止日期</Text>\n" +
    "          <View style={styles.datePickerRow}>\n" +
    "            <DateInput label=\"年\" value={dueDate.getFullYear()} field=\"year\" width={70} />\n" +
    "            <Text style={styles.dateSep}>/</Text>\n" +
    "            <DateInput label=\"月\" value={pad(dueDate.getMonth() + 1)} field=\"month\" width={60} />\n" +
    "            <Text style={styles.dateSep}>/</Text>\n" +
    "            <DateInput label=\"日\" value={pad(dueDate.getDate())} field=\"day\" width={60} />\n" +
    "          </View>\n" +
    "\n" +
    "          <View style={styles.timePickerRow}>\n" +
    "            <DateInput label=\"时\" value={pad(dueDate.getHours())} field=\"hour\" width={60} />\n" +
    "            <Text style={styles.dateSep}>:</Text>\n" +
    "            <DateInput label=\"分\" value={pad(dueDate.getMinutes())} field=\"minute\" width={60} />\n" +
    "            <View style={{ flex: 1 }} />\n" +
    "            <TouchableOpacity\n" +
    "              style={styles.todayBtn}\n" +
    "              onPress={() => {\n" +
    "                const d = new Date();\n" +
    "                d.setMinutes(d.getMinutes() + 30);\n" +
    "                setDueDate(d);\n" +
    "              }}\n" +
    "            >\n" +
    "              <Text style={styles.todayBtnText}>30分钟后</Text>\n" +
    "            </TouchableOpacity>\n" +
    "          </View>\n" +
    "\n          <View style={styles.buttons}>";
  code = code.replace(/<Text style=\{styles\.label\}>截止日期<\/Text>[\s\S]*?<View style=\{styles\.buttons\}>/, newDateUI);
}

// Add ScrollView import
code = code.replace(/import \{/, "import {\n  ScrollView,");

// Add the new DateInput component, date/time styles, and adjustDate/pad before the return
code = code.replace(/(\s+const dateStr =)/, `\n  const adjustDate = (field, delta) => {
    const d = new Date(dueDate);
    switch (field) {
      case 'year':   d.setFullYear(d.getFullYear() + delta); break;
      case 'month':  d.setMonth(d.getMonth() + delta); break;
      case 'day':    d.setDate(d.getDate() + delta); break;
      case 'hour':   d.setHours(d.getHours() + delta); break;
      case 'minute': d.setMinutes(d.getMinutes() + delta); break;
    }
    if (d < new Date()) return;
    setDueDate(d);
  };

  const pad = (n) => String(n).padStart(2, '0');

  const DateInput = ({ label, value, field, width }) => (
    <View style={[styles.dateCol, { width }]}>
      <Text style={styles.dateLabel}>{label}</Text>
      <TouchableOpacity onPress={() => adjustDate(field, 1)} style={styles.arrowBtn}>
        <Text style={styles.arrowText}>▲</Text>
      </TouchableOpacity>
      <View style={styles.dateValueBox}>
        <Text style={styles.dateValue}>{value}</Text>
      </View>
      <TouchableOpacity onPress={() => adjustDate(field, -1)} style={styles.arrowBtn}>
        <Text style={styles.arrowText}>▼</Text>
      </TouchableOpacity>
    </View>
  );

  const dateStr =`);
  
// Remove the old DatePicker onChange handler
code = code.replace(/\n  const onDateChange = \(_event, selectedDate\) => \{[\s\S]*?\n  \};\n/, '\n');

// Wrap modal content in ScrollView
code = code.replace(/(<View style=\{\[styles\.modal, shadows\.card\]\}>)/, '$1\n          <ScrollView showsVerticalScrollIndicator={false}>');
code = code.replace(/(          <View style=\{styles\.buttons\}>[\s\S]*?<\/View>\s+<\/View>\s+<\/View>\s+<\/Modal>)/, '$1          </ScrollView>\n        </View>\n      </View>\n    </Modal>');

// Remove extra closing tags caused by duplicate replacements
// Add new styles
const newStyles = `
  datePickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  timePickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  dateCol: {
    alignItems: 'center',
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
    fontWeight: '700',
  },
  dateValueBox: {
    backgroundColor: colors.background,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: colors.border,
    minWidth: 40,
    alignItems: 'center',
  },
  dateValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  dateSep: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '700',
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
    color: '#fff',
    fontWeight: '600',
  },`;

// Add new styles before the DatePicker's old dateBtn style
code = code.replace(/  dateBtn: \{/, newStyles + '\n  dateBtn: {');

fs.writeFileSync(path, code, 'utf8');
console.log('Fixed successfully');