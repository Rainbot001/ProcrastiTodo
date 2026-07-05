 import AsyncStorage from '@react-native-async-storage/async-storage';
 
 var TASKS_KEY = '@procrastitodo_tasks';
 var DELETED_KEY = '@procrastitodo_deleted';
 var ABANDONED_KEY = '@procrastitodo_abandoned';
 
 export async function loadTasks() {
   try { var j = await AsyncStorage.getItem(TASKS_KEY); return j ? JSON.parse(j) : []; }
   catch (e) { return []; }
 }
 export async function saveTasks(t) {
   try { await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(t)); }
   catch (e) { console.error(e); }
 }
 
 export async function loadDeletedTasks() {
   try { var j = await AsyncStorage.getItem(DELETED_KEY); return j ? JSON.parse(j) : []; }
   catch (e) { return []; }
 }
 export async function saveDeletedTasks(t) {
   try { await AsyncStorage.setItem(DELETED_KEY, JSON.stringify(t)); }
   catch (e) { console.error(e); }
 }
 export async function addDeletedTask(task) {
   var d = await loadDeletedTasks();
   d.push({ ...task, deletedAt: new Date().toISOString(), autoDeleted: true });
   await saveDeletedTasks(d);
 }
 
 export async function loadAbandonedTasks() {
   try { var j = await AsyncStorage.getItem(ABANDONED_KEY); return j ? JSON.parse(j) : []; }
   catch (e) { return []; }
 }
 export async function saveAbandonedTasks(t) {
   try { await AsyncStorage.setItem(ABANDONED_KEY, JSON.stringify(t)); }
   catch (e) { console.error(e); }
 }
 export async function addAbandonedTask(task) {
   var d = await loadAbandonedTasks();
   d.push({ ...task, abandonedAt: new Date().toISOString(), autoDeleted: false });
   await saveAbandonedTasks(d);
 }
 
 export async function clearDeletedTasks() {
   try { await AsyncStorage.removeItem(DELETED_KEY); } catch (e) {}
 }
 export async function clearAbandonedTasks() {
   try { await AsyncStorage.removeItem(ABANDONED_KEY); } catch (e) {}
 }
 
 export async function pinTask(taskId) {
   var tasks = await loadTasks();
   var updated = tasks.map(t => t.id === taskId ? { ...t, pinned: true } : t);
   var pinned = updated.filter(t => t.pinned && !t.completed);
   var normal = updated.filter(t => !t.pinned && !t.completed);
   var completed = updated.filter(t => t.completed);
   await saveTasks([...pinned, ...normal, ...completed]);
   return [...pinned, ...normal, ...completed];
 }
 
 export async function unpinTask(taskId) {
   var tasks = await loadTasks();
   var updated = tasks.map(t => t.id === taskId ? { ...t, pinned: false } : t);
   var pinned = updated.filter(t => t.pinned && !t.completed);
   var normal = updated.filter(t => !t.pinned && !t.completed);
   var completed = updated.filter(t => t.completed);
   await saveTasks([...pinned, ...normal, ...completed]);
   return [...pinned, ...normal, ...completed];
 }
